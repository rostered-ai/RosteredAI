import React from 'react';

import { AddLocationForm } from './addlocationform';

export function LocationMain() {
  return (
    <div>
      <div className="inner-page-title">
        <h3>New Location</h3>
      </div>
      <div className="inner-page-container flex flex-wrap">
        <div className="content-area">
          <AddLocationForm />
        </div>
        <div className="side-advertise"></div>
      </div>
    </div>
  );
}
