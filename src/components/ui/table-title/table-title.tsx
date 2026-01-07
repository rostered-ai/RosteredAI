import React from 'react';


interface TableTitleProps {
  title: string;
  buttonText: string;
  handleAdd: () => void;
  subtitle?: string;
  additionalButtons?: React.ReactNode;
  showMainButton?: boolean;
}

const TableTitle: React.FC<TableTitleProps> = ({
  title,
  buttonText,
  handleAdd,
  subtitle,
  additionalButtons,
  showMainButton = true,
}) => {
  return (
    <div className="inner-page-title flex bg-light">
      <div className="page-title-text">
        <h3>{title}</h3>
        {subtitle && (
          <p className='-mt-0.5'>{subtitle}</p>
        )}
      </div>

      <div className="page-title-buttons">
        {additionalButtons}
        {showMainButton && (
          <button className="btn btn-primary btn-medium" onClick={handleAdd}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M6 6V0H8V6H14V8H8V14H6V8H0V6H6Z" /></svg>
            <span>{buttonText}</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default TableTitle;
