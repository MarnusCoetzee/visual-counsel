import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Line, OrbitControls, PerspectiveCamera, RoundedBox, Text, Torus } from '@react-three/drei';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { agentDefinitions, voteTone } from '../../lib/demo/decisionDemo';
import { useChamberStore } from '../../lib/state/chamberStore';

export function DecisionChamberScene() {
  const visibleSnapshot = useChamberStore((state) => state.visibleSnapshot);
  const selectedNodeId = useChamberStore((state) => state.selectedNodeId);
  const selectNode = useChamberStore((state) => state.selectNode);
  const reducedMotion = useChamberStore((state) => state.reducedMotion);
  const cameraMode = useChamberStore((state) => state.cameraMode);

  return (
    <div className="scene-frame">
      <Canvas shadows dpr={[1, 2]}>
        <color attach="background" args={['#05090f']} />
        <fog attach="fog" args={['#05090f', 11, 28]} />
        <PerspectiveCamera makeDefault position={[0, 6.4, 14.5]} fov={46} />
        <ambientLight intensity={0.55} />
        <pointLight position={[0, 6, 0]} intensity={18} color="#b6e6ff" />
        <pointLight position={[6, 3, 6]} intensity={10} color="#ffb479" />
        <spotLight
          position={[0, 12, 0]}
          intensity={12}
          penumbra={0.55}
          angle={0.35}
          color="#89d0ff"
        />
        <SceneCameraRig mode={cameraMode} reducedMotion={reducedMotion} />
        <Floor />
        <PromptCore active={Boolean(visibleSnapshot)} />
        <JudgeNode
          status={visibleSnapshot?.judge?.status ?? 'pending'}
          selected={selectedNodeId === 'judge'}
          reducedMotion={reducedMotion}
          onSelect={() => selectNode('judge')}
        />
        {agentDefinitions.map((agent, index) => {
          const snapshot = visibleSnapshot?.agents.find((item) => item.agentKey === agent.key);
          const angle = (index / agentDefinitions.length) * Math.PI * 2;
          const position: [number, number, number] = [Math.cos(angle) * 4.65, 0.72, Math.sin(angle) * 4.65];
          return (
            <group key={agent.key}>
              <AgentEdge
                start={[0, 1.2, 0]}
                end={[position[0], position[1], position[2]]}
                active={snapshot?.status === 'thinking' || snapshot?.status === 'completed'}
                color={agent.accent}
              />
              <AgentNode
                name={agent.name}
                glyph={agent.glyph}
                role={agent.role}
                accent={agent.accent}
                position={position}
                selected={selectedNodeId === agent.key}
                status={snapshot?.status ?? 'pending'}
                confidence={snapshot?.confidence ?? null}
                vote={snapshot?.vote ?? null}
                reducedMotion={reducedMotion}
                onSelect={() => selectNode(agent.key)}
              />
            </group>
          );
        })}
        <CouncilRing
          visible={Boolean(visibleSnapshot?.council)}
          reducedMotion={reducedMotion}
          selected={selectedNodeId === 'council'}
          votes={visibleSnapshot?.council?.voteBreakdown ?? []}
          onSelect={() => selectNode('council')}
        />
        <FinalAnswerArtifact
          active={Boolean(visibleSnapshot?.finalAnswer)}
          selected={selectedNodeId === 'final'}
          reducedMotion={reducedMotion}
          onSelect={() => selectNode('final')}
        />
        <OrbitControls
          enablePan={false}
          minDistance={8}
          maxDistance={16}
          maxPolarAngle={Math.PI / 2.1}
          minPolarAngle={Math.PI / 3.2}
        />
      </Canvas>
    </div>
  );
}

function SceneCameraRig({
  mode,
  reducedMotion,
}: {
  mode: 'overview' | 'agent_focus' | 'judge_focus' | 'council' | 'final';
  reducedMotion: boolean;
}) {
  useFrame((state) => {
    const targets: Record<typeof mode, THREE.Vector3> = {
      overview: new THREE.Vector3(0, 6.4, 14.5),
      agent_focus: new THREE.Vector3(5.2, 3.2, 7.8),
      judge_focus: new THREE.Vector3(0, 4.6, 8),
      council: new THREE.Vector3(0, 7, 10.6),
      final: new THREE.Vector3(0, 4, 7.2),
    };
    const target = targets[mode];
    const lerpFactor = reducedMotion ? 0.08 : 0.04;
    state.camera.position.lerp(target, lerpFactor);
    state.camera.lookAt(0, 1.4, 0);
  });

  return null;
}

function Floor() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[6.8, 96]} />
        <meshStandardMaterial color="#080b0f" metalness={0.45} roughness={0.78} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 0]}>
        <ringGeometry args={[4.35, 4.52, 96]} />
        <meshBasicMaterial color="#2c5d58" transparent opacity={0.58} />
      </mesh>
    </group>
  );
}

function PromptCore({ active }: { active: boolean }) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.scale.setScalar(1 + Math.sin(clock.getElapsedTime() * 1.6) * (active ? 0.05 : 0.02));
  });

  return (
    <group position={[0, 0.85, -2.4]}>
      <mesh ref={ref}>
        <icosahedronGeometry args={[0.64, 1]} />
        <meshStandardMaterial color="#78e0d2" emissive="#26675f" emissiveIntensity={1.35} />
      </mesh>
      <Text position={[0, -0.95, 0]} fontSize={0.18} color="#d9fff9">
        Prompt Core
      </Text>
    </group>
  );
}

function JudgeNode({
  status,
  selected,
  reducedMotion,
  onSelect,
}: {
  status: string;
  selected: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const pulse = reducedMotion ? 0.02 : 0.06;
    const intensity = status === 'reviewing' ? pulse : 0.02;
    ref.current.scale.setScalar(1.1 + Math.sin(clock.getElapsedTime() * 1.5) * intensity + (selected ? 0.12 : 0));
  });

  const color = status === 'completed' ? '#b7fff3' : status === 'reviewing' ? '#7be0ff' : '#49637d';

  return (
    <group position={[0, 1.3, 0]} onClick={onSelect}>
      <mesh ref={ref} castShadow>
        <octahedronGeometry args={[0.98, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} metalness={0.2} roughness={0.2} />
      </mesh>
      <Html position={[0, 1.36, 0]} center>
        <div className={selected ? 'node-label selected' : 'node-label'}>
          <strong>Judge</strong>
          <span>{status}</span>
        </div>
      </Html>
    </group>
  );
}

function AgentNode({
  name,
  glyph,
  role,
  accent,
  position,
  selected,
  status,
  confidence,
  vote,
  reducedMotion,
  onSelect,
}: {
  name: string;
  glyph: string;
  role: string;
  accent: string;
  position: [number, number, number];
  selected: boolean;
  status: string;
  confidence: number | null;
  vote: string | null;
  reducedMotion: boolean;
  onSelect: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ref.current || !ringRef.current) return;
    const phase = clock.getElapsedTime() * (reducedMotion ? 0.7 : 1.3);
    const bob = reducedMotion ? 0.03 : 0.09;
    ref.current.position.y = position[1] + Math.sin(phase + position[0]) * bob;
    const scaleBoost = selected ? 1.16 : 1;
    const pulse = status === 'thinking' ? Math.sin(phase * 2.2) * 0.08 : 0;
    ref.current.scale.setScalar(scaleBoost + pulse);
    ringRef.current.rotation.z += reducedMotion ? 0.002 : 0.004;
  });

  const emissive = status === 'completed' ? accent : status === 'thinking' ? '#9fe8ff' : '#203545';
  const ringColor = vote ? voteTone(vote as never) : '#36526a';

  return (
    <group ref={ref} position={position} onClick={onSelect}>
      <mesh castShadow>
        <sphereGeometry args={[0.48, 48, 48]} />
        <meshStandardMaterial color="#0f2336" emissive={emissive} emissiveIntensity={0.95} metalness={0.15} roughness={0.34} />
      </mesh>
      <mesh ref={ringRef} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.72, 0.045, 18, 80]} />
        <meshBasicMaterial color={ringColor} transparent opacity={confidence ? 0.9 : 0.3} />
      </mesh>
      <Text position={[0, 0.03, 0.5]} fontSize={0.2} color="#eef6ff">
        {glyph}
      </Text>
      <Html position={[0, -0.9, 0]} center>
        <div className={selected ? 'node-label selected' : 'node-label'}>
          <strong>{name}</strong>
          <span>{role}</span>
        </div>
      </Html>
    </group>
  );
}

function AgentEdge({
  start,
  end,
  active,
  color,
}: {
  start: [number, number, number];
  end: [number, number, number];
  active: boolean;
  color: string;
}) {
  const points = useMemo(() => [new THREE.Vector3(...start), new THREE.Vector3(...end)], [start, end]);
  return <Line points={points} color={active ? color : '#18324a'} lineWidth={1.4} transparent opacity={active ? 0.88 : 0.32} />;
}

function CouncilRing({
  visible,
  reducedMotion,
  selected,
  votes,
  onSelect,
}: {
  visible: boolean;
  reducedMotion: boolean;
  selected: boolean;
  votes: Array<{ agentKey: string; vote: string; confidence: number }>;
  onSelect: () => void;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!ref.current) return;
    ref.current.rotation.y += reducedMotion ? 0.002 : 0.005;
  });

  if (!visible) {
    return null;
  }

  return (
    <group ref={ref} position={[0, 0.15, 0]} onClick={onSelect}>
      {votes.map((vote, index) => {
        const angle = (index / votes.length) * Math.PI * 2;
        const radial = 2.72;
        const height = 0.15 + vote.confidence / 240;
        return (
          <mesh
            key={vote.agentKey}
            position={[Math.cos(angle) * radial, height, Math.sin(angle) * radial]}
            rotation-y={-angle}
          >
            <boxGeometry args={[0.28, height * 2.2, 0.55]} />
            <meshStandardMaterial color={voteTone(vote.vote as never)} emissive={voteTone(vote.vote as never)} emissiveIntensity={0.65} />
          </mesh>
        );
      })}
      <Torus args={[2.64, selected ? 0.07 : 0.045, 18, 80]} rotation-x={Math.PI / 2}>
        <meshBasicMaterial color={selected ? '#dcfff8' : '#6fc2b8'} transparent opacity={0.8} />
      </Torus>
    </group>
  );
}

function FinalAnswerArtifact({
  active,
  selected,
  reducedMotion,
  onSelect,
}: {
  active: boolean;
  selected: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}) {
  const ref = useRef<THREE.Group>(null);

  useEffect(() => {
    if (!ref.current) {
      return;
    }
    ref.current.visible = active;
  }, [active]);

  useFrame(({ clock }) => {
    if (!ref.current || !active) return;
    ref.current.rotation.y += reducedMotion ? 0.004 : 0.008;
    ref.current.position.y = 2.72 + Math.sin(clock.getElapsedTime() * 1.8) * (reducedMotion ? 0.04 : 0.08);
  });

  return (
    <group ref={ref} position={[0, 2.72, 0]} onClick={onSelect}>
      <RoundedBox args={[0.98, 1.28, 0.26]} radius={0.06} smoothness={4}>
        <meshStandardMaterial color={selected ? '#ffffff' : '#d5fff9'} emissive="#78e0d2" emissiveIntensity={1.05} metalness={0.15} roughness={0.18} />
      </RoundedBox>
      <Text position={[0, 0, 0.2]} fontSize={0.12} color="#062033" maxWidth={0.88}>
        FINAL
      </Text>
    </group>
  );
}
