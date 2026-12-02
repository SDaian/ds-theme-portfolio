'use client';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Fragment } from 'react';

import { Reveal } from '@/components/Utils/Reveal';

import { PROJECT_ITEMS } from '../Data/ProjectItems';

import { ProjectCard } from './ProjectCard';

const ProjectsSection = () => {
  const featured = PROJECT_ITEMS.filter((project) => project.featured);

  return (
    <section aria-labelledby='projects-heading' className='scroll-mt-16' id='projects'>
      <div className='container mx-auto py-16 md:py-24'>
        <header className='mb-16 text-center'>
          <h2 className='mb-4 text-4xl font-bold md:text-5xl' id='projects-heading'>
            Projects
          </h2>
          <div className='mx-auto h-1 w-16 rounded-full bg-brand' />
        </header>

        {/* Half the old gap on each side of the divider keeps the same total spacing. */}
        <div className='flex flex-col gap-8 md:gap-12'>
          {featured.map((project, i) => (
            <Fragment key={project.slug}>
              {i > 0 && <hr className='border-gray-200 dark:border-gray-700' />}
              <Reveal index={i} width='100%'>
                <ProjectCard index={i} project={project} />
              </Reveal>
            </Fragment>
          ))}
        </div>

        <div className='mt-14 text-center'>
          <Link
            className='inline-flex items-center gap-2 font-semibold text-brand-text transition-colors hover:text-brand-text-hover'
            href='/projects'
          >
            See all projects
            <ArrowRight className='h-4 w-4' />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;
