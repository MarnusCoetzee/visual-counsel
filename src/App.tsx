import { useEffect } from 'react';
import { AppShell } from './components/layout/AppShell';
import { useChamberStore } from './lib/state/chamberStore';

export default function App() {
  const initialize = useChamberStore((state) => state.initialize);
  const tick = useChamberStore((state) => state.tick);
  const isPlaying = useChamberStore((state) => state.isPlaying);
  const reducedMotion = useChamberStore((state) => state.reducedMotion);

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (!isPlaying) {
      return;
    }

    const frameMs = reducedMotion ? 240 : 120;
    const timer = window.setInterval(() => {
      tick(frameMs);
    }, frameMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, reducedMotion, tick]);

  return <AppShell />;
}
