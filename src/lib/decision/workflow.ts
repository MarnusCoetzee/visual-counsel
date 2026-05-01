import type {
  AgentDefinition,
  CameraMode,
  CouncilOutcome,
  DecisionAgentOutput,
  DecisionCouncilVote,
  DecisionJudgeOutput,
  DecisionRun,
  DecisionRunEvent,
  DemoScenario,
  FinalAnswerPayload,
  VisibleRunSnapshot,
  VoteOption,
  WorkflowPreset,
} from '../../types/decision';

export const workflowPresets: Array<{ value: WorkflowPreset; label: string; blurb: string }> = [
  {
    value: 'general_decision',
    label: 'General Decision',
    blurb: 'Balanced council for broad questions and decision framing.',
  },
  {
    value: 'product_strategy',
    label: 'Product Strategy',
    blurb: 'Optimized for roadmap calls, launches, and startup tradeoffs.',
  },
  {
    value: 'technical_review',
    label: 'Technical Review',
    blurb: 'Weights feasibility, risk, and engineering execution harder.',
  },
  {
    value: 'marketing_angle',
    label: 'Marketing Angle',
    blurb: 'Pushes positioning, audience resonance, and campaign upside.',
  },
];

export const examplePrompts = [
  'Should we build this feature now or later?',
  'What is the best launch strategy for this product?',
  'Review this technical architecture for risk and readiness.',
  'What are the biggest risks in this business idea?',
];

export const agentDefinitions: AgentDefinition[] = [
  {
    key: 'strategist',
    name: 'Strategist',
    role: 'Big-picture thinker',
    glyph: '◈',
    accent: '#7be0ff',
    description: 'Frames the decision, the leverage, and the likely winning path.',
  },
  {
    key: 'skeptic',
    name: 'Skeptic',
    role: 'Critical reviewer',
    glyph: '△',
    accent: '#ff7e8a',
    description: 'Press-tests assumptions, blind spots, and weak evidence.',
  },
  {
    key: 'optimist',
    name: 'Optimist',
    role: 'Opportunity spotter',
    glyph: '✦',
    accent: '#ffd66b',
    description: 'Surfaces upside, momentum, and creative possibilities.',
  },
  {
    key: 'pragmatist',
    name: 'Pragmatist',
    role: 'Execution realist',
    glyph: '▣',
    accent: '#8fe388',
    description: 'Checks delivery scope, constraints, and path-to-shipping.',
  },
  {
    key: 'risk-officer',
    name: 'Risk Officer',
    role: 'Downside controller',
    glyph: '⬢',
    accent: '#ff9d5c',
    description: 'Focuses on operational, legal, performance, and reputation risk.',
  },
  {
    key: 'contrarian',
    name: 'Contrarian',
    role: 'Dissent generator',
    glyph: '⟠',
    accent: '#d68dff',
    description: 'Challenges default momentum and pushes non-consensus views.',
  },
  {
    key: 'domain-expert',
    name: 'Domain Expert',
    role: 'Specialist',
    glyph: '⌬',
    accent: '#68f0cf',
    description: 'Applies subject-matter reasoning to the specific question.',
  },
  {
    key: 'user-advocate',
    name: 'User Advocate',
    role: 'End-user lens',
    glyph: '◎',
    accent: '#79b4ff',
    description: 'Optimizes for clarity, trust, and user comprehension.',
  },
  {
    key: 'data-analyst',
    name: 'Data Analyst',
    role: 'Evidence checker',
    glyph: '▤',
    accent: '#8fd1ff',
    description: 'Looks for measurable support, missing data, and validation gaps.',
  },
  {
    key: 'synthesizer',
    name: 'Synthesizer',
    role: 'Pattern finder',
    glyph: '✺',
    accent: '#b6ff8d',
    description: 'Connects strong signals across the chamber into a coherent path.',
  },
];

type ScenarioTemplate = {
  vote: VoteOption;
  confidence: number;
  summary: string;
  rationale: string;
  recommendation: string;
  concerns: string[];
  opportunities: string[];
  keyAssumptions: string[];
};

const scenarioTemplates: Record<string, ScenarioTemplate> = {
  strategist: {
    vote: 'support',
    confidence: 88,
    summary: 'A cinematic decision room is a sharp differentiator if it improves understanding, not just spectacle.',
    rationale:
      'A visible multi-agent chamber gives this product a stronger narrative than a normal chatbot while still exposing the reasoning chain.',
    recommendation: 'Build the MVP as a hybrid: visual drama in the chamber, readable detail in side panels.',
    concerns: ['If the chamber overwhelms the answer, trust drops.', 'Camera motion must stay subordinate to reading.'],
    opportunities: ['Strong demo surface for investors and clients.', 'Natural bridge into future observability tooling.'],
    keyAssumptions: ['The UI remains inspectable on a normal laptop.', 'The demo path is deterministic and reliable.'],
  },
  skeptic: {
    vote: 'revise',
    confidence: 72,
    summary: 'The concept is compelling, but it can become a gimmick if the information architecture is weak.',
    rationale:
      'Users need to learn what happened faster than they admire the graphics. If the answer hides behind animation, the MVP fails.',
    recommendation: 'Constrain the 3D layer to state and flow; keep all dense reading in HTML.',
    concerns: ['Potential accessibility regressions.', 'Three.js complexity can distract from shipping core value.'],
    opportunities: ['Strong contrast between consensus and dissent if panels stay clean.'],
    keyAssumptions: ['Readable panels are present at every stage.'],
  },
  optimist: {
    vote: 'support',
    confidence: 91,
    summary: 'The visual format makes the product instantly memorable and demo-worthy.',
    rationale:
      'The chamber converts an abstract orchestration system into something legible and emotionally resonant, which is ideal for a first impression.',
    recommendation: 'Lean into the premium command-room aesthetic while keeping copy concise.',
    concerns: ['Must avoid generic sci-fi cliches.'],
    opportunities: ['High viral potential for clips and walkthroughs.', 'Strong showcase for multi-agent capability.'],
    keyAssumptions: ['The chamber loads quickly enough to preserve the first-run impact.'],
  },
  pragmatist: {
    vote: 'revise',
    confidence: 76,
    summary: 'The right version is an inspectable MVP with deterministic demo mode, not a full platform.',
    rationale:
      'Start with a fixed 10-agent council, simulated timeline, and typed outputs. That proves the product without backend sprawl.',
    recommendation: 'Ship the shell, simulator, and replay first; treat live LLM integration as the next phase.',
    concerns: ['Feature creep around configurability.', 'Unnecessary backend work before the visual loop exists.'],
    opportunities: ['Clear phase-based roadmap.', 'Immediate demo utility without provider cost.'],
    keyAssumptions: ['Mock data covers the full journey end-to-end.'],
  },
  'risk-officer': {
    vote: 'revise',
    confidence: 74,
    summary: 'The idea is viable if performance, motion control, and failure states are handled deliberately.',
    rationale:
      'A chamber product that stutters, breaks on weaker hardware, or hides failures behind visual polish will erode trust quickly.',
    recommendation: 'Bake in reduced motion, error states, and clear status text from the start.',
    concerns: ['3D performance on mid-tier laptops.', 'Provider cost spikes once live models are enabled.'],
    opportunities: ['Operational metrics panel can turn visual polish into practical debugging value.'],
    keyAssumptions: ['The scene degrades gracefully when motion is reduced.'],
  },
  contrarian: {
    vote: 'oppose',
    confidence: 58,
    summary: 'A strong 2D workflow UI may deliver most of the value with far less implementation risk.',
    rationale:
      'The chamber can consume time that should go into state design, provenance, and usable outputs. Visual novelty is not the same as product quality.',
    recommendation: 'Only continue if the chamber is clearly a feature, not a wrapper around the real value.',
    concerns: ['Animation-first development path.', 'Team spends effort on mood rather than clarity.'],
    opportunities: ['The dissent itself is useful: it keeps the chamber accountable to product value.'],
    keyAssumptions: ['A 2D fallback could still exist if the chamber underdelivers.'],
  },
  'domain-expert': {
    vote: 'support',
    confidence: 86,
    summary: 'This use case maps cleanly onto a node-and-flow chamber because the workflow has distinct phases and provenance.',
    rationale:
      'Independent agents, judge synthesis, council voting, and final answer generation are structurally visual, so the chamber metaphor is not arbitrary.',
    recommendation: 'Represent state, confidence, and vote visually; keep textual reasoning outside the scene.',
    concerns: ['Need tight separation between business state and render state.'],
    opportunities: ['Scene can become a strong debugging lens, not just marketing.'],
    keyAssumptions: ['Data contracts remain structured and typed.'],
  },
  'user-advocate': {
    vote: 'revise',
    confidence: 83,
    summary: 'The product works if the final answer and dissent are readable without touching the 3D layer.',
    rationale:
      'Users should not need to master camera controls to understand the outcome. The chamber should reward curiosity, not block comprehension.',
    recommendation: 'Open the final answer panel automatically and make every major state accessible in HTML.',
    concerns: ['Small-screen usability.', 'Color-only status communication.'],
    opportunities: ['Click-to-inspect agents can build trust quickly if labels are clear.'],
    keyAssumptions: ['Panels remain first-class, not secondary.'],
  },
  'data-analyst': {
    vote: 'abstain',
    confidence: 64,
    summary: 'The concept is promising, but user testing is still needed to prove that the chamber improves trust and comprehension.',
    rationale:
      'The current case is strong qualitatively, yet the actual uplift over a standard interface is still an assumption until observed.',
    recommendation: 'Instrument the MVP with timing, confidence, and replay metrics for evaluation.',
    concerns: ['Unvalidated assumptions about trust.', 'No evidence yet on replay usefulness.'],
    opportunities: ['Metrics panel can create the data required for the next iteration.'],
    keyAssumptions: ['The demo can later be measured with real users.'],
  },
  synthesizer: {
    vote: 'support',
    confidence: 89,
    summary: 'The strongest path is a cinematic, inspectable, deterministic MVP with visible dissent and controlled motion.',
    rationale:
      'Most agents support the chamber, but the meaningful cautions are consistent: keep 3D focused, panels readable, and the simulation reliable.',
    recommendation: 'Approve the MVP with cautions and anchor it on a demo-first experience.',
    concerns: ['Readability has to outrank visual flourish.', 'Real backend complexity should stay out of the first cut.'],
    opportunities: ['Clear foundation for later live SSE and LLM stages.'],
    keyAssumptions: ['The first version is optimized for experience and clarity, not configurability.'],
  },
};

const voteWeights: Record<VoteOption, number> = {
  support: 1,
  revise: 0.55,
  oppose: 0,
  abstain: 0.3,
};

const presetLead: Record<WorkflowPreset, string> = {
  general_decision: 'The council examined the question from strategic, risk, user, and evidence perspectives.',
  product_strategy: 'The council weighted differentiation, execution sequencing, and adoption risk most heavily.',
  technical_review: 'The council emphasized architecture discipline, graceful degradation, and operational visibility.',
  marketing_angle: 'The council prioritized memorability, narrative power, and clear audience comprehension.',
};

export function createDemoScenario(
  question: string,
  context: string,
  preset: WorkflowPreset,
): DemoScenario {
  const runId = `run_${Math.random().toString(36).slice(2, 8)}`;
  const createdAt = new Date().toISOString();
  const run: DecisionRun = {
    id: runId,
    question,
    context: context || null,
    preset,
    status: 'created',
    createdAt,
    startedAt: createdAt,
  };

  const agents = agentDefinitions.map((agent, index) => createAgentOutput(runId, agent, index));
  const judge = createJudgeOutput(runId, preset);
  const council = calculateCouncilVote(runId, agents);
  const finalAnswer = createFinalAnswer(question, preset, council.outcome);

  let cursor = 0;
  const events: DecisionRunEvent[] = [
    makeEvent(runId, 'run_created', cursor, { run }, createdAt),
    makeEvent(runId, 'agents_dispatched', (cursor += 500), {}, createdAt),
  ];

  agents.forEach((agent, index) => {
    const startedAt = cursor + index * 240;
    const completedAt = startedAt + 1200 + index * 140;
    agent.startedAt = atIso(createdAt, startedAt);
    agent.completedAt = atIso(createdAt, completedAt);
    events.push(
      makeEvent(runId, 'agent_started', startedAt, { agentKey: agent.agentKey }, createdAt),
      makeEvent(runId, 'agent_completed', completedAt, { agent }, createdAt),
    );
  });

  cursor = Math.max(...events.map((event) => event.atMs)) + 520;
  judge.startedAt = atIso(createdAt, cursor);
  events.push(makeEvent(runId, 'judge_started', cursor, {}, createdAt));

  cursor += 1600;
  judge.completedAt = atIso(createdAt, cursor);
  events.push(makeEvent(runId, 'judge_completed', cursor, { judge }, createdAt));

  cursor += 900;
  events.push(makeEvent(runId, 'council_vote_completed', cursor, { council }, createdAt));

  cursor += 700;
  events.push(makeEvent(runId, 'final_answer_started', cursor, {}, createdAt));

  cursor += 1200;
  events.push(
    makeEvent(runId, 'final_answer_completed', cursor, {
      finalAnswer,
      finalConfidence: finalAnswer.confidence,
    }, createdAt),
  );

  return {
    run,
    events: events.sort((left, right) => left.atMs - right.atMs),
    durationMs: cursor,
  };
}

function createAgentOutput(
  runId: string,
  definition: AgentDefinition,
  index: number,
): DecisionAgentOutput {
  const template = scenarioTemplates[definition.key];
  return {
    id: `${runId}_${definition.key}`,
    runId,
    agentKey: definition.key,
    agentName: definition.name,
    agentRole: definition.role,
    status: 'pending',
    summary: template.summary,
    rationale: template.rationale,
    recommendation: template.recommendation,
    vote: template.vote,
    confidence: template.confidence,
    concerns: template.concerns,
    opportunities: template.opportunities,
    keyAssumptions: template.keyAssumptions,
    model: 'gpt-4.1-mini',
    promptTokens: 680 + index * 23,
    completionTokens: 240 + index * 11,
    costEstimate: Number((0.0011 + index * 0.00008).toFixed(4)),
  };
}

function createJudgeOutput(runId: string, preset: WorkflowPreset): DecisionJudgeOutput {
  return {
    id: `${runId}_judge`,
    runId,
    status: 'pending',
    consensusSummary:
      `${presetLead[preset]} The dominant conclusion is to proceed with the chamber as a hybrid interface rather than a pure spectacle layer.`,
    strongestArguments: [
      'The workflow has distinct phases that benefit from visible provenance and replay.',
      'A chamber makes multi-agent capability legible in a way standard chat interfaces do not.',
      'Deterministic demo mode can prove the experience before live model complexity is introduced.',
    ],
    dissentingArguments: [
      'The chamber can become a gimmick if it competes with readability.',
      'A well-designed 2D interface may deliver most utility with less engineering risk.',
    ],
    risks: [
      'Motion, performance, and camera behavior can degrade trust if not tightly constrained.',
      'Feature creep around configurability will slow the MVP and weaken the demo loop.',
    ],
    uncertainties: [
      'User testing is still needed to quantify whether the chamber improves trust.',
      'Real provider costs and latency will only be visible once live integration is enabled.',
    ],
    recommendation:
      'Approve the MVP with cautions: prioritize deterministic simulation, readable panels, and reduced-motion support.',
    reasoning:
      'The judge favored well-supported arguments over simple vote count. Support was strongest when paired with concrete implementation constraints and a hybrid UI approach.',
    confidence: 81,
    model: 'gpt-4.1',
  };
}

export function calculateCouncilVote(
  runId: string,
  agents: DecisionAgentOutput[],
): DecisionCouncilVote {
  const counts = {
    supportCount: 0,
    opposeCount: 0,
    reviseCount: 0,
    abstainCount: 0,
  };

  const voteBreakdown = agents.map((agent) => {
    const vote = agent.vote ?? 'abstain';
    if (vote === 'support') counts.supportCount += 1;
    if (vote === 'oppose') counts.opposeCount += 1;
    if (vote === 'revise') counts.reviseCount += 1;
    if (vote === 'abstain') counts.abstainCount += 1;

    return {
      agentKey: agent.agentKey,
      agentName: agent.agentName,
      vote,
      confidence: agent.confidence ?? 0,
      rationale: agent.recommendation ?? '',
    };
  });

  const weightedConfidence = Math.round(
    voteBreakdown.reduce(
      (total, vote) => total + vote.confidence * voteWeights[vote.vote],
      0,
    ) / voteBreakdown.length,
  );

  const outcome = getCouncilOutcome(counts.supportCount, counts.opposeCount, counts.reviseCount);

  return {
    id: `${runId}_council`,
    runId,
    ...counts,
    weightedConfidence,
    outcome,
    voteBreakdown,
    createdAt: new Date().toISOString(),
  };
}

function getCouncilOutcome(
  supportCount: number,
  opposeCount: number,
  reviseCount: number,
): CouncilOutcome {
  if (supportCount >= 6 && reviseCount >= 2) {
    return 'approved_with_cautions';
  }
  if (supportCount >= 7) {
    return 'approved';
  }
  if (opposeCount >= 5) {
    return 'rejected';
  }
  if (reviseCount >= 4) {
    return 'needs_revision';
  }
  return 'no_clear_consensus';
}

function createFinalAnswer(
  question: string,
  preset: WorkflowPreset,
  outcome: CouncilOutcome,
): FinalAnswerPayload {
  return {
    answer:
      'Yes. Build the chamber MVP, but build it as a hybrid interface: use the 3D scene for state, flow, and presence, and keep all detailed reasoning in HTML panels.',
    keyReasoning: [
      'The chamber gives the multi-agent workflow visible provenance and demo impact.',
      'Most agents support the concept, but the strongest support is always paired with readability constraints.',
      'A deterministic demo-first build proves the experience before live SSE and LLM integration are added.',
    ],
    caveats: [
      'Reduced motion and explicit text status must ship in the MVP.',
      'Do not let visual polish outrank clarity, replay, or inspectability.',
      `Preset bias matters: the ${workflowPresets.find((item) => item.value === preset)?.label ?? 'current'} flow should shape synthesis without changing the fixed 10-agent set.`,
    ],
    minorityReport:
      'The Contrarian argues that a strong 2D workflow UI may deliver comparable trust and debugging value with less implementation overhead.',
    confidence: outcome === 'approved_with_cautions' ? 78 : 72,
    suggestedNextStep:
      `Use "${question}" as the canonical demo prompt, validate the end-to-end simulator, and only then wire real provider calls behind the same schemas.`,
  };
}

function makeEvent(
  runId: string,
  eventType: DecisionRunEvent['eventType'],
  atMs: number,
  payload: Record<string, unknown>,
  baseIso: string = new Date().toISOString(),
): DecisionRunEvent {
  return {
    id: `${runId}_${eventType}_${atMs}`,
    runId,
    eventType,
    payload,
    createdAt: atIso(baseIso, atMs),
    atMs,
  };
}

function atIso(baseIso: string, offsetMs: number): string {
  return new Date(new Date(baseIso).getTime() + offsetMs).toISOString();
}

export function buildVisibleSnapshot(
  scenario: DemoScenario | null,
  replayPosition: number,
): VisibleRunSnapshot | null {
  if (!scenario) {
    return null;
  }

  const baseAgents: DecisionAgentOutput[] = agentDefinitions.map((agent) => ({
    id: `${scenario.run.id}_${agent.key}`,
    runId: scenario.run.id,
    agentKey: agent.key,
    agentName: agent.name,
    agentRole: agent.role,
    status: 'pending',
    concerns: [],
    opportunities: [],
    keyAssumptions: [],
  }));

  const run: DecisionRun = { ...scenario.run };
  let judge: DecisionJudgeOutput | null = null;
  let council: DecisionCouncilVote | null = null;
  let finalAnswer: FinalAnswerPayload | null = null;
  const agents = [...baseAgents];
  const visibleEvents = scenario.events.filter((event) => event.atMs <= replayPosition);

  visibleEvents.forEach((event) => {
    if (event.eventType === 'agents_dispatched') {
      run.status = 'dispatching_agents';
      return;
    }

    if (event.eventType === 'agent_started') {
      run.status = 'agents_running';
      const agentIndex = agents.findIndex(
        (agent) => agent.agentKey === event.payload.agentKey,
      );
      if (agentIndex >= 0) {
        agents[agentIndex] = {
          ...agents[agentIndex],
          status: 'thinking',
        };
      }
      return;
    }

    if (event.eventType === 'agent_completed') {
      run.status = 'agents_running';
      const completedAgent = event.payload.agent as DecisionAgentOutput;
      const agentIndex = agents.findIndex((agent) => agent.agentKey === completedAgent.agentKey);
      if (agentIndex >= 0) {
        agents[agentIndex] = {
          ...completedAgent,
          status: 'completed',
        };
      }
      return;
    }

    if (event.eventType === 'judge_started') {
      run.status = 'judge_running';
      judge = {
        id: `${scenario.run.id}_judge`,
        runId: scenario.run.id,
        status: 'reviewing',
        strongestArguments: [],
        dissentingArguments: [],
        risks: [],
        uncertainties: [],
      };
      return;
    }

    if (event.eventType === 'judge_completed') {
      run.status = 'judge_completed';
      judge = {
        ...(event.payload.judge as DecisionJudgeOutput),
        status: 'completed',
      };
      return;
    }

    if (event.eventType === 'council_vote_completed') {
      run.status = 'council_completed';
      council = event.payload.council as DecisionCouncilVote;
      return;
    }

    if (event.eventType === 'final_answer_started') {
      run.status = 'final_answer_running';
      return;
    }

    if (event.eventType === 'final_answer_completed') {
      finalAnswer = event.payload.finalAnswer as FinalAnswerPayload;
      run.status = 'completed';
      run.finalAnswer = finalAnswer.answer;
      run.finalConfidence = finalAnswer.confidence;
      run.completedAt = event.createdAt;
    }
  });

  if (
    visibleEvents.some((event) => event.eventType === 'agent_completed') &&
    !visibleEvents.some((event) => event.eventType === 'judge_started')
  ) {
    const completedCount = agents.filter((agent) => agent.status === 'completed').length;
    if (completedCount === agentDefinitions.length) {
      run.status = 'agents_completed';
    }
  }

  return {
    run,
    agents,
    judge,
    council,
    finalAnswer,
    events: visibleEvents,
  };
}

export function scenarioFromEvents(
  run: DecisionRun,
  events: DecisionRunEvent[],
): DemoScenario {
  return {
    run,
    events: [...events].sort((left, right) => left.atMs - right.atMs),
    durationMs: events.length ? Math.max(...events.map((event) => event.atMs)) : 0,
  };
}

export function getScenarioElapsedMs(
  scenario: DemoScenario,
  now = Date.now(),
): number {
  const startedAt = scenario.run.startedAt ?? scenario.run.createdAt;
  return Math.max(0, now - new Date(startedAt).getTime());
}

export function buildCurrentSnapshot(
  scenario: DemoScenario,
  now = Date.now(),
): VisibleRunSnapshot {
  return buildVisibleSnapshot(
    scenario,
    Math.min(getScenarioElapsedMs(scenario, now), scenario.durationMs),
  ) as VisibleRunSnapshot;
}

export function getStatusLabel(status: string): string {
  return status.replaceAll('_', ' ');
}

export function voteTone(vote: VoteOption | null | undefined): string {
  if (vote === 'support') return '#79f2b4';
  if (vote === 'oppose') return '#ff7e8a';
  if (vote === 'revise') return '#ffc36e';
  return '#8da3c2';
}

export function cameraModeForSelection(selection: string | null): CameraMode {
  if (!selection) return 'overview';
  if (selection === 'judge') return 'judge_focus';
  if (selection === 'council') return 'council';
  if (selection === 'final') return 'final';
  return 'agent_focus';
}
