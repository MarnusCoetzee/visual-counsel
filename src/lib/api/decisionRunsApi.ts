import type {
  CreateDecisionRunRequest,
  CreateDecisionRunResponse,
  DecisionRunDetailResponse,
  DecisionRunEvent,
} from '../../types/decision';

const API_BASE = '/api/decision-runs';

export async function createDecisionRun(
  body: CreateDecisionRunRequest,
): Promise<CreateDecisionRunResponse> {
  const response = await fetch(API_BASE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Failed to create run: ${response.status}`);
  }

  return response.json() as Promise<CreateDecisionRunResponse>;
}

export async function getDecisionRun(runId: string): Promise<DecisionRunDetailResponse> {
  const response = await fetch(`${API_BASE}/${runId}`);
  if (!response.ok) {
    throw new Error(`Failed to load run ${runId}: ${response.status}`);
  }

  return response.json() as Promise<DecisionRunDetailResponse>;
}

export function subscribeToDecisionRunEvents(
  runId: string,
  handlers: {
    onEvent: (event: DecisionRunEvent) => void;
    onError?: (error: Event) => void;
  },
): () => void {
  const source = new EventSource(`${API_BASE}/${runId}/events`);
  source.onmessage = (message) => {
    const payload = JSON.parse(message.data) as DecisionRunEvent;
    handlers.onEvent(payload);
  };
  source.onerror = (error) => {
    handlers.onError?.(error);
  };

  return () => {
    source.close();
  };
}
