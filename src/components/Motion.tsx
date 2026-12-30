import {
  AnimatePresence,
  domAnimation,
  LazyMotion,
  MotionConfig,
  useIsPresent,
  useReducedMotion,
} from 'motion/react';
import * as m from 'motion/react-m';
import type { ReactNode } from 'react';

/** Sets one timing for the whole page, and none for people who ask for less motion. */
export function MotionProvider({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig
        transition={reduced ? { duration: 0 } : { duration: 0.32, ease: [0.2, 0, 0, 1] }}
      >
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}

interface CollapseProps {
  as?: 'div' | 'li';
  onExpanded?: () => void;
  children: ReactNode;
}

/** Opens and closes by height. Must be inside AnimatePresence to animate out. */
export function Collapse({ as = 'div', onExpanded, children }: CollapseProps) {
  const isPresent = useIsPresent();
  const Element = as === 'li' ? m.li : m.div;
  return (
    <Element
      // Content on its way out can't be clicked or focused.
      inert={!isPresent}
      initial={{ height: 0, opacity: 0, overflow: 'hidden' }}
      // Clips only while moving, so focus rings are never cut off.
      animate={{ height: 'auto', opacity: 1, transitionEnd: { overflow: 'visible' } }}
      exit={{ height: 0, opacity: 0, overflow: 'hidden' }}
      onAnimationComplete={() => {
        if (isPresent) onExpanded?.();
      }}
    >
      {children}
    </Element>
  );
}

/** Fades content up the first time it scrolls into view. */
export function Reveal({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      {children}
    </m.div>
  );
}

/** Slides a new value in whenever it changes, but not on first load. */
export function Changing({ value }: { value: string | number }) {
  return (
    <AnimatePresence initial={false}>
      <m.span
        key={value}
        style={{ display: 'inline-block' }}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {value}
      </m.span>
    </AnimatePresence>
  );
}
