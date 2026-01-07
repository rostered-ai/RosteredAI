import { Grid2 as Grid } from '@mui/material';
import React from 'react';
import EyeIcon from '@/assets/contract/eye-icons.svg';

import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';

interface AddTrainingProps {
  open: boolean;
  onClose: () => void;
  areaData: any;
}

const AreasDialog: React.FC<AddTrainingProps> = ({
  open,
  onClose,
  areaData,
}) => {
  const handleClose = () => {
    onClose();
  };
  function hexToRgb(hex: string) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
      : null;
  }
  return (
    <PrimaryOffCanvas
      title={`${areaData?.qualificationName}`}
      subTitle="Required in Areas"
      open={open}
      width="md"
      onClose={handleClose}
      actions={[]}
    >
      <div className="form-container ">
        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          {areaData?.qualificationAreaDetails?.map((i: any) => (
            <Grid size={{ xs: 12 }}>
              <div className="bg-white border border-[#CAF1FF] p-4 rounded-xl">
                {' '}
                <div className="items-center flex gap-1">
                  <span
                    className="size-4 rounded-full inline-block"
                    style={{
                      backgroundColor: `rgba(${hexToRgb(i.areaColor)}, 0.2)`,
                      border: `1px solid ${i.areaColor}`,
                    }}
                  ></span>
                  <span className=" text-sm">
                    {' '}
                    {i.areaName} @ {i.locationName}
                  </span>
                </div>{' '}
              </div>
            </Grid>
          ))}
        </Grid>
      </div>
    </PrimaryOffCanvas>
  );
};

export default AreasDialog;
