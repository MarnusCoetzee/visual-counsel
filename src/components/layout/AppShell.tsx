import { examplePrompts, getStatusLabel, voteTone, workflowPresets } from '../../lib/demo/decisionDemo';
import { useChamberStore } from '../../lib/state/chamberStore';
import { DecisionChamberScene } from '../scene/DecisionChamberScene';
import type { DecisionAgentOutput, InspectorTab, ThinkingMode } from '../../types/decision';

const tabs: Array<{ id: InspectorTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'agents', label: 'Agents' },
  { id: 'judge', label: 'Judge' },
  { id: 'council', label: 'Council Vote' },
  { id: 'final', label: 'Final Answer' },
  { id: 'metrics', label: 'Run Metrics' },
];

export function AppShell() {
  const {
    question,
    context,
    preset,
    ollamaTarget,
    ollamaBaseUrl,
    ollamaApiKey,
    ollamaModel,
    ollamaTemperature,
    ollamaThinking,
    selectedTab,
    selectedNodeId,
    reducedMotion,
    demoMode,
    runError,
    activeScenario,
    visibleSnapshot,
    replayPosition,
    isPlaying,
    updateQuestion,
    updateContext,
    updatePreset,
    updateOllamaTarget,
    updateOllamaBaseUrl,
    updateOllamaApiKey,
    updateOllamaModel,
    updateOllamaTemperature,
    updateOllamaThinking,
    selectTab,
    selectNode,
    toggleReducedMotion,
    toggleDemoMode,
    startRun,
    clearRun,
    setReplayPosition,
    togglePlayback,
  } = useChamberStore();

  const selectedAgent =
    visibleSnapshot?.agents.find((agent) => agent.agentKey === selectedNodeId) ?? null;
  const runDuration = activeScenario?.durationMs ?? 0;

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div>
          <p className="eyebrow">Decision Chamber</p>
          <h1>Multi-Agent Decision Chamber</h1>
        </div>
        <div className="top-bar__meta">
          <span className="status-pill">{workflowPresets.find((item) => item.value === preset)?.label}</span>
          <span className="status-pill">
            {visibleSnapshot ? getStatusLabel(visibleSnapshot.run.status) : 'idle'}
          </span>
        </div>
      </header>

      <main className="main-grid">
        <aside className="panel left-panel">
          <section>
            <p className="eyebrow">Run Setup</p>
            <label className="field">
              <span>Question</span>
              <textarea
                value={question}
                onChange={(event) => updateQuestion(event.target.value)}
                rows={5}
              />
            </label>
            <label className="field">
              <span>Context</span>
              <textarea
                value={context}
                onChange={(event) => updateContext(event.target.value)}
                rows={5}
              />
            </label>
            <label className="field">
              <span>Workflow preset</span>
              <select value={preset} onChange={(event) => updatePreset(event.target.value as typeof preset)}>
                {workflowPresets.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <p className="preset-blurb">
              {workflowPresets.find((item) => item.value === preset)?.blurb}
            </p>
          </section>

          <section>
            <p className="eyebrow">Ollama</p>
            <div className="segmented-control">
              <button
                type="button"
                className={ollamaTarget === 'cloud' ? 'segment active' : 'segment'}
                onClick={() => updateOllamaTarget('cloud')}
              >
                Cloud
              </button>
              <button
                type="button"
                className={ollamaTarget === 'local' ? 'segment active' : 'segment'}
                onClick={() => updateOllamaTarget('local')}
              >
                Local
              </button>
            </div>
            <label className="field">
              <span>Base URL</span>
              <input
                value={ollamaBaseUrl}
                onChange={(event) => updateOllamaBaseUrl(event.target.value)}
                type="text"
              />
            </label>
            <label className="field">
              <span>API key</span>
              <input
                value={ollamaApiKey}
                onChange={(event) => updateOllamaApiKey(event.target.value)}
                type="password"
                placeholder={ollamaTarget === 'cloud' ? 'Required for ollama.com/api' : 'Unused for local Ollama'}
                disabled={ollamaTarget === 'local'}
              />
            </label>
            <label className="field">
              <span>Model</span>
              <input
                value={ollamaModel}
                onChange={(event) => updateOllamaModel(event.target.value)}
                type="text"
              />
            </label>
            <div className="field">
              <span>Temperature</span>
              <div className="slider-row">
                <input
                  min={0}
                  max={2}
                  step={0.1}
                  type="range"
                  value={ollamaTemperature}
                  onChange={(event) => updateOllamaTemperature(Number(event.target.value))}
                />
                <strong>{ollamaTemperature.toFixed(1)}</strong>
              </div>
            </div>
            <label className="field">
              <span>Thinking</span>
              <select
                value={ollamaThinking}
                onChange={(event) => updateOllamaThinking(event.target.value as ThinkingMode)}
              >
                <option value="off">Off</option>
                <option value="on">On</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
          </section>

          <section className="button-stack">
            <button className="primary-button" type="button" onClick={startRun}>
              Run Council
            </button>
            <button className="ghost-button" type="button" onClick={clearRun}>
              Reset Replay
            </button>
          </section>

          <section className="toggle-row">
            <label>
              <input type="checkbox" checked={demoMode} onChange={toggleDemoMode} />
              Demo mode
            </label>
            <label>
              <input type="checkbox" checked={reducedMotion} onChange={toggleReducedMotion} />
              Reduced motion
            </label>
          </section>

          {runError && (
            <section className="error-banner">
              <strong>Run error</strong>
              <p>{runError}</p>
            </section>
          )}

          <section>
            <p className="eyebrow">Example Prompts</p>
            <div className="chip-list">
              {examplePrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="chip"
                  onClick={() => updateQuestion(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </section>
        </aside>

        <section className="panel chamber-panel">
          <DecisionChamberScene />
        </section>

        <aside className="panel right-panel">
          <div className="tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={tab.id === selectedTab ? 'tab active' : 'tab'}
                onClick={() => selectTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="inspector-content">
            {selectedTab === 'overview' && visibleSnapshot && (
              <section className="stack">
                <div className="summary-card">
                  <p className="eyebrow">Run Status</p>
                  <h2>{getStatusLabel(visibleSnapshot.run.status)}</h2>
                  <p>{visibleSnapshot.run.question}</p>
                </div>
                <div className="metric-grid">
                  <MetricCard label="Agents completed" value={`${visibleSnapshot.agents.filter((agent) => agent.status === 'completed').length}/10`} />
                  <MetricCard label="Judge" value={visibleSnapshot.judge?.status ?? 'pending'} />
                  <MetricCard label="Council" value={visibleSnapshot.council?.outcome?.replaceAll('_', ' ') ?? 'pending'} />
                  <MetricCard label="Confidence" value={visibleSnapshot.finalAnswer ? `${visibleSnapshot.finalAnswer.confidence}/100` : '--'} />
                </div>
              </section>
            )}

            {selectedTab === 'agents' && (
              <section className="stack">
                {selectedAgent ? (
                  <AgentDetails agent={selectedAgent} />
                ) : (
                  <>
                    {visibleSnapshot?.agents.map((agent) => (
                      <button
                        key={agent.agentKey}
                        type="button"
                        className="agent-list-item"
                        onClick={() => selectNode(agent.agentKey)}
                      >
                        <span>{agent.agentName}</span>
                        <span className="muted">{agent.status}</span>
                      </button>
                    ))}
                  </>
                )}
              </section>
            )}

            {selectedTab === 'judge' && (
              <section className="stack">
                <div className="summary-card">
                  <p className="eyebrow">Judge Status</p>
                  <h2>{visibleSnapshot?.judge?.status ?? 'pending'}</h2>
                  <p>{visibleSnapshot?.judge?.consensusSummary ?? 'The judge will synthesize once the agents complete.'}</p>
                </div>
                {visibleSnapshot?.judge && (
                  <>
                    <BulletBlock title="Strongest arguments" items={visibleSnapshot.judge.strongestArguments} />
                    <BulletBlock title="Dissenting arguments" items={visibleSnapshot.judge.dissentingArguments} />
                    <BulletBlock title="Risks" items={visibleSnapshot.judge.risks} />
                    {visibleSnapshot.judge.thinking && (
                      <div className="info-card">
                        <p className="eyebrow">Thinking trace</p>
                        <p>{visibleSnapshot.judge.thinking}</p>
                      </div>
                    )}
                  </>
                )}
              </section>
            )}

            {selectedTab === 'council' && (
              <section className="stack">
                <div className="metric-grid">
                  <MetricCard label="Support" value={String(visibleSnapshot?.council?.supportCount ?? 0)} />
                  <MetricCard label="Revise" value={String(visibleSnapshot?.council?.reviseCount ?? 0)} />
                  <MetricCard label="Oppose" value={String(visibleSnapshot?.council?.opposeCount ?? 0)} />
                  <MetricCard label="Abstain" value={String(visibleSnapshot?.council?.abstainCount ?? 0)} />
                </div>
                <div className="summary-card">
                  <p className="eyebrow">Outcome</p>
                  <h2>{visibleSnapshot?.council?.outcome?.replaceAll('_', ' ') ?? 'pending'}</h2>
                  <p>Weighted confidence: {visibleSnapshot?.council?.weightedConfidence ?? '--'}</p>
                </div>
                {visibleSnapshot?.council?.voteBreakdown.map((vote) => (
                  <div className="vote-row" key={vote.agentKey}>
                    <div>
                      <strong>{vote.agentName}</strong>
                      <p>{vote.rationale}</p>
                    </div>
                    <span className="vote-badge" style={{ borderColor: voteTone(vote.vote), color: voteTone(vote.vote) }}>
                      {vote.vote} · {vote.confidence}
                    </span>
                  </div>
                ))}
              </section>
            )}

            {selectedTab === 'final' && (
              <section className="stack">
                <div className="summary-card">
                  <p className="eyebrow">Final Recommendation</p>
                  <h2>{visibleSnapshot?.finalAnswer?.answer ?? 'Final answer will crystallize when the council completes.'}</h2>
                  <p>Confidence {visibleSnapshot?.finalAnswer?.confidence ?? '--'} / 100</p>
                </div>
                {visibleSnapshot?.finalAnswer && (
                  <>
                    <BulletBlock title="Why this answer was chosen" items={visibleSnapshot.finalAnswer.keyReasoning} />
                    <BulletBlock title="Risks and caveats" items={visibleSnapshot.finalAnswer.caveats} />
                    {visibleSnapshot.finalAnswer.thinking && (
                      <div className="info-card">
                        <p className="eyebrow">Thinking trace</p>
                        <p>{visibleSnapshot.finalAnswer.thinking}</p>
                      </div>
                    )}
                    <div className="info-card">
                      <p className="eyebrow">Minority report</p>
                      <p>{visibleSnapshot.finalAnswer.minorityReport}</p>
                    </div>
                    <div className="info-card">
                      <p className="eyebrow">Suggested next step</p>
                      <p>{visibleSnapshot.finalAnswer.suggestedNextStep}</p>
                    </div>
                  </>
                )}
              </section>
            )}

            {selectedTab === 'metrics' && visibleSnapshot && (
              <section className="stack">
                <div className="metric-grid">
                  <MetricCard label="Events visible" value={String(visibleSnapshot.events.length)} />
                  <MetricCard label="Replay position" value={`${Math.round(replayPosition / 100) / 10}s`} />
                  <MetricCard label="Run duration" value={`${Math.round(runDuration / 100) / 10}s`} />
                  <MetricCard label="Slowest agent" value={slowestAgentLabel(visibleSnapshot.agents)} />
                </div>
                <div className="info-card">
                  <p className="eyebrow">Model mix</p>
                  <p>{visibleSnapshot.agents[0]?.model ?? ollamaModel} across agents, judge, and final writer</p>
                </div>
                <div className="info-card">
                  <p className="eyebrow">Cost estimate</p>
                  <p>
                    $
                    {visibleSnapshot.agents
                      .reduce((total, agent) => total + (agent.costEstimate ?? 0), 0)
                      .toFixed(4)}
                    {' '}demo-equivalent agent spend
                  </p>
                </div>
              </section>
            )}
          </div>
        </aside>
      </main>

      <footer className="panel timeline-panel">
        <div className="timeline-head">
          <div>
            <p className="eyebrow">Replay Timeline</p>
            <h2>
              {visibleSnapshot?.run.status ? getStatusLabel(visibleSnapshot.run.status) : 'No active run'}
            </h2>
            <span className="timeline-count">
              {demoMode ? 'local demo' : 'backend run'} · {visibleSnapshot?.events.length ?? 0} events
            </span>
          </div>
          <div className="button-row">
            <button className="ghost-button" type="button" onClick={togglePlayback}>
              {isPlaying ? 'Pause' : 'Play'}
            </button>
            <button className="ghost-button" type="button" onClick={() => setReplayPosition(runDuration)}>
              Jump to Final
            </button>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={runDuration}
          value={replayPosition}
          onChange={(event) => setReplayPosition(Number(event.target.value))}
        />
        <div className="timeline-events">
          {visibleSnapshot?.events.map((event) => (
            <span key={event.id} className="timeline-event">
              {event.eventType.replaceAll('_', ' ')}
            </span>
          ))}
        </div>
      </footer>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function BulletBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="info-card">
      <p className="eyebrow">{title}</p>
      <ul className="bullet-list">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function AgentDetails({ agent }: { agent: DecisionAgentOutput }) {
  return (
    <>
      <div className="info-card">
        <p className="eyebrow">{agent.agentRole}</p>
        <h2>{agent.agentName}</h2>
        <p>{agent.summary}</p>
        <span className="vote-badge" style={{ borderColor: voteTone(agent.vote), color: voteTone(agent.vote) }}>
          {agent.vote} · {agent.confidence}
        </span>
      </div>
      <div className="info-card">
        <p className="eyebrow">Rationale</p>
        <p>{agent.rationale}</p>
      </div>
      <BulletBlock title="Concerns" items={agent.concerns} />
      <BulletBlock title="Opportunities" items={agent.opportunities} />
      <BulletBlock title="Assumptions" items={agent.keyAssumptions} />
      {agent.thinking && (
        <div className="info-card">
          <p className="eyebrow">Thinking trace</p>
          <p>{agent.thinking}</p>
        </div>
      )}
    </>
  );
}

function slowestAgentLabel(agents: DecisionAgentOutput[]) {
  const completedAgents = agents.filter((agent) => agent.completedAt && agent.startedAt);
  if (!completedAgents.length) {
    return '--';
  }

  const slowest = completedAgents
    .map((agent) => ({
      agent,
      duration:
        new Date(agent.completedAt!).getTime() - new Date(agent.startedAt!).getTime(),
    }))
    .sort((left, right) => right.duration - left.duration)[0];

  return `${slowest.agent.agentName} · ${Math.round(slowest.duration / 100) / 10}s`;
}
