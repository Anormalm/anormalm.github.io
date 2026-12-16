import { useEffect, useState } from 'react';
import { fetchVisitorArchive, recordVisitorSignal } from '../lib/visitorSignals';
import { reportFromArchive } from '../lib/visitorReport';

export const useVisitorReport = () => {
  const [snapshot, setSnapshot] = useState({ status: 'loading', report: null });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let fetching = false;
    const refresh = async () => {
      if (signal.aborted || document.hidden || fetching) return;
      fetching = true;
      try {
        const archive = await fetchVisitorArchive(signal);
        if (!signal.aborted) setSnapshot({ ...reportFromArchive(archive), status: 'ready' });
      } catch {
        if (!signal.aborted) setSnapshot(previous => ({ ...previous, status: 'error' }));
      } finally {
        fetching = false;
      }
    };
    // The recorder shares the pending promise with App's daily visit check.
    recordVisitorSignal().then(refresh);
    const timer = setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return snapshot;
};
