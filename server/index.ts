import cors from 'cors';
import express from 'express';
import type { Request, Response } from 'express';
import { agentDefinitions, calculateCouncilVote } from '../src/lib/decision/workflow';
import type {
  CreateDecisionRunRequest,
  DecisionAgentOutput,
  DecisionCouncilVote,
  DecisionJudgeOutput,
  DecisionRun,
  DecisionRunDetailResponse,
  DecisionRunEvent,
  FinalAnswerPayload,
  OllamaRunSettings,
} from '../src/types/decision';
import {
  generateAgentOutput,
  generateFinalAnswer,
  generateJudgeOutput,
} from './ollama';

type Subscriber = {
  response: Response;
};

type RunRecord = {
  run: DecisionRun;
  agents: DecisionAgentOutput[];
  judge: DecisionJudgeOutput | null;
  council: DecisionCouncilVote | null;
  finalAnswer: FinalAnswerPayload | null;
  events: DecisionRunEvent[];
  subscribers: Set<Subscriber>;
  startedAtMs: number;
  settings: OllamaRunSettings;
};

const app = express();
const port = Number(process.env.PORT ?? 8787);
const runRecords = new Map<string, RunRecord>();

app.use(cors());
app.use(express.json());

app.post(
  '/api/decision-runs',
  (request: Request<unknown, unknown, CreateDecisionRunRequest>, response) => {
    const { question, context, preset, settings } = request.body ?? {};

    if (!question || !preset) {
      response.status(400).json({ error: 'question and preset are required' });
      return;
    }

    let safeSettings: OllamaRunSettings;
    try {
      safeSettings = normalizeSettings(settings);
    } catch (error) {
      response.status(400).json({
        error: error instanceof Error ? error.message : 'Invalid Ollama settings.',
      });
      return;
    }

    const runId = `run_${Math.random().toString(36).slice(2, 8)}`;
    const createdAt = new Date().toISOString();
    const run: DecisionRun = {
      id: runId,
      question,
      context: context ?? null,
      preset,
      status: 'created',
      createdAt,
      startedAt: createdAt,
    };

    const record: RunRecord = {
      run,
      agents: agentDefinitions.map((definition) => ({
        id: `${runId}_${definition.key}`,
        runId,
        agentKey: definition.key,
        agentName: definition.name,
        agentRole: definition.role,
        status: 'pending',
        concerns: [],
        opportunities: [],
        keyAssumptions: [],
      })),
      judge: null,
      council: null,
      finalAnswer: null,
      events: [],
      subscribers: new Set(),
      startedAtMs: Date.now(),
      settings: safeSettings,
    };

    runRecords.set(runId, record);
    appendEvent(record, 'run_created', { run });

    void executeRun(record).catch((error) => {
      record.run.status = 'failed';
      record.run.error = error instanceof Error ? error.message : 'Run failed.';
      record.run.completedAt = new Date().toISOString();
      appendEvent(record, 'run_failed', {
        error: record.run.error,
      });
    });

    response.status(201).json({
      runId,
      status: run.status,
    });
  },
);

app.get('/api/decision-runs', (_request, response) => {
  const runs = [...runRecords.values()]
    .map((record) => record.run)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));

  response.json(runs.slice(0, 20));
});

app.get('/api/decision-runs/:runId', (request, response) => {
  const record = runRecords.get(request.params.runId);
  if (!record) {
    response.status(404).json({ error: 'run not found' });
    return;
  }

  response.json(buildRunDetail(record));
});

app.get('/api/decision-runs/:runId/events', (request, response) => {
  const record = runRecords.get(request.params.runId);
  if (!record) {
    response.status(404).end();
    return;
  }

  response.setHeader('Content-Type', 'text/event-stream');
  response.setHeader('Cache-Control', 'no-cache, no-transform');
  response.setHeader('Connection', 'keep-alive');
  response.flushHeaders();

  const subscriber: Subscriber = { response };
  record.subscribers.add(subscriber);
  record.events.forEach((event) => sendEvent(response, event));

  request.on('close', () => {
    record.subscribers.delete(subscriber);
    response.end();
  });
});

app.listen(port, () => {
  console.log(`Decision Chamber backend listening on http://127.0.0.1:${port}`);
});

async function executeRun(record: RunRecord) {
  record.run.status = 'dispatching_agents';
  appendEvent(record, 'agents_dispatched', {});
  record.run.status = 'agents_running';

  await Promise.all(record.agents.map((agent) => executeAgent(record, agent)));

  const completedAgents = record.agents.filter((agent) => agent.status === 'completed');
  if (completedAgents.length < 7) {
    throw new Error('Not enough agents completed successfully to continue the run.');
  }

  record.run.status = 'agents_completed';
  record.run.status = 'judge_running';
  record.judge = {
    id: `${record.run.id}_judge`,
    runId: record.run.id,
    status: 'reviewing',
    strongestArguments: [],
    dissentingArguments: [],
    risks: [],
    uncertainties: [],
    startedAt: new Date().toISOString(),
  };
  appendEvent(record, 'judge_started', {});

  const judgeResult = await generateJudgeOutput({
    settings: record.settings,
    question: record.run.question,
    context: record.run.context ?? '',
    preset: record.run.preset,
    agents: record.agents,
  });

  record.judge = {
    ...record.judge,
    ...judgeResult.data,
    status: 'completed',
    model: judgeResult.meta.model,
    thinking: judgeResult.meta.message.thinking ?? null,
    completedAt: new Date().toISOString(),
  };
  record.run.status = 'judge_completed';
  appendEvent(record, 'judge_completed', { judge: record.judge });

  record.run.status = 'council_voting';
  record.council = calculateCouncilVote(record.run.id, record.agents);
  record.run.status = 'council_completed';
  appendEvent(record, 'council_vote_completed', { council: record.council });

  record.run.status = 'final_answer_running';
  appendEvent(record, 'final_answer_started', {});
  const finalResult = await generateFinalAnswer({
    settings: record.settings,
    question: record.run.question,
    context: record.run.context ?? '',
    preset: record.run.preset,
    agents: record.agents,
    judge: record.judge,
    council: record.council,
  });

  record.finalAnswer = {
    ...finalResult.data,
    thinking: finalResult.meta.message.thinking ?? null,
  };
  record.run.status = 'completed';
  record.run.finalAnswer = record.finalAnswer.answer;
  record.run.finalConfidence = record.finalAnswer.confidence;
  record.run.completedAt = new Date().toISOString();
  appendEvent(record, 'final_answer_completed', {
    finalAnswer: record.finalAnswer,
    finalConfidence: record.finalAnswer.confidence,
  });
}

async function executeAgent(record: RunRecord, agent: DecisionAgentOutput) {
  const startedAt = new Date().toISOString();
  agent.status = 'thinking';
  agent.startedAt = startedAt;
  appendEvent(record, 'agent_started', { agentKey: agent.agentKey });

  const definition = agentDefinitions.find((item) => item.key === agent.agentKey);
  if (!definition) {
    agent.status = 'failed';
    agent.error = 'Unknown agent definition.';
    appendEvent(record, 'agent_failed', { agentKey: agent.agentKey, error: agent.error });
    return;
  }

  try {
    const result = await generateAgentOutput({
      settings: record.settings,
      question: record.run.question,
      context: record.run.context ?? '',
      preset: record.run.preset,
      agentName: definition.name,
      agentRole: definition.role,
      agentDescription: definition.description,
    });

    Object.assign(agent, result.data, {
      status: 'completed',
      model: result.meta.model,
      promptTokens: result.meta.prompt_eval_count,
      completionTokens: result.meta.eval_count,
      thinking: result.meta.message.thinking ?? null,
      completedAt: new Date().toISOString(),
    });

    appendEvent(record, 'agent_completed', { agent });
  } catch (error) {
    agent.status = 'failed';
    agent.error = error instanceof Error ? error.message : 'Agent failed.';
    agent.completedAt = new Date().toISOString();
    appendEvent(record, 'agent_failed', { agentKey: agent.agentKey, error: agent.error });
  }
}

function buildRunDetail(record: RunRecord): DecisionRunDetailResponse {
  return {
    run: record.run,
    agents: record.agents,
    judge: record.judge,
    council: record.council,
    finalAnswer: record.finalAnswer,
    events: record.events,
  };
}

function appendEvent(
  record: RunRecord,
  eventType: DecisionRunEvent['eventType'],
  payload: Record<string, unknown>,
) {
  const atMs = Date.now() - record.startedAtMs;
  const safePayload = JSON.parse(JSON.stringify(payload)) as Record<string, unknown>;
  const event: DecisionRunEvent = {
    id: `${record.run.id}_${eventType}_${record.events.length}_${atMs}`,
    runId: record.run.id,
    eventType,
    payload: safePayload,
    createdAt: new Date().toISOString(),
    atMs,
  };

  record.events.push(event);
  record.subscribers.forEach((subscriber) => sendEvent(subscriber.response, event));
}

function sendEvent(response: Response, event: DecisionRunEvent) {
  response.write(`data: ${JSON.stringify(event)}\n\n`);
}

function normalizeSettings(settings?: OllamaRunSettings): OllamaRunSettings {
  const target = settings?.target ?? inferTarget(settings?.baseUrl);
  const baseUrl =
    settings?.baseUrl?.trim() ||
    (target === 'cloud' ? 'https://ollama.com/api' : 'http://localhost:11434/api');
  const apiKey = settings?.apiKey?.trim() || null;

  if (target === 'cloud' && !apiKey) {
    throw new Error('Cloud Ollama runs require an API key.');
  }

  return {
    target,
    baseUrl,
    apiKey,
    model: settings?.model?.trim() || (target === 'cloud' ? 'gpt-oss:20b' : 'qwen2.5:14b'),
    temperature: clampTemperature(settings?.temperature),
    thinking: settings?.thinking ?? 'on',
  };
}

function clampTemperature(value: number | undefined): number {
  const numberValue = typeof value === 'number' ? value : 0.7;
  if (!Number.isFinite(numberValue)) {
    return 0.7;
  }
  return Math.max(0, Math.min(2, Number(numberValue.toFixed(1))));
}

function inferTarget(baseUrl?: string): 'local' | 'cloud' {
  if ((baseUrl ?? '').includes('ollama.com')) {
    return 'cloud';
  }
  return 'local';
}
