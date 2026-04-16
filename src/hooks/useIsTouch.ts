import { useEffect, useState } from 'react';

/**
 * 터치/거친 포인터 디바이스 감지. `(pointer: coarse)` 변경에 실시간 반응.
 */
export function useIsTouch(): boolean {
  const [touch, setTouch] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(pointer: coarse)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    const handler = (e: MediaQueryListEvent) => setTouch(e.matches);
    if (mq.addEventListener) mq.addEventListener('change', handler);
    else mq.addListener(handler);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', handler);
      else mq.removeListener(handler);
    };
  }, []);

  return touch;
}
