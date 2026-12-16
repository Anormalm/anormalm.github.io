import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchVisitorArchive, recordVisitorSignal } from '../lib/visitorSignals';
import { reportFromArchive } from '../lib/visitorReport';

export const useVisitorReport = ({ recordVisit = false } = {}) => {
  const [snapshot, setSnapshot] = useState({ status: 'loading', report: null, updated: null });
  const pending = useRef(null);

  const refresh = useCallback(async () => {
    pending.current?.abort();
    setSnapshot(previous => previous.status === 'loading' ? previous : { ...previous, status: 'loading' });
    const request = new AbortController();
    pending.current = request;
    const timeout = setTimeout(() => request.abort(), 10000);
    try {
      const archive = await fetchVisitorArchive(request.signal);
      if (pending.current !== request) return;
      setSnapshot({ ...reportFromArchive(archive), status: 'ready' });
    } catch {
      // Never substitute zero for a failed read or discard a good previous count.
      if (pending.current === request) setSnapshot(previous => ({ ...previous, status: 'error' }));
    } finally {
      clearTimeout(timeout);
      if (pending.current === request) pending.current = null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    const start = async () => {
      // On the homepage include today's visit before reading the shared total.
      if (recordVisit) await recordVisitorSignal();
      if (active) refresh();
    };
    start();
    const tick = () => { if (!document.hidden && !pending.current) refresh(); };
    const timer = setInterval(tick, 60_000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
      pending.current?.abort();
      pending.current = null;
    };
  }, [recordVisit, refresh]);

  return { ...snapshot, refresh };
};
