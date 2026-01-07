import { Box, Typography } from '@mui/material';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';

interface AssignedEmployeesListProps {
  open: boolean;
  onClose: () => void;
  templateName: string;
  assignedEmployees: any;
}

const AssignedEmployeesList = ({
  open,
  onClose,
  templateName,
  assignedEmployees,
}: AssignedEmployeesListProps) => {
  return (
    <PrimaryOffCanvas
      title={templateName}
      subTitle="Assigned Employees"
      width={'448px'}
      side="right"
      isBackground={true}
      open={open}
      onClose={onClose}
      actions={[]}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {assignedEmployees.map((row: any) => (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              width: '100%',
              borderRadius: '12px',
              backgroundColor: '#ffffff',
              border: '1px solid #CAF1FF',
              padding: '17px 18px',
              height: '80px',
            }}
            key={row.id}
          >
            <Box>
              <Typography
                sx={{
                  fontFamily: 'DM Sans',
                  fontWeight: 500,
                  fontSize: '18px',
                  color: '#222222',
                }}
              >
                {row.sentToUser}
              </Typography>

              <Typography
                sx={{
                  fontFamily: 'DM Sans',
                  fontWeight: 400,
                  fontSize: '14px',
                  color: '#222222',
                }}
              >
                Signed: {row.currentStatusName === 'Signed' ? 'Yes' : 'No'}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </PrimaryOffCanvas>
  );
};

export default AssignedEmployeesList;
