import { useEffect, useRef, useState } from 'react';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

// Fait défiler un nombre jusqu'à sa valeur (au montage, puis à chaque changement)
export const useCountUp = (target, duration = 900) => {
  const [value, setValue] = useState(prefersReducedMotion() ? target : 0);
  const fromRef = useRef(prefersReducedMotion() ? target : 0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setValue(target);
      fromRef.current = target;
      return undefined;
    }
    const from = fromRef.current;
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const current = from + (target - from) * easeOutExpo(t);
      setValue(current);
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        fromRef.current = target;
      }
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      fromRef.current = target;
    };
  }, [target, duration]);

  return value;
};

// Change d'état avec une transition de vue quand le navigateur la supporte
export const withViewTransition = (update) => {
  if (typeof document !== 'undefined' && document.startViewTransition && !prefersReducedMotion()) {
    document.startViewTransition(update);
  } else {
    update();
  }
};

// Mémorise les identifiants déjà affichés pour animer uniquement les nouveaux éléments
export const useNewIds = (ids) => {
  const seen = useRef(null);
  const fresh = new Set();
  if (seen.current === null) {
    seen.current = new Set(ids);
  } else {
    ids.forEach((id) => {
      if (!seen.current.has(id)) fresh.add(id);
    });
  }
  useEffect(() => {
    ids.forEach((id) => seen.current.add(id));
  });
  return fresh;
};
