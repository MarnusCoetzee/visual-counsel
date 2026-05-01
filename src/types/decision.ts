export type WorkflowPreset =
  | 'general_decision'
  | 'product_strategy'
  | 'technical_review'
  | 'marketing_angle';

export type RunStatus =
  | 'created'
  | 'dispatching_agents'
  | 'agents_running'
  | 'agents_completed'
  | 'judge_running'
  | 'judge_completed'
  | 'council_voting'
  | 'council_completed'
  | 'final_answer_running'
  | 'completed'
  | 'failed';

export type AgentStatus = 'pending' | 'thinking' | 'completed' | 'failed' | 'skipped';
export type JudgeStatus = 'pending' | 'reviewing' | 'completed' | 'failed';
export type VoteOption = 'support' | 'oppose' | 'revise' | 'abstain';
export type ThinkingMode = 'off' | 'on' | 'low' | 'medium' | 'high';
export type CouncilOutcome =
  | 'approved'
  | 'approved_with_cautions'
  | 'needs_revision'
  | 'rejected'
  | 'no_clear_consensus';

export type RunEventType =
  | 'run_created'
  | 'agents_dispatched'
  | 'agent_started'
  | 'agent_completed'
  | 'agent_failed'
  | 'judge_started'
  | 'judge_completed'
  | 'council_vote_completed'
  | 'final_answer_started'
  | 'final_answer_completed'
  | 'run_failed';

export type AgentDefinition = {
  key: string;
  name: string;
  role: string;
  glyph: string;
  accent: string;
  description: string;
};

export type DecisionRun = {
  id: string;
  question: string;
  context: string | null;
  preset: WorkflowPreset;
  status: RunStatus;
  finalAnswer?: string | null;
  finalConfidence?: number | null;
  error?: string | null;
  createdAt: string;
  startedAt?: string | null;
  completedAt?: string | null;
};

export type DecisionAgentOutput = {
  id: string;
  runId: string;
  agentKey: string;
  agentName: string;
  agentRole: string;
  status: AgentStatus;
  summary?: string | null;
  rationale?: string | null;
  recommendation?: string | null;
  thinking?: string | null;
  vote?: VoteOption | null;
  confidence?: number | null;
  concerns: string[];
  opportunities: string[];
  keyAssumptions: string[];
  model?: string | null;
  promptTokens?: number | null;
  completionTokens?: number | null;
  costEstimate?: number | null;
  error?: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
};

export type DecisionJudgeOutput = {
  id: string;
  runId: string;
  status: JudgeStatus;
  consensusSummary?: string | null;
  strongestArguments: string[];
  dissentingArguments: string[];
  risks: string[];
  uncertainties: string[];
  recommendation?: string | null;
  reasoning?: string | null;
  thinking?: string | null;
  confidence?: number | null;
  model?: string | null;
  error?: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
};

export type DecisionCouncilVote = {
  id: string;
  runId: string;
  supportCount: number;
  opposeCount: number;
  reviseCount: number;
  abstainCount: number;
  weightedConfidence: number;
  outcome: CouncilOutcome;
  voteBreakdown: Array<{
    agentKey: string;
    agentName: string;
    vote: VoteOption;
    confidence: number;
    rationale: string;
  }>;
  createdAt: string;
};

export type FinalAnswerPayload = {
  answer: string;
  keyReasoning: string[];
  caveats: string[];
  minorityReport?: string;
  thinking?: string | null;
  confidence: number;
  suggestedNextStep: string;
};

export type OllamaRunSettings = {
  target?: 'local' | 'cloud';
  baseUrl: string;
  apiKey?: string | null;
  model: string;
  temperature: number;
  thinking: ThinkingMode;
};

export type CreateDecisionRunRequest = {
  question: string;
  context?: string | null;
  preset: WorkflowPreset;
  settings?: OllamaRunSettings;
};

export type CreateDecisionRunResponse = {
  runId: string;
  status: RunStatus;
};

export type DecisionRunDetailResponse = {
  run: DecisionRun;
  agents: DecisionAgentOutput[];
  judge: DecisionJudgeOutput | null;
  council: DecisionCouncilVote | null;
  finalAnswer: FinalAnswerPayload | null;
  events: DecisionRunEvent[];
};

export type DecisionRunEvent = {
  id: string;
  runId: string;
  eventType: RunEventType;
  payload: Record<string, unknown>;
  createdAt: string;
  atMs: number;
};

export type VisibleRunSnapshot = {
  run: DecisionRun;
  agents: DecisionAgentOutput[];
  judge: DecisionJudgeOutput | null;
  council: DecisionCouncilVote | null;
  finalAnswer: FinalAnswerPayload | null;
  events: DecisionRunEvent[];
};

export type DemoScenario = {
  run: DecisionRun;
  events: DecisionRunEvent[];
  durationMs: number;
};

export type InspectorTab = 'overview' | 'agents' | 'judge' | 'council' | 'final' | 'metrics';
export type CameraMode = 'overview' | 'agent_focus' | 'judge_focus' | 'council' | 'final';
