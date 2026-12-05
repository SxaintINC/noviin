// ── ASYNC DATA HOOK ───────────────────────────────────────────────────────────
// One loader per screen: keeps the last value while refreshing (so a reload
// after a write does not blank the table), exposes the error as a string, and
// hands back reload(). `key` is any value that should re-run the loader.

import { useCallback, useEffect, useRef, useState } from "react";

export type AsyncState<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
};

type State<T> = { data: T | null; error: string | null; loaded: boolean };

export function useAsyncData<T>(loader: () => Promise<T>, key: string): AsyncState<T> {
  const [state, setState] = useState<State<T>>({ data: null, error: null, loaded: false });
  const [tick, setTick] = useState(0);
  const loaderRef = useRef(loader);

  // Keep the latest closure without reading the ref during render; declared
  // before the fetch effect so it always updates first.
  useEffect(() => {
    loaderRef.current = loader;
  });

  useEffect(() => {
    let alive = true;
    loaderRef.current().then(
      (result) => {
        if (alive) setState({ data: result, error: null, loaded: true });
      },
      (cause: unknown) => {
        if (!alive) return;
        const message = cause instanceof Error ? cause.message : String(cause);
        setState((previous) => ({ data: previous.data, error: message, loaded: true }));
      },
    );
    return () => {
      alive = false;
    };
  }, [key, tick]);

  const reload = useCallback(() => setTick((value) => value + 1), []);

  return { data: state.data, loading: !state.loaded, error: state.error, reload };
}
