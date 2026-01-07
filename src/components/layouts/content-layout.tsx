import * as React from 'react';

import { Head } from '../seo';

type ContentLayoutProps = {
  children: React.ReactNode;
  title: string;
};

export const ContentLayout = ({ children, title }: ContentLayoutProps) => {
  return (
    <>
      <Head title={title} />
      <div className="mt-6">
        <div className="mx-auto border-b-2 pb-6">
          <h1 className="pl-4 text-2xl font-semibold text-gray-900">{title}</h1>
        </div>
        <div className="mx-auto pl-4 pt-4">{children}</div>
      </div>
    </>
  );
};
