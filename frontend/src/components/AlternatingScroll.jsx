import { motion, useReducedMotion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1];

/**
 * Alternating scroll reveal wrapper:
 * - "horizontal": odd sections (1, 3, 5, 7, 9, 11) slide smoothly from right to left (x: +96 -> 0)
 * - "vertical": even sections (2, 4, 6, 8, 10, 12) use normal top-to-bottom vertical scroll flow (y: 44 -> 0)
 */
export function AlternatingReveal({
  children,
  mode = 'vertical',
  delay = 0,
  distance,
  className = '',
  hoverLift = false,
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const offset = distance ?? (mode === 'horizontal' ? 96 : 44);
  const initial =
    mode === 'horizontal'
      ? { opacity: 0, x: offset }
      : { opacity: 0, y: offset };

  const whileInView =
    mode === 'horizontal'
      ? { opacity: 1, x: 0 }
      : { opacity: 1, y: 0 };

  return (
    <motion.div
      initial={initial}
      whileInView={whileInView}
      whileHover={hoverLift ? { y: -6 } : undefined}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.68, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
