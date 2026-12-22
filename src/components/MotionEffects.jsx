import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';

const EASE_ARCH = [0.22, 1, 0.36, 1];
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function ScrollProgressBar({ stopMotion = false }) {
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || stopMotion || prefersReduced) return null;

  return (
    <motion.div
      className="scroll-progress-bar"
      style={{ scaleX }}
      aria-hidden="true"
    />
  );
}

export function HeroParallaxMedia({ stopMotion = false, children }) {
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);
  const active = mounted && !stopMotion && !prefersReduced;

  return (
    <div ref={ref} className="hero-media">
      <motion.div
        className="hero-media-motion"
        style={active ? { y, scale } : { y: '0%', scale: 1 }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function HeroEntrance({ delay = 0, className = '', children }) {
  const combinedClass = `${className} hero-rise-in`.trim();

  return (
    <div
      className={combinedClass}
      style={delay > 0 ? { animationDelay: `${delay}s` } : undefined}
    >
      {children}
    </div>
  );
}

export function RevealInView({
  stopMotion = false,
  delay = 0,
  yOffset = 18,
  className,
  children,
}) {
  const ref = useRef(null);
  const prefersReduced = useReducedMotion();
  const [belowFold, setBelowFold] = useState(false);
  const inView = useInView(ref, { once: true, amount: 'some' });

  useIsomorphicLayoutEffect(() => {
    if (stopMotion || prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (rect.top >= window.innerHeight) {
      setBelowFold(true);
    }
  }, [stopMotion, prefersReduced]);

  const shouldHide = belowFold && !inView && !stopMotion && !prefersReduced;

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={false}
      animate={shouldHide ? { opacity: 0.01, y: yOffset } : { opacity: 1, y: 0 }}
      transition={
        shouldHide || stopMotion || prefersReduced
          ? { duration: 0 }
          : { duration: 0.48, delay, ease: EASE_ARCH }
      }
    >
      {children}
    </motion.div>
  );
}
