import { useState, useEffect, useRef } from 'react';

export function useTimer(durationSeconds, onExpire) {
  const [timeLeft, setTimeLeft] = useState(durationSeconds);
  const onExpireRef = useRef(onExpire);
  const firedRef = useRef(false);

  useEffect(() => { onExpireRef.current = onExpire; }, [onExpire]);

  useEffect(() => {
    if (timeLeft <= 0) {
      if (!firedRef.current) {
        firedRef.current = true;
        onExpireRef.current?.();
      }
      return;
    }
    const id = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(id);
  }, [timeLeft]);

  const progress = timeLeft / durationSeconds;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const display = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  const urgency = timeLeft <= 60 ? 'red' : timeLeft <= 90 ? 'amber' : 'green';

  return { timeLeft, progress, display, urgency, isExpired: timeLeft <= 0 };
}
