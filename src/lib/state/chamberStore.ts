import { create } from 'zustand';
import { createDecisionRun, getDecisionRun, subscribeToDecisionRunEvents } from '../api/decisionRunsApi';
import {
  agentDefinitions,
  buildVisibleSnapshot,
  cameraModeForSelection,
  createDemoScenario,
  scenarioFromEvents,
} from '../demo/decisionDemo';
import type {
  CameraMode,
  DemoScenario,
  InspectorTab,
  ThinkingMode,
  VisibleRunSnapshot,
  WorkflowPreset,
} from '../../types/decision';

type ChamberStore = {
  question: string;
  context: string;
  preset: WorkflowPreset;
  ollamaTarget: 'local' | 'cloud';
  ollamaBaseUrl: string;
  ollamaApiKey: string;
  ollamaModel: string;
  ollamaTemperature: number;
  ollamaThinking: ThinkingMode;
  selectedTab: InspectorTab;
  selectedNodeId: string | null;
  cameraMode: CameraMode;
  reducedMotion: boolean;
  demoMode: boolean;
  runError: string | null;
  activeScenario: DemoScenario | null;
  visibleSnapshot: VisibleRunSnapshot | null;
  replayPosition: number;
  isPlaying: boolean;
  executionMode: 'local' | 'server';
  unsubscribeFromRun: (() => void) | null;
  initialize: () => void;
  updateQuestion: (value: string) => void;
  updateContext: (value: string) => void;
  updatePreset: (value: WorkflowPreset) => void;
  updateOllamaTarget: (value: 'local' | 'cloud') => void;
  updateOllamaBaseUrl: (value: string) => void;
  updateOllamaApiKey: (value: string) => void;
  updateOllamaModel: (value: string) => void;
  updateOllamaTemperature: (value: number) => void;
  updateOllamaThinking: (value: ThinkingMode) => void;
  selectTab: (value: InspectorTab) => void;
  selectNode: (value: string | null) => void;
  toggleReducedMotion: () => void;
  toggleDemoMode: () => void;
  startRun: () => Promise<void>;
  clearRun: () => void;
  setReplayPosition: (value: number) => void;
  togglePlayback: () => void;
  tick: (deltaMs: number) => void;
};

const defaultQuestion = 'Should I build a 3D visual frontend for my multi-agent decision framework?';
const LOCAL_OLLAMA_URL = 'http://localhost:11434/api';
const CLOUD_OLLAMA_URL = 'https://ollama.com/api';

function buildScenario(question: string, context: string, preset: WorkflowPreset) {
  const scenario = createDemoScenario(question, context, preset);
  return {
    scenario,
    snapshot: buildVisibleSnapshot(scenario, 0),
  };
}

export const useChamberStore = create<ChamberStore>((set, get) => ({
  question: defaultQuestion,
  context:
    'MVP should feel premium, stay readable, support replay, and rely on deterministic mock data before real LLM calls.',
  preset: 'product_strategy',
  ollamaTarget: 'cloud',
  ollamaBaseUrl: CLOUD_OLLAMA_URL,
  ollamaApiKey: '',
  ollamaModel: 'gpt-oss:20b',
  ollamaTemperature: 0.7,
  ollamaThinking: 'on',
  selectedTab: 'overview',
  selectedNodeId: null,
  cameraMode: 'overview',
  reducedMotion: false,
  demoMode: true,
  runError: null,
  activeScenario: null,
  visibleSnapshot: null,
  replayPosition: 0,
  isPlaying: false,
  executionMode: 'local',
  unsubscribeFromRun: null,
  initialize: () => {
    const { scenario, snapshot } = buildScenario(defaultQuestion, get().context, get().preset);
    set({
      activeScenario: scenario,
      visibleSnapshot: snapshot,
    });
  },
  updateQuestion: (value) => set({ question: value }),
  updateContext: (value) => set({ context: value }),
  updatePreset: (value) => set({ preset: value }),
  updateOllamaTarget: (value) =>
    set((state) => ({
      ollamaTarget: value,
      ollamaBaseUrl:
        state.ollamaBaseUrl === LOCAL_OLLAMA_URL || state.ollamaBaseUrl === CLOUD_OLLAMA_URL
          ? value === 'cloud'
            ? CLOUD_OLLAMA_URL
            : LOCAL_OLLAMA_URL
          : state.ollamaBaseUrl,
      ollamaApiKey: value === 'local' ? '' : state.ollamaApiKey,
      runError: null,
    })),
  updateOllamaBaseUrl: (value) => set({ ollamaBaseUrl: value }),
  updateOllamaApiKey: (value) => set({ ollamaApiKey: value }),
  updateOllamaModel: (value) => set({ ollamaModel: value }),
  updateOllamaTemperature: (value) => set({ ollamaTemperature: value }),
  updateOllamaThinking: (value) => set({ ollamaThinking: value }),
  selectTab: (value) => set({ selectedTab: value }),
  selectNode: (value) =>
    set({
      selectedNodeId: value,
      cameraMode: cameraModeForSelection(value),
      selectedTab:
        value === 'judge'
          ? 'judge'
          : value === 'council'
            ? 'council'
            : value === 'final'
              ? 'final'
              : value
                ? 'agents'
                : get().selectedTab,
    }),
  toggleReducedMotion: () => set((state) => ({ reducedMotion: !state.reducedMotion })),
  toggleDemoMode: () => set((state) => ({ demoMode: !state.demoMode, runError: null })),
  startRun: async () => {
    get().unsubscribeFromRun?.();
    set({ unsubscribeFromRun: null, runError: null });

    if (get().demoMode) {
      const { scenario, snapshot } = buildScenario(get().question, get().context, get().preset);
      set({
        executionMode: 'local',
        activeScenario: scenario,
        visibleSnapshot: snapshot,
        replayPosition: 0,
        isPlaying: true,
        selectedTab: 'overview',
        selectedNodeId: null,
        cameraMode: 'overview',
      });
      return;
    }

    try {
      const created = await createDecisionRun({
        question: get().question,
        context: get().context,
        preset: get().preset,
        settings: {
          target: get().ollamaTarget,
          baseUrl: get().ollamaBaseUrl,
          apiKey: get().ollamaApiKey || null,
          model: get().ollamaModel,
          temperature: get().ollamaTemperature,
          thinking: get().ollamaThinking,
        },
      });
      const detail = await getDecisionRun(created.runId);
      const initialScenario = scenarioFromEvents(detail.run, detail.events);
      set({
        executionMode: 'server',
        activeScenario: initialScenario,
        visibleSnapshot: buildVisibleSnapshot(initialScenario, 0),
        replayPosition: 0,
        isPlaying: false,
        selectedTab: 'overview',
        selectedNodeId: null,
        cameraMode: 'overview',
      });

      const unsubscribe = subscribeToDecisionRunEvents(created.runId, {
        onEvent: (event) => {
          const currentScenario = get().activeScenario;
          if (!currentScenario || currentScenario.run.id !== created.runId) {
            return;
          }

          const nextEvents = currentScenario.events.some((item) => item.id === event.id)
            ? currentScenario.events
            : [...currentScenario.events, event];
          const nextScenario = scenarioFromEvents(currentScenario.run, nextEvents);
          const nextPosition = Math.min(event.atMs, nextScenario.durationMs);
          set({
            activeScenario: nextScenario,
            visibleSnapshot: buildVisibleSnapshot(nextScenario, nextPosition),
            replayPosition: nextPosition,
            selectedTab: event.eventType === 'final_answer_completed' ? 'final' : get().selectedTab,
            selectedNodeId: event.eventType === 'final_answer_completed' ? 'final' : get().selectedNodeId,
            cameraMode: event.eventType === 'final_answer_completed' ? 'final' : get().cameraMode,
          });
        },
        onError: () => {
          set({
            runError: 'Lost connection to the decision run event stream.',
          });
        },
      });

      set({ unsubscribeFromRun: unsubscribe });
    } catch (error) {
      set({
        runError: error instanceof Error ? error.message : 'Failed to start backend run.',
      });
    }
  },
  clearRun: () =>
    set({
      replayPosition: 0,
      isPlaying: false,
      selectedNodeId: null,
      selectedTab: 'overview',
      cameraMode: 'overview',
      runError: null,
      visibleSnapshot: get().activeScenario ? buildVisibleSnapshot(get().activeScenario, 0) : null,
    }),
  setReplayPosition: (value) => {
    const scenario = get().activeScenario;
    if (!scenario) {
      return;
    }
    set({
      replayPosition: value,
      visibleSnapshot: buildVisibleSnapshot(scenario, value),
      isPlaying: false,
    });
  },
  togglePlayback: () => {
    if (!get().activeScenario) {
      return;
    }
    set((state) => ({ isPlaying: !state.isPlaying }));
  },
  tick: (deltaMs) => {
    const scenario = get().activeScenario;
    if (!scenario) {
      return;
    }

    const nextPosition = Math.min(get().replayPosition + deltaMs, scenario.durationMs);
    set({
      replayPosition: nextPosition,
      visibleSnapshot: buildVisibleSnapshot(scenario, nextPosition),
      isPlaying: nextPosition < scenario.durationMs,
      selectedTab:
        nextPosition >= scenario.durationMs ? 'final' : get().selectedTab,
      cameraMode:
        nextPosition >= scenario.durationMs ? 'final' : get().cameraMode,
      selectedNodeId:
        nextPosition >= scenario.durationMs ? 'final' : get().selectedNodeId,
    });
  },
}));

export const agentKeySet = new Set(agentDefinitions.map((agent) => agent.key));
