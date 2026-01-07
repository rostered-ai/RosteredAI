import { Grid2 as Grid, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';

import { getUserAI } from '@/lib/auth';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { StaffType } from '@/types/admin-components-types';
import DeleteIcon from '@/assets/deleteIcon.svg';
import { capitalizeFirstLetter } from '@/utils/format';
import { toast } from 'react-toastify';
import { useArchiveStaff } from '../api/archive-team-member';

interface ArchiveProps {
  open: boolean;
  onClose: (isReset?: boolean) => void;
  bulkIds?: string[];
  usersData: StaffType[];
}

const ArchiveTeamMember: React.FC<ArchiveProps> = ({
  open,
  onClose,
  bulkIds,
  usersData,
}) => {
  const userId = getUserAI();
  const [staffList, setStaffList] = useState<StaffType[]>(usersData);
  useEffect(() => {
    if (!open || !bulkIds || bulkIds.length === 0) return;

    setStaffList(usersData);
  }, [open, bulkIds]);

  // ✅ New Save handler with validation
  const archiveStaff = useArchiveStaff({
    mutationConfig: {
      onSuccess: () => {
        toast.success('Team Member Archive Successfully.');
        handleClose(true);
      },
      onError: () => {},
    },
  });
  const handleSave = () => {
    archiveStaff.mutate({
      data: {
        staffIds: bulkIds?.join(','),
        modifiedBy: userId?.id,
      },
    });
    // TODO: Submit logic
  };

  const handleRemove = (id: number) => {
    if (staffList.length > 1) {
      setStaffList(staffList.filter((i) => i.tblStaffId !== id));
    }
  };

  const handleClose = (isReset = false) => {
    setStaffList([]);
    onClose(isReset);
  };
  return (
    <PrimaryOffCanvas
      title="Are you sure you want to Archive these Staff’s"
      open={open}
      width="base"
      onClose={() => handleClose()}
      actions={[
        { label: 'No,Cancel', onClick: () => onClose(), variant: 'none' },
        {
          label: archiveStaff.isPending ? 'Archiving' : 'Ok Archive It.',
          onClick: handleSave, // ✅ Use new save function
          variant: 'danger',
          disabled: archiveStaff.isPending,
        },
      ]}
    >
      <div className="form-container">
        <Grid
          container
          sx={{
            paddingLeft: { xs: '0px !important', sm: 2 },
            paddingRight: { xs: '0px !important', sm: 2 },
            paddingY: 1,
          }}
          rowSpacing={1}
          columnSpacing={{ xs: 1, sm: 2, md: 3 }}
        >
          <Typography
            sx={{ color: '#222222', fontSize: 16, fontFamily: 'DM Sans' }}
          >
            {staffList.length} Team members are selected
          </Typography>
          {staffList?.map((i) => (
            <Grid
              key={i.tblStaffId}
              size={{ xs: 12 }}
              sx={{ marginTop: '4px' }}
            >
              <div className="bg-lightBlue flex justify-between items-center md:p-4 p-2 rounded-xl border border-[#CAF1FF]">
                <div className="flex flex-col gap-1">
                  <p className="font-medium text-lg">
                    {capitalizeFirstLetter(i?.firstName)}{' '}
                    {capitalizeFirstLetter(i?.lastName)}
                  </p>
                  <div className="flex gap-2 items-center text-sm text-[#222222]">
                    <p>{capitalizeFirstLetter(i?.permissionLevel)}</p>{' '}
                    <div className="bg-primaryBlue size-1.5 rounded-full"></div>{' '}
                    <p>{i?.mobileNumber}</p>{' '}
                    <div className="bg-primaryBlue size-1.5 rounded-full"></div>{' '}
                    <p>{i?.emailAddress}</p>
                  </div>
                </div>
                {staffList.length > 1 && (
                  <div>
                    <button
                      onClick={() => handleRemove(i?.tblStaffId)}
                      className="btn btn-outline-danger btn-small copy-btn"
                    >
                      <img src={DeleteIcon} alt="delete-icon" />
                    </button>
                  </div>
                )}
              </div>
            </Grid>
          ))}
        </Grid>
      </div>
    </PrimaryOffCanvas>
  );
};

export default ArchiveTeamMember;
