import {
  FormControlLabel,
  Grid2 as Grid,
  RadioGroup,
  Typography,
} from '@mui/material';
import React, { useState } from 'react';

import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { CustomRadio } from '../../leave&unavailability/leave/components/LeaveSummaryPanel';
import { downloadCsvFilePost, staff } from '@/services/apiservices';
import { getUserAI } from '@/lib/auth';

interface AddTrainingProps {
  open: boolean;
  onClose: () => void;
  selectedStaff: string[];
  rowsPerPage: number;
  totalData: number;
}

const ExportStaffDialog: React.FC<AddTrainingProps> = ({
  open,
  onClose,
  selectedStaff,
  rowsPerPage,
  totalData,
}) => {
  const handleClose = () => {
    onClose();
  };
  const user = getUserAI();
  const [selectExport, setSelectExport] = useState('all');
  const onChangeApproval = (value: any) => {
    setSelectExport(value);
  };
  const handleExportStaff = async () => {
    const data: any = {
      tenantId:
        selectExport === 'all'
          ? user?.tenantId
          : '00000000-0000-0000-0000-000000000000',
      staffIds: selectExport === 'all' ? [] : selectedStaff,
    };
    try {
      await downloadCsvFilePost(
        'staff',
        `/staff-details-export`,
        data,
        'staffDetails.csv',
      );
      handleClose();
      setSelectExport('all');
    } catch (err: any) {
      console.error('Error fetching data:', err);
    }
  };
  return (
    <PrimaryOffCanvas
      title={`Export (CSV, XLSX, PDF)`}
      open={open}
      width="md"
      onClose={handleClose}
      actions={[
        {
          label: 'Cancel',
          onClick: handleClose,
          variant: 'dark' as const,
        },
        {
          label: 'Export',
          onClick: handleExportStaff,
          variant: 'primary' as const,
          //   disabled: isSubmitting,
        },
      ]}
    >
      <div className="form-container ">
        <div className="form-group">
          <RadioGroup
            value={selectExport}
            onChange={(e: any) => onChangeApproval(e.target.value)}
          >
            <FormControlLabel
              sx={{ marginBottom: '8px' }}
              value="current"
              control={<CustomRadio />}
              label={
                <Typography
                  sx={{
                    color: '#222222',
                    fontFamily: 'DM Sans',
                    fontSize: '16px',
                    lineHeight: '16px',
                    fontWeight: 400,
                    marginLeft: '4px',
                  }}
                >
                  Export Current Page Staff Data ({rowsPerPage} Staff’s)
                </Typography>
              }
            />

            <FormControlLabel
              sx={{ marginBottom: '8px' }}
              value="all"
              control={<CustomRadio />}
              label={
                <Typography
                  sx={{
                    color: '#222222',
                    fontFamily: 'DM Sans',
                    fontSize: '16px',
                    lineHeight: '16px',
                    fontWeight: 400,
                    marginLeft: '4px',
                  }}
                >
                  Export Full Staff List Data ({totalData} Staff’s)
                </Typography>
              }
            />
          </RadioGroup>
        </div>
      </div>
    </PrimaryOffCanvas>
  );
};

export default ExportStaffDialog;
