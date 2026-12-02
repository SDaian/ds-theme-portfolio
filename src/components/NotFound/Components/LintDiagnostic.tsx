import type { RouteCandidate } from '@/lib/route-suggest';

import Link from 'next/link';

type LintDiagnosticProps = {
  host: string;
  path: string;
  suggestion: RouteCandidate | null;
};

/** Long or junk paths would push the frame off screen; the start is enough to recognise. */
const MAX_PATH = 48;

const FALLBACK_ROUTES = ['/', '/blog', '/projects'];

const linkClass =
  'font-semibold text-brand-text underline decoration-1 underline-offset-4 hover:text-brand-text-hover';

/**
 * The visitor's URL reported the way Oxlint reports a problem: rule name,
 * a code frame with the offending part underlined, and a help line. The
 * frame-drawing lines are hidden from screen readers; the error and the
 * help line read as plain sentences.
 */
export const LintDiagnostic = ({ host, path, suggestion }: LintDiagnosticProps) => {
  // Empty on the server render, which stays hidden until the browser fills in the real URL.
  const shown = (path.length > MAX_PATH ? `${path.slice(0, MAX_PATH - 1)}…` : path) || '/';
  const mid = Math.floor((shown.length - 1) / 2);
  const underline = `${'─'.repeat(mid)}┬${'─'.repeat(shown.length - mid - 1)}`;
  const pad = ' '.repeat(host.length);

  return (
    <pre className='overflow-x-auto rounded-xl border border-gray-200 bg-gray-50 p-4 font-mono text-xs leading-6 text-gray-800 sm:p-6 sm:text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200'>
      <code>
        {/* The error and help lines may wrap on a phone; the frame lines can't. */}
        <span className='block whitespace-pre-wrap'>
          <span aria-hidden className='font-bold text-red-600 dark:text-red-400'>
            {'  × '}
          </span>
          <span className='sr-only'>Error: </span>
          <span className='font-semibold text-red-600 dark:text-red-400'>router(no-such-page)</span>
          {`: "${shown}" is not defined`}
        </span>
        <span aria-hidden className='block text-gray-500 dark:text-gray-400'>
          {`   ╭─[address bar:1:${host.length + 1}]`}
        </span>
        <span aria-hidden className='block'>
          <span className='text-gray-500 dark:text-gray-400'>{' 1 │ '}</span>
          {/* Phones drop the host (and its padding below) so the frame fits. */}
          <span className='hidden text-gray-500 sm:inline dark:text-gray-400'>{host}</span>
          {shown}
        </span>
        <span aria-hidden className='block'>
          <span className='text-gray-500 dark:text-gray-400'>{'   · '}</span>
          <span className='hidden sm:inline'>{pad}</span>
          <span className='text-red-600 dark:text-red-400'>{underline}</span>
        </span>
        <span aria-hidden className='block'>
          <span className='text-gray-500 dark:text-gray-400'>{'   · '}</span>
          <span className='hidden sm:inline'>{pad}</span>
          <span className='text-red-600 dark:text-red-400'>
            {`${' '.repeat(mid)}╰── this route doesn't exist`}
          </span>
        </span>
        <span aria-hidden className='block text-gray-500 dark:text-gray-400'>
          {'   ╰────'}
        </span>
        <span className='block whitespace-pre-wrap'>
          <span className='font-semibold text-brand-text'>{'  help: '}</span>
          {suggestion ? (
            <>
              {'did you mean '}
              <Link className={linkClass} href={suggestion.path}>
                {suggestion.path}
              </Link>
              ?
            </>
          ) : (
            <>
              {'no close match. Try '}
              {FALLBACK_ROUTES.map((route, i) => (
                <span key={route}>
                  {i > 0 && (i === FALLBACK_ROUTES.length - 1 ? ' or ' : ', ')}
                  <Link className={linkClass} href={route}>
                    {route}
                  </Link>
                </span>
              ))}
            </>
          )}
        </span>
      </code>
    </pre>
  );
};
