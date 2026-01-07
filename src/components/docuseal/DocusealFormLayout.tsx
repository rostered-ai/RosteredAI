import React from 'react';
import { DocusealForm } from '@docuseal/react';

interface DocusealFormLayoutProps {
  slug: string | undefined;
  email: string | undefined;
  onComplete?: (e: any) => void;
}

const DocusealFormLayout: React.FC<DocusealFormLayoutProps> = ({
  slug,
  email,
  onComplete,
}) => {
  return (
    <DocusealForm
      src={`${import.meta.env.VITE_DOCUSEAL_URL}/d/${slug}`}
      email={email}
      expand={false}
      // withDecline
      // withCompleteButton
      withDownloadButton={false}
      withSendCopyButton={false}
      backgroundColor="white"
      customCss={`
        #expand_form_button, .base-button, .btn-outline {
          border-radius: 10px;
          font-size: 14px;
          text-transform: capitalize;
          background-color: #01ADEF;
          width: 100%;
          height: 40px;
          min-height: 40px;
          border: none;
          color:#ffffff
        }
        #submit_form_button {
          text-transform: inherit;
        } 
        .btn-outline {
          width: auto;
          height: auto;
          min-height: auto;
        }
        #expand_form_button:hover, .base-button:hover, .btn-outline:hover {
          background-color: #1797c8; 
        }
        .bg-base-content {
          background-color: #01ADEF;
        }
        .base-input {
          border-radius: 10px;
        }
        .base-input:hover {
          border-color: rgb(0 0 0 / 87%);
        }
        .base-input:focus, .base-input:focus-within {
          border-color:#01ADEF;
          outline-style: none;
        }
      `}
      onComplete={onComplete}
    />
  );
};

export default DocusealFormLayout;
