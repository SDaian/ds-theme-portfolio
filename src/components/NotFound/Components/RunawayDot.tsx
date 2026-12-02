'use client';
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { type RefObject, useEffect, useRef, useState } from 'react';

type RunawayDotProps = {
  /** Where the dot rests: the empty spot after the heading, where its period belongs. */
  anchorRef: RefObject<HTMLSpanElement | null>;
  /** The dot is positioned inside this element and never leaves it. */
  containerRef: RefObject<HTMLElement | null>;
};

/** Set on <html> while the dot is away; globals.css hides the logo's own dot. */
const ESCAPED_ATTR = 'data-dot-escaped';
/** Size of the clickable area; the visible dot inside is smaller. */
const HIT_SIZE = 40;
/** Wait for the logo's entrance animation to finish before the dot escapes from it. */
const ESCAPE_DELAY_MS = 1000;
/** How close the dot comes to the pointer. Any closer and it stops, so it can be caught. */
const FOLLOW_DISTANCE = 64;
/** After this long without pointer movement, the dot goes back to the heading. */
const IDLE_MS = 1800;
/** The logo's period is a text glyph, smaller than this dot. */
const LOGO_SCALE = 0.45;

type Point = { x: number; y: number };

function centerOf(el: Element, container: HTMLElement): Point {
  const rect = el.getBoundingClientRect();
  const box = container.getBoundingClientRect();

  return { x: rect.left + rect.width / 2 - box.left, y: rect.top + rect.height / 2 - box.top };
}

/** The logo's dot is a "." glyph: it sits on the baseline, low in its line box. */
function logoDotCenter(container: HTMLElement): Point | null {
  const dot = document.querySelector('[data-logo-dot]');

  if (!dot) return null;

  const rect = dot.getBoundingClientRect();

  if (rect.width === 0) return null;

  const box = container.getBoundingClientRect();

  return { x: rect.left + rect.width / 2 - box.left, y: rect.top + rect.height * 0.7 - box.top };
}

/**
 * The teal dot from the logo, loose on the 404 page. It escapes from the logo,
 * lands as the heading's period, and trails a mouse pointer at a distance.
 * Clicking it flies it back into the logo and goes home. With reduced motion
 * it simply sits in the heading.
 */
export const RunawayDot = ({ anchorRef, containerRef }: RunawayDotProps) => {
  const reduceMotion = useReducedMotion();
  const router = useRouter();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);
  const [visible, setVisible] = useState(false);
  const returning = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    const anchor = anchorRef.current;

    if (!container || !anchor) return;

    const root = document.documentElement;
    let atRest = false;
    let idleTimer: ReturnType<typeof setTimeout> | undefined;

    const moveTo = (point: Point, lazy: boolean) => {
      const spring = lazy
        ? { type: 'spring' as const, stiffness: 60, damping: 12 }
        : { type: 'spring' as const, stiffness: 140, damping: 14 };

      animate(x, point.x, spring);
      animate(y, point.y, spring);
    };

    const rest = () => {
      atRest = true;
      moveTo(centerOf(anchor, container), false);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (returning.current || event.pointerType !== 'mouse') return;

      const box = container.getBoundingClientRect();
      const pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
      const dx = x.get() - pointer.x;
      const dy = y.get() - pointer.y;
      const distance = Math.hypot(dx, dy);

      clearTimeout(idleTimer);
      idleTimer = setTimeout(rest, IDLE_MS);

      if (distance <= FOLLOW_DISTANCE) return;

      atRest = false;
      moveTo(
        {
          x: Math.min(Math.max(pointer.x + (dx / distance) * FOLLOW_DISTANCE, 0), box.width),
          y: Math.min(Math.max(pointer.y + (dy / distance) * FOLLOW_DISTANCE, 0), box.height),
        },
        true,
      );
    };

    const onResize = () => {
      if (atRest) {
        const point = centerOf(anchor, container);

        x.set(point.x);
        y.set(point.y);
      }
    };

    const escape = () => {
      const target = centerOf(anchor, container);
      const start = reduceMotion ? null : logoDotCenter(container);

      root.setAttribute(ESCAPED_ATTR, '');
      setVisible(true);
      atRest = true;

      if (!start) {
        x.set(target.x);
        y.set(target.y);

        return;
      }

      x.set(start.x);
      y.set(start.y);
      scale.set(LOGO_SCALE);
      animate(x, target.x, { duration: 0.9, ease: 'easeInOut' });
      // Underdamped, so it lands with a small bounce.
      animate(y, target.y, { type: 'spring', stiffness: 110, damping: 9 });
      animate(scale, 1, { duration: 0.5 });
    };

    const escapeTimer = setTimeout(escape, reduceMotion ? 0 : ESCAPE_DELAY_MS);

    window.addEventListener('resize', onResize);
    if (!reduceMotion) window.addEventListener('pointermove', onPointerMove);

    return () => {
      clearTimeout(escapeTimer);
      clearTimeout(idleTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      root.removeAttribute(ESCAPED_ATTR);
    };
  }, [anchorRef, containerRef, reduceMotion, scale, x, y]);

  const sendHome = async () => {
    const container = containerRef.current;
    const target = container && !reduceMotion ? logoDotCenter(container) : null;

    returning.current = true;

    if (target) {
      await Promise.all([
        animate(x, target.x, { duration: 0.6, ease: 'easeIn' }),
        animate(y, target.y, { duration: 0.6, ease: 'backIn' }),
        animate(scale, LOGO_SCALE, { duration: 0.6 }),
      ]);
    }

    // The dot is home: the logo shows its own again and this one goes.
    document.documentElement.removeAttribute(ESCAPED_ATTR);
    setVisible(false);
    router.push('/');
  };

  return (
    <motion.button
      aria-label='Send the runaway dot home'
      className={`group absolute top-0 left-0 z-10 flex cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
        visible ? '' : 'pointer-events-none opacity-0'
      }`}
      style={{
        x,
        y,
        width: HIT_SIZE,
        height: HIT_SIZE,
        marginLeft: -HIT_SIZE / 2,
        marginTop: -HIT_SIZE / 2,
      }}
      tabIndex={visible ? 0 : -1}
      title='Send me home'
      type='button'
      onClick={sendHome}
    >
      <motion.span
        className='block h-3 w-3 rounded-full bg-brand transition-transform group-hover:scale-125'
        style={{ scale }}
      />
    </motion.button>
  );
};
