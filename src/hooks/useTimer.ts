import { useState, useEffect, useRef } from "react";

export function useTimer(initialSeconds: number, onComplete?: () => void) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onCompleteRef = useRef(onComplete);
  const completedRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const start = (newSeconds?: number) => {
    if (newSeconds !== undefined) {
      setSeconds(newSeconds);
    }
    completedRef.current = false;
    setIsRunning(true);
  };

  const stop = () => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const reset = (newSeconds: number) => {
    stop();
    setSeconds(newSeconds);
    completedRef.current = false;
  };

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSeconds(prev => {
          if (prev <= 1) {
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  useEffect(() => {
    if (isRunning && seconds === 0 && !completedRef.current) {
      completedRef.current = true;
      stop();
      onCompleteRef.current?.();
    }
  }, [isRunning, seconds]);

  return { seconds, isRunning, start, stop, reset };
}
