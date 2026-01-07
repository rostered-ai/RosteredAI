import { Box, Grid, Paper, Typography } from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PaidIcon from '@mui/icons-material/Paid';
import CoffeeIcon from '@mui/icons-material/Coffee';

export const stats = [
  {
    label: 'Total Timesheet',
    value: '8',
    footer: 'This Week',
    icon: AccessTimeIcon,
    color: '#E6F7FD',
    iconColor: '#01ADEF',
  },
  {
    label: 'Exceptions',
    value: '2',
    footer: 'Need attention',
    icon: WarningAmberIcon,
    color: '#FFF4E5',
    iconColor: '#f5d713',
  },
  {
    label: 'Pending Review',
    value: '2',
    footer: 'Need attention',
    icon: WarningAmberIcon,
    color: '#FFF4E5',
    iconColor: '#fea150',
  },
  {
    label: 'Approved',
    value: '2',
    footer: '+8% from last week',
    icon: CheckCircleIcon,
    color: '#E8F5E9',
    footerColor: '#23c884',
    iconColor: '#23c884',
  },
  {
    label: 'Total Hours',
    value: '306.5h',
    footer: 'Net working hours',
    icon: AccessTimeIcon,
    color: '#E3F2FD',
    iconColor: '#2a3028',
  },
  {
    label: 'Break Hours',
    value: '19.8h',
    footer: 'Total break time',
    icon: CoffeeIcon,
    color: '#E1F5FE',
    iconColor: '#01ADEF',
  },
  {
    label: 'Total Costs',
    value: '$3000.00',
    footer: '-8% from last week',
    icon: PaidIcon,
    color: '#E8F5E9',
    footerColor: '#ff204e',
    iconColor: '#2a3028',
  },
];

const TimesheetStats = () => {
  return (
    <Grid container spacing={2}>
      {stats.map((item) => {
        const Icon = item.icon;

        return (
          <Grid item xs={12} sm={6} md={4} lg={12 / 7} key={item.label}>
            <Paper
              sx={{
                p: 2,
                height: '100%',
                borderRadius: 2,
                border: '1px solid #EAEAEA',
                boxShadow: 'none',
              }}
            >
              {/* Header */}
              <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
                mb={1}
              >
                <Typography
                  variant="body2"
                  color="text.secondary"
                  fontWeight={500}
                >
                  {item.label}
                </Typography>

                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    backgroundColor: item.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: item.iconColor,
                  }}
                >
                  <Icon sx={{ fontSize: 16 }} />
                </Box>
              </Box>

              {/* Value */}
              <Typography variant="h5" fontWeight={700}>
                {item.value}
              </Typography>

              {/* Footer */}
              <Typography
                variant="caption"
                sx={{
                  mt: 0.5,
                  display: 'block',
                  color: item.footerColor || 'text.secondary',
                }}
              >
                {item.footer}
              </Typography>
            </Paper>
          </Grid>
        );
      })}
    </Grid>
  );
};

export default TimesheetStats;
