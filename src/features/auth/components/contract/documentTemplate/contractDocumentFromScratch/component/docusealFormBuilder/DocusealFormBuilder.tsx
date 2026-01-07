import React from 'react';
import { DocusealFormBuilderProps } from '../../type';
import DocusealBuilderLayout from '@/components/docuseal/DocusealBuilderLayout';

const DocusealFormBuilder = ({
  token,
  handleGetDocusealFields,
  handleDocusealFields,
}: DocusealFormBuilderProps) => {
  return (
    <div className="docuseal-form-builder h-full">
      <DocusealBuilderLayout
        token={token}
        onLoad={handleGetDocusealFields}
        onChange={handleDocusealFields}
      />
    </div>
  );
};

export default DocusealFormBuilder;
