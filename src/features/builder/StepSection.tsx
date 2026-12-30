import { AnimatePresence } from 'motion/react';
import { useId, useRef, type ReactNode, type Ref } from 'react';
import { Collapse } from '../../components/Motion';
import { imageUrl } from '../../data/images';
import type { Step } from '../../domain/types';
import styles from './StepSection.module.css';

interface StepSectionProps {
  step: Step;
  position: string;
  isOpen: boolean;
  selectedCount: number;
  headerRef: Ref<HTMLButtonElement>;
  onToggle: () => void;
  children: ReactNode;
}

export function StepSection(props: StepSectionProps) {
  const { step, position, isOpen, selectedCount, headerRef, onToggle, children } = props;
  const panelId = useId();
  const sectionRef = useRef<HTMLElement>(null);

  /** Closing a tall step above can leave this one off screen, so bring it back. */
  function scrollToTop() {
    const top = sectionRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0 || top > window.innerHeight / 2) {
      sectionRef.current?.scrollIntoView({ block: 'start' });
    }
  }

  return (
    <section
      ref={sectionRef}
      className={`${styles.step} ${isOpen ? styles.open : ''}`}
      aria-label={step.title}
    >
      <p className={styles.position}>{position}</p>
      <div className={styles.body}>
        <h2>
          <button
            ref={headerRef}
            type="button"
            className={styles.header}
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={onToggle}
          >
            <img className={styles.icon} src={imageUrl(step.icon)} alt="" width="26" height="26" />
            <span className={styles.title}>{step.title}</span>
            {isOpen && <span className={styles.count}>{selectedCount} selected</span>}
            <svg className={styles.chevron} width="10" height="7" viewBox="0 0 10 7" aria-hidden>
              <path d="M5 0l5 7H0z" fill="currentColor" />
            </svg>
          </button>
        </h2>
        <div id={panelId}>
          <AnimatePresence initial={false}>
            {isOpen && (
              <Collapse onExpanded={scrollToTop}>
                <div className={styles.content}>{children}</div>
              </Collapse>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
