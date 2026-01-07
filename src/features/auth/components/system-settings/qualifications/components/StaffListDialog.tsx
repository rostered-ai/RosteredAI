import { Grid2 as Grid } from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';

import EyeIcon from '@/assets/contract/eye-icons.svg';
import mailIcon from '@/assets/envelope.svg';

import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';

interface AddTrainingProps {
  open: boolean;
  onClose: () => void;
  staffData: any;
}

const StaffListDialog: React.FC<AddTrainingProps> = ({
  open,
  onClose,
  staffData,
}) => {
  const handleClose = () => {
    onClose();
  };
  return (
    <PrimaryOffCanvas
      title={`${staffData?.qualificationName}`}
      subTitle="Staff List"
      open={open}
      width="md"
      onClose={handleClose}
      actions={[]}
    >
      <div className="form-container ">
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          {staffData?.qualificationStaffDetails?.map((i: any) => (
            <Grid size={{ xs: 12 }}>
              <div className="bg-white border border-[#CAF1FF] p-4 rounded-xl">
                <div className="flex justify-between items-center">
                  <div className="flex flex-col  w-1/3">
                    <p className=" text-lg font-medium">{i.staffName}</p>
                    <span className="text-sm">{i.staffEmail}</span>
                  </div>

                  <div className="w-1/3 flex justify-end gap-2">
                    <button className="btn btn-small !px-1.5 btn-outline-primary">
                      <img src={mailIcon} alt="eye-icon" />
                    </button>
                    <button className="btn btn-small !px-1.5 btn-outline-green">
                      <img src={EyeIcon} alt="eye-icon" />
                    </button>
                  </div>
                </div>
              </div>
            </Grid>
          ))}
        </Grid>
      </div>
    </PrimaryOffCanvas>
  );
};

export default StaffListDialog;
