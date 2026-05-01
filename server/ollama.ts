import type {
  DecisionAgentOutput,
  DecisionJudgeOutput,
  FinalAnswerPayload,
  OllamaRunSettings,
  ThinkingMode,
  WorkflowPreset,
} from '../src/types/decision';

type OllamaChatResponse = {
  model: string;
  message: {
    role: string;
    content: string;
    thinking?: string;
  };
  prompt_eval_count?: number;
  eval_count?: number;
};

type ChatArgs = {
  settings: OllamaRunSettings;
  system: string;
  user: string;
};

type AgentJson = Pick<
  DecisionAgentOutput,
  'summary' | 'rationale' | 'recommendation' | 'vote' | 'confidence' | 'concerns' | 'opportunities' | 'keyAssumptions'
>;

type JudgeJson = Pick<
  DecisionJudgeOutput,
  | 'consensusSummary'
  | 'strongestArguments'
  | 'dissentingArguments'
  | 'risks'
  | 'uncertainties'
  | 'recommendation'
  | 'reasoning'
  | 'confidence'
>;

type FinalJson = Pick<
  FinalAnswerPayload,
  'answer' | 'keyReasoning' | 'caveats' | 'minorityReport' | 'confidence' | 'suggestedNextStep'
>;

export async function generateAgentOutput(args: {
  settings: OllamaRunSettings;
  question: string;
  context: string;
  preset: WorkflowPreset;
  agentName: string;
  agentRole: string;
  agentDescription: string;
}): Promise<{ data: AgentJson; meta: OllamaChatResponse }> {
  const response = await chatJson({
    settings: args.settings,
    system: [
      `You are the ${args.agentName} agent in a multi-agent decision council.`,
      `Role: ${args.agentRole}.`,
      args.agentDescription,
      `You are evaluating the user's question independently. You are not aware of other agents.`,
      'Respond with JSON only.',
      'Required JSON shape:',
      '{"summary":"string","rationale":"string","recommendation":"string","vote":"support|oppose|revise|abstain","confidence":0-100,"concerns":["string"],"opportunities":["string"],"keyAssumptions":["string"]}',
    ].join('\n'),
    user: [
      `Workflow preset: ${args.preset}`,
      `Question:\n${args.question}`,
      `Additional context:\n${args.context || 'None provided.'}`,
    ].join('\n\n'),
  });

  const parsed = parseJson(response.message.content);
  return {
    data: {
      summary: asString(parsed.summary),
      rationale: asString(parsed.rationale),
      recommendation: asString(parsed.recommendation),
      vote: asVote(parsed.vote),
      confidence: asConfidence(parsed.confidence),
      concerns: asStringArray(parsed.concerns),
      opportunities: asStringArray(parsed.opportunities),
      keyAssumptions: asStringArray(parsed.keyAssumptions),
    },
    meta: response,
  };
}

export async function generateJudgeOutput(args: {
  settings: OllamaRunSettings;
  question: string;
  context: string;
  preset: WorkflowPreset;
  agents: DecisionAgentOutput[];
}): Promise<{ data: JudgeJson; meta: OllamaChatResponse }> {
  const response = await chatJson({
    settings: args.settings,
    system: [
      'You are the Judge in a multi-agent decision council.',
      'Synthesize the strongest reasoning, preserve meaningful dissent, and do not blindly average opinions.',
      'Respond with JSON only.',
      'Required JSON shape:',
      '{"consensusSummary":"string","strongestArguments":["string"],"dissentingArguments":["string"],"risks":["string"],"uncertainties":["string"],"recommendation":"string","reasoning":"string","confidence":0-100}',
    ].join('\n'),
    user: [
      `Workflow preset: ${args.preset}`,
      `Question:\n${args.question}`,
      `Additional context:\n${args.context || 'None provided.'}`,
      `Agent outputs:\n${JSON.stringify(args.agents, null, 2)}`,
    ].join('\n\n'),
  });

  const parsed = parseJson(response.message.content);
  return {
    data: {
      consensusSummary: asString(parsed.consensusSummary),
      strongestArguments: asStringArray(parsed.strongestArguments),
      dissentingArguments: asStringArray(parsed.dissentingArguments),
      risks: asStringArray(parsed.risks),
      uncertainties: asStringArray(parsed.uncertainties),
      recommendation: asString(parsed.recommendation),
      reasoning: asString(parsed.reasoning),
      confidence: asConfidence(parsed.confidence),
    },
    meta: response,
  };
}

export async function generateFinalAnswer(args: {
  settings: OllamaRunSettings;
  question: string;
  context: string;
  preset: WorkflowPreset;
  agents: DecisionAgentOutput[];
  judge: DecisionJudgeOutput;
  council: unknown;
}): Promise<{ data: FinalJson; meta: OllamaChatResponse }> {
  const response = await chatJson({
    settings: args.settings,
    system: [
      'You are the Final Answer Writer for a multi-agent decision council.',
      'Be direct, useful, and transparent. Include caveats and preserve meaningful dissent.',
      'Respond with JSON only.',
      'Required JSON shape:',
      '{"answer":"string","keyReasoning":["string"],"caveats":["string"],"minorityReport":"string","confidence":0-100,"suggestedNextStep":"string"}',
    ].join('\n'),
    user: [
      `Workflow preset: ${args.preset}`,
      `Question:\n${args.question}`,
      `Additional context:\n${args.context || 'None provided.'}`,
      `Agent outputs:\n${JSON.stringify(args.agents, null, 2)}`,
      `Judge output:\n${JSON.stringify(args.judge, null, 2)}`,
      `Council vote:\n${JSON.stringify(args.council, null, 2)}`,
    ].join('\n\n'),
  });

  const parsed = parseJson(response.message.content);
  return {
    data: {
      answer: asString(parsed.answer),
      keyReasoning: asStringArray(parsed.keyReasoning),
      caveats: asStringArray(parsed.caveats),
      minorityReport: optionalString(parsed.minorityReport),
      confidence: asConfidence(parsed.confidence),
      suggestedNextStep: asString(parsed.suggestedNextStep),
    },
    meta: response,
  };
}

async function chatJson({ settings, system, user }: ChatArgs): Promise<OllamaChatResponse> {
  const endpoint = buildChatEndpoint(settings.baseUrl);
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: buildHeaders(settings.apiKey),
    body: JSON.stringify({
      model: settings.model,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      stream: false,
      format: 'json',
      think: toThinkValue(settings.thinking),
      options: {
        temperature: settings.temperature,
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Ollama request failed (${response.status}): ${errorText}`);
  }

  return response.json() as Promise<OllamaChatResponse>;
}

function buildChatEndpoint(baseUrl: string): string {
  const trimmed = (baseUrl || 'http://localhost:11434/api').trim().replace(/\/+$/, '');
  if (trimmed.endsWith('/api')) {
    return `${trimmed}/chat`;
  }
  if (trimmed.endsWith('/chat')) {
    return trimmed;
  }
  return `${trimmed}/api/chat`;
}

function buildHeaders(apiKey?: string | null): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  return headers;
}

function toThinkValue(thinking: ThinkingMode): boolean | 'low' | 'medium' | 'high' {
  if (thinking === 'off') return false;
  if (thinking === 'on') return true;
  return thinking;
}

function parseJson(content: string): Record<string, unknown> {
  const normalized = content.trim();
  try {
    return JSON.parse(normalized) as Record<string, unknown>;
  } catch {
    const fenced = normalized.replace(/^```json\s*|```$/gim, '').trim();
    try {
      return JSON.parse(fenced) as Record<string, unknown>;
    } catch {
      const start = fenced.indexOf('{');
      const end = fenced.lastIndexOf('}');
      if (start >= 0 && end > start) {
        return JSON.parse(fenced.slice(start, end + 1)) as Record<string, unknown>;
      }
      throw new Error(`Model did not return valid JSON: ${content.slice(0, 300)}`);
    }
  }
}

function asString(value: unknown): string {
  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }
  throw new Error('Expected non-empty string in model JSON output');
}

function optionalString(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }
  return undefined;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === 'string').map((item) => item.trim()).filter(Boolean);
}

function asConfidence(value: unknown): number {
  const numberValue = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numberValue)) {
    throw new Error('Expected numeric confidence in model JSON output');
  }
  return Math.max(0, Math.min(100, Math.round(numberValue)));
}

function asVote(value: unknown): 'support' | 'oppose' | 'revise' | 'abstain' {
  if (value === 'support' || value === 'oppose' || value === 'revise' || value === 'abstain') {
    return value;
  }
  throw new Error('Expected valid vote in model JSON output');
}
