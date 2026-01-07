import React, { forwardRef } from 'react';
import {
  ReusableTabLayoutProps,
  StaffFormLayout,
  StaffFormLayoutHandles,
} from '../paperless-staff/staff-form-header-layout';

const StaffHr = forwardRef<StaffFormLayoutHandles, ReusableTabLayoutProps>(
  (
    { tabs, title, buttons, defaultTab = 0, className = '', titleComponent },
    ref,
  ) => {
    return (
      <StaffFormLayout
        ref={ref}
        tabs={tabs}
        title={title}
        buttons={buttons}
        defaultTab={defaultTab}
        className={className}
        titleComponent={titleComponent}
        noIndex={true}
      />
    );
  },
);

export default StaffHr;
