import type { RouteCandidate } from '@/lib/route-suggest';
import type { Metadata } from 'next';

import { NotFound } from '@/components/NotFound';
import { generateBlogUrl, getAllBlogPosts } from '@/lib/mdx';
import { STATIC_ROUTES } from '@/lib/routes';
import { searchTitle } from '@/lib/site-metadata';

// Next sends the 404 status and a noindex robots tag on its own.
export const metadata: Metadata = {
  title: searchTitle('Page not found'),
};

const ROUTE_LABELS: Record<string, string> = {
  '/': 'Home',
  '/blog': 'Blog',
  '/projects': 'Projects',
  '/frontend-interview-preparation': 'Interview prep',
};

// Home-page sections people type as if they were pages ("/about").
const SECTIONS: RouteCandidate[] = [
  { path: '/#about', label: 'About' },
  { path: '/#experience', label: 'Experience' },
  { path: '/#contact', label: 'Contact' },
];

export default function NotFoundPage() {
  const candidates: RouteCandidate[] = [
    ...STATIC_ROUTES.map(({ path }) => ({ path, label: ROUTE_LABELS[path] ?? path })),
    ...SECTIONS,
    ...getAllBlogPosts().map(({ slug, title }) => ({ path: generateBlogUrl(slug), label: title })),
  ];

  return <NotFound candidates={candidates} />;
}
