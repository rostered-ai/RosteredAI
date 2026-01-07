import React from 'react';

interface TableTitleProps {
  title: string;
  className?: string;
  children?: React.ReactNode;
}

const SystemTableTitle: React.FC<TableTitleProps> = ({
  title,
  children,
  className,
}) => {
  return (
    <div
      className={`rounded-2xl p-6 my-2 md:flex md:items-center md:justify-between ${className ?? ''}`}
      style={{
        background:
          'linear-gradient(135deg, #FFF9F9 0%, #F8F5FE 50%, #F7EAF3 100%)',
      }}
    >
      <div className="page-title-text">
        <h3>{title}</h3>
      </div>

      {children && <div>{children}</div>}
    </div>
  );
};

export default SystemTableTitle;
