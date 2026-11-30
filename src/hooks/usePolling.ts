import { useCallback, useEffect, useEffectEvent, useRef } from "react";

interface PollingOptions<Key, Result> {
  key: Key | null;
  intervalMs: number;
  request: (key: Key, signal: AbortSignal) => Promise<Result>;
  shouldContinue: (result: Result) => boolean;
  onUpdate?: (result: Result) => void;
  onComplete: (result: Result, key: Key) => void | Promise<void>;
  onError: (error: unknown) => void;
}

export default function usePolling<Key extends string | number, Result>({
  key,
  intervalMs,
  request,
  shouldContinue,
  onUpdate,
  onComplete,
  onError,
}: PollingOptions<Key, Result>) {
  const stopRef = useRef<(() => void) | null>(null);

  const runRequest = useEffectEvent(async (pollingKey: Key, signal: AbortSignal) => {
    const result = await request(pollingKey, signal);
    if (signal.aborted) return false;

    if (shouldContinue(result)) {
      onUpdate?.(result);
      return true;
    }

    await onComplete(result, pollingKey);
    return false;
  });
  const reportError = useEffectEvent(onError);

  useEffect(() => {
    if (key === null) return;

    const controller = new AbortController();
    const { signal } = controller;
    let timeoutId: number | undefined;

    function stop() {
      controller.abort();
      window.clearTimeout(timeoutId);
    }

    async function poll(pollingKey: Key) {
      if (signal.aborted) return;

      try {
        const continuePolling = await runRequest(pollingKey, signal);
        if (continuePolling && !signal.aborted) {
          timeoutId = window.setTimeout(() => void poll(pollingKey), intervalMs);
        }
      } catch (error) {
        if (!signal.aborted) reportError(error);
      }
    }

    stopRef.current = stop;
    void poll(key);

    return () => {
      stop();
      stopRef.current = null;
    };
  }, [key, intervalMs]);

  return useCallback(() => stopRef.current?.(), []);
}
