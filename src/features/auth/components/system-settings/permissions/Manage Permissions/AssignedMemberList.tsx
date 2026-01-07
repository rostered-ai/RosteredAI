import { Box, CircularProgress, IconButton, Typography } from '@mui/material';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import EmailIconwithcolor from '../../../../../../assets/EmailIconwithcolor.svg';
import { AssignedMemberListProps } from './type';
import { useEffect, useState } from 'react';
import { useAppDispatch } from '@/app/hooks';
import { assignedUserRoles } from '../redux/permission.actions';
import classes from '../../../tenant-components/TenantRegistrationMain.module.css';

const AssignedMemberList = ({
  roleId,
  open,
  onClose,
  userData,
  loading,
}: AssignedMemberListProps) => {
  const dispatch = useAppDispatch();

  const [pageData, setPageData] = useState({ page: 1, pageSize: 10 });

  useEffect(() => {
    const data = {
      roleId: roleId || '',
      page: pageData.page,
      pageSize: pageData.pageSize,
    };
    dispatch(assignedUserRoles(data));
  }, [pageData.page, pageData.pageSize]);

  return (
    <PrimaryOffCanvas
      title="Assigned Member List"
      subTitle={`${userData?.length || 0} Staff Assigned Manager Role`}
      width={'717px'}
      side="right"
      isBackground={false}
      open={open}
      onClose={onClose}
      actions={[]}
    >
      {loading ? (
        <CircularProgress className={classes.circularProgress} />
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {userData?.length > 0 &&
            userData?.map((m: any) => (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',

                  width: '100%',
                  borderRadius: '12px',
                  backgroundColor: '#E6F7FD', // Light blue
                  borderTop: '1px solid #CAF1FF', // Only top border
                  padding: '17px 18px',

                  height: '85px',
                }}
                key={m?.fullName}
              >
                {/* LEFT SIDE */}
                <Box>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      fontSize: '18px',
                      color: '#000',
                    }}
                  >
                    {m.fullName}
                  </Typography>

                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      mt: '4px',
                    }}
                  >
                    <Typography sx={{ fontSize: '14px', color: '#555' }}>
                      {m?.roleType}
                    </Typography>

                    <Box
                      sx={{
                        width: '6px',
                        height: '6px',
                        backgroundColor: '#0284C7',
                        borderRadius: '50%',
                      }}
                    />

                    <Typography sx={{ fontSize: '14px', color: '#444' }}>
                      {m?.mobileNumber}
                    </Typography>
                  </Box>
                </Box>

                {/* RIGHT SIDE ICON */}
                <IconButton
                  sx={{
                    border: '1px solid #0284C7',
                    borderRadius: '12px',
                    width: '40px',
                    height: '40px',
                    color: '#0284C7',
                    background: 'transparent',
                  }}
                >
                  <img src={EmailIconwithcolor} alt="Email" />
                </IconButton>
              </Box>
            ))}
        </Box>
      )}
    </PrimaryOffCanvas>
  );
};

export default AssignedMemberList;
