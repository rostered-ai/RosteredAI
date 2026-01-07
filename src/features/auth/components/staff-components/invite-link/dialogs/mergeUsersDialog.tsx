import {
  Grid2 as Grid,
  Typography,
  TextField,
  InputAdornment,
} from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import searchStaff from '@/assets/SearchStaff.svg';

import { getUserAI } from '@/lib/auth';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { getData, postData } from '@/services/apiservices';

import { toast } from 'react-toastify';

interface AddTrainingProps {
  open: boolean;
  onClose: () => void;
  row: any;
}

const MergeUserDialog: React.FC<AddTrainingProps> = ({
  open,
  onClose,
  row,
}) => {
  const userId = getUserAI();
  const [searchTerm, setSearchTerm] = useState('');
  const [staffList, setStaffList] = useState<any[]>([]);
  const handleMergeUser = async (staffId: string) => {
    try {
      const data = {
        userId: row?.id,
        staffId: staffId,
        modifiedBy: userId?.id,
      };
      const response = await postData('staff', `merge-staff-to-user`, data);
      toast.success('Users merged successfully');
      handleClose();
      console.log(response, 'merge response');
    } catch (error) {
      toast.error('Failed to merge users');
    }
  };

  useEffect(() => {
    const fetchStaffList = async () => {
      if (!row?.id || !open) return; // Guard clause

      try {
        const responseStaff: any = await getData(
          'user',
          `/merge-staff-list?TenantId=${userId?.tenantId}&Email=${row?.email || ''}`,
        );

        console.log(responseStaff, 'response');
        setStaffList(responseStaff?.list || []);
      } catch (error) {
        console.error('Error fetching staff list:', error);
        setStaffList([]);
      }
    };

    fetchStaffList();
  }, [open, row?.id, row?.email, searchTerm, userId?.tenantId]);

  const filteredStaffList = useMemo(() => {
    if (!searchTerm.trim()) {
      return staffList;
    }

    const searchLower = searchTerm.toLowerCase().trim();

    return staffList.filter((staff) => {
      const firstName = staff.firstName?.toLowerCase() || '';
      const lastName = staff.lastName?.toLowerCase() || '';
      const fullName = `${firstName} ${lastName}`.trim();

      // Search in firstName, lastName, or full name
      return (
        firstName.includes(searchLower) ||
        lastName.includes(searchLower) ||
        fullName.includes(searchLower)
      );
    });
  }, [staffList, searchTerm]);

  const handleClose = () => {
    onClose();
  };
  return (
    <PrimaryOffCanvas
      title={`Merge ${row.firstName} ${row.lastName} with existing Rostered.ai employee`}
      open={open}
      width="lg2"
      onClose={handleClose}
      actions={[]}
    >
      <div className="form-container">
        <Grid
          container
          sx={{ paddingX: 2, paddingY: 1 }}
          rowSpacing={1}
          columnSpacing={{ xs: 1, sm: 2, md: 3 }}
        >
          <Typography
            sx={{ color: '#222222', fontSize: 16, fontFamily: 'DM Sans' }}
          >
            {row?.firstName} {row?.lastName}'s full name, email, and mobile
            number will overwrite the selected employee's details during the
            merge process. The access level and assigned location(s) will remain
            unchanged. Note: Employees who already have an email address won't
            be listed here.
          </Typography>
          <div className="form-group small-input mt-4 filter-search">
            <TextField
              placeholder={'Search People'}
              type="text"
              color="info"
              variant="outlined"
              onChange={(e) => setSearchTerm(e.target.value)}
              value={searchTerm}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment
                      position="end"
                      className="!h-[18px] !w-[18px]"
                    >
                      <img alt="micro" src={searchStaff} />
                    </InputAdornment>
                  ),
                },
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end" className="cursor-pointer">
                    {searchTerm ? (
                      <CloseIcon
                        sx={{ fontSize: 18, cursor: 'pointer' }}
                        onClick={() => {
                          setSearchTerm('');
                        }}
                      />
                    ) : (
                      <img alt="search" src={searchStaff} />
                    )}
                  </InputAdornment>
                ),
              }}
            />
          </div>
          {filteredStaffList?.map((i, index) => (
            <Grid size={{ xs: 12 }}>
              <div className="bg-lightBlue border border-[#CAF1FF] p-4 rounded-xl">
                <div className="flex justify-between items-center">
                  <div className="flex flex-col gap-1 w-1/3">
                    <p className="font-medium text-lg">
                      {i.firstName} {i.lastName}
                    </p>
                    <p className="text-sm text-[#222222]">{i?.employeeLevel}</p>
                  </div>
                  <div className="text-center w-1/3">
                    <p className="text-base font-medium text-[#222222]">
                      {i?.location}
                    </p>
                  </div>
                  <div
                    onClick={() => handleMergeUser(i.staffId)}
                    className="w-1/3 flex justify-end"
                  >
                    <button className="btn btn-small btn-outline-primary">
                      Merge User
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

export default MergeUserDialog;
