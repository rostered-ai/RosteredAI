import {
  Grid,
  InputAdornment,
  TextField,
  Typography,
  CircularProgress,
} from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';
import debounce from 'lodash.debounce';
import { toast } from 'react-toastify';
import searchStaff from '../../../../../../assets/SearchStaff.svg';

import { MuiDialog } from '@/components/ui/primary-mui-dialog';
import { getUserAI } from '@/lib/auth';
import { useGetMergeStaffList } from '../api/get-merge-staff-list';
import { useMergeStaffToUser } from '../api/create-merge-staff-to-user';
import { useRefetchData } from '../../../admin-components/admin-store';

interface InviteRequestDialogProps {
  open: boolean;
  onClose: () => void;
  row: any;
  className?: string;
}

const InviteRequestDialog: React.FC<InviteRequestDialogProps> = ({
  open,
  onClose,
  row,
  className
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [inviteRequestData, setInviteRequestData] = useState<any[]>([]);

  const id = getUserAI(); // Get tenant ID
  const { setRefetchData } = useRefetchData();

  const fullName = `${(row.firstName || '').trim()} ${(row.lastName || '').trim()}`;

  // Memoized query parameters
  const queryParams = useMemo(() => {
    const params: any = {
      TenantId: id?.tenantId,
      Emails: row?.email,
    };

    // Only include the Search parameter if searchTerm is not empty
    if (searchTerm.trim()) {
      params.Search = searchTerm.trim();
    }

    return params;
  }, [id?.tenantId, row?.email, searchTerm]);

  // Fetch merge staff list
  const { data, isLoading, error, refetch } = useGetMergeStaffList({
    queryParams,
  });

  // Merge staff mutation
  const mergeStaffToUser = useMergeStaffToUser({
    mutationConfig: {
      onSuccess: () => {
        setRefetchData();
        toast.success('Staff merged successfully!');
        onClose(); // Close the dialog after a successful merge
      },
      onError: (error: any) => {
        console.error('Error merging staff:', error);
        toast.error('Failed to merge staff. Please try again.');
      },
    },
  });

  const [isMerging, setIsMerging] = useState(false);

  const handleMerge = (selectedRow: any) => {
    if (!row?.id || !selectedRow.staffId) {
      toast.error('Missing required data for merging.');
      return;
    }
    setIsMerging(true);

    mergeStaffToUser.mutate(
      {
        userId: row?.id,
        staffId: selectedRow?.staffId,
      },
      {
        onSettled: () => setIsMerging(false),
      },
    );
  };

  // Update invite request data when API response changes
  useEffect(() => {
    if (data) {
      setInviteRequestData(data.list || []); // Ensure data is an array
    }
  }, [data]);

  // Debounced search handler
  const debouncedSearch = useMemo(
    () =>
      debounce((value: string) => {
        setSearchTerm(value);
        refetch(); // Refetch data when search term changes
      }, 500),
    [refetch],
  );

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    debouncedSearch(event.target.value);
  };

  return (
    <MuiDialog
      title={`Merge ${fullName || 'User'} with existing ${row?.tenantName} account`}
      open={open}
      onClose={onClose}
      className={className}
    >
      <div className="invite-merge-content">
        {/* Description */}
        <p>
          {`${fullName || 'User'}'s full name, email, and mobile number will overwrite the selected employee's details during the merge process. The access level and assigned location(s) will remain unchanged. Note: Employees who already have an email address won't be listed here.`}
        </p>
      </div>

      <div className="invite-merge-form">
        {/* Search Input */}
        <div className="form-group input-medium">
          <TextField
            placeholder="Search people"
            type="text"
            color="info"
            variant="outlined"
            onChange={handleSearchChange}
            value={searchTerm}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <img alt="search" src={searchStaff} />
                </InputAdornment>
              ),
            }}
          />
        </div>
      </div>

      {/* Loading and Error Handling */}
      {isLoading && (
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <CircularProgress />
        </div>
      )}
      {error && (
        <p className='invite-merge-error'>No eligible employees for merging.</p>
      )}

      {/* List of Merge Options */}
      {!isLoading && !error && (
        <Grid
          container
          spacing={2}
          sx={{
            maxHeight: '300px',
            overflowY: 'auto',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': {
              display: 'none',
            },
          }}
        >
          {inviteRequestData.map((row, index) => (
            <Grid
              container
              xs={12}
              key={index}
              sx={{
                width: '100%',
                backgroundColor: '#E6F7FD',
                padding: '20px',
                borderRadius: '12px',
                display: 'flex',
                flexDirection: 'row',
                gap: '8px',
                border: '1px solid #CAF1FF',
                justifyContent: 'space-between',
                alignItems: 'center',
                margin: '15px',
              }}
            >
              <div>
                <Typography
                  sx={{
                    fontSize: '18px',
                    fontWeight: '500',
                    color: '#222222',
                    fontFamily: 'DM Sans',
                  }}
                >
                  {fullName}
                </Typography>
                <Typography
                  sx={{
                    fontSize: '15px',
                    fontWeight: '400',
                    color: '#222222',
                    fontFamily: 'DM Sans',
                  }}
                >
                  {row?.permissionLevel}
                </Typography>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    fontSize: '16px',
                    fontWeight: '500',
                    color: '#222222',
                    fontFamily: 'DM Sans',
                  }}
                >
                  {row?.location?.[0]?.name || row?.area}
                </Typography>
              </div>
              <button
                className="btn btn-outline-primary btn-small"
                onClick={() => handleMerge(row)}
                disabled={isMerging}
              >
                {isMerging ? 'Merging...' : 'Merge'}
              </button>
            </Grid>
          ))}
        </Grid>
      )}
    </MuiDialog>
  );
};

export default InviteRequestDialog;
