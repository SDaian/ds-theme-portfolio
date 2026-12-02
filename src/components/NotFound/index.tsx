'use client';
import Link from 'next/link';
import { useRef, useSyncExternalStore } from 'react';

import { type RouteCandidate, suggestRoute } from '@/lib/route-suggest';

import { LintDiagnostic } from './Components/LintDiagnostic';
import { RunawayDot } from './Components/RunawayDot';

type NotFoundProps = {
  /** Every real route a mistyped URL could have meant. */
  candidates: RouteCandidate[];
};

// One static 404 page serves every unknown URL, so the URL itself is only known
// in the browser. The server snapshot is null and the diagnostic fills in on hydration.
const noSubscribe = () => () => {};
const useLocation = () =>
  useSyncExternalStore(
    noSubscribe,
    () => `${window.location.host}${window.location.pathname}`,
    () => null,
  );

const primaryClass =
  'rounded-md bg-brand px-6 py-3 font-semibold text-brand-foreground transition-colors hover:bg-brand-lighter focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';
const secondaryClass =
  'rounded-md border border-gray-300 px-6 py-3 font-semibold transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand dark:border-gray-600 dark:hover:bg-gray-800';

export const NotFound = ({ candidates }: NotFoundProps) => {
  const containerRef = useRef<HTMLElement>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const location = useLocation();
  const slash = location?.indexOf('/') ?? -1;
  const host = location && slash >= 0 ? location.slice(0, slash) : '';
  const path = location && slash >= 0 ? location.slice(slash) : '';
  const suggestion = path ? suggestRoute(path, candidates) : null;

  return (
    <section
      ref={containerRef}
      aria-labelledby='not-found-heading'
      className='relative mx-auto mt-[65px] min-h-[calc(100vh-165px)] max-w-3xl px-4 py-12 sm:px-6 sm:py-20'
    >
      <p className='mb-3 font-mono text-sm font-semibold tracking-wider text-brand-text'>
        Error 404
      </p>
      <h1
        className='mb-4 text-4xl font-bold tracking-tight text-balance md:text-5xl'
        id='not-found-heading'
      >
        This page got lost
        {/* The runaway dot comes to rest here, as the heading's period. */}
        <span ref={anchorRef} aria-hidden className='ml-1 inline-block h-3 w-3' />
      </h1>
      <p className='mb-8 max-w-xl text-lg text-gray-600 dark:text-gray-400'>
        So did the dot from my logo. Click it to send it home, or take one of the routes below.
      </p>

      <RunawayDot anchorRef={anchorRef} containerRef={containerRef} />

      <div
        className={`mb-8 transition-opacity duration-300 ${location ? 'opacity-100' : 'opacity-0'}`}
      >
        <LintDiagnostic host={host} path={path} suggestion={suggestion} />
      </div>

      <div className='flex flex-wrap gap-3'>
        {suggestion ? (
          <>
            <Link className={primaryClass} href={suggestion.path}>
              {/* Post titles run long; the help line above already shows where it goes. */}
              {suggestion.path.startsWith('/blog/')
                ? 'Read that post'
                : `Go to ${suggestion.label}`}
            </Link>
            <Link className={secondaryClass} href='/'>
              Back to home
            </Link>
          </>
        ) : (
          <>
            <Link className={primaryClass} href='/'>
              Back to home
            </Link>
            <Link className={secondaryClass} href='/blog'>
              Read the blog
            </Link>
            <Link className={secondaryClass} href='/projects'>
              See the projects
            </Link>
          </>
        )}
      </div>
    </section>
  );
};
