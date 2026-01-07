import React from 'react';
import { Alert, AlertTitle, Typography } from '@mui/material';
import ExclamationCircleIcon from '../Icon/ExclamationCircleIcon';

type AlertType = 'success' | 'info' | 'warning' | 'error';

interface AlertMessageProps {
  type: AlertType;
  title: string;
  message: string;
}

const backgroundColors: Record<AlertType, string> = {
  success: '#a8eca5ff',
  info: '#e6f7fd',
  warning: '#fff3e0',
  error: '#ec988eff',
};

const borderColors: Record<AlertType, string> = {
  success: '#29df68ff',
  info: '#01ADEF',
  warning: '#FF9800',
  error: '#a75c53ff',
};

const AlertMessage: React.FC<AlertMessageProps> = ({
  type,
  title,
  message,
}) => {
  return (
    <Alert
      severity={type}
      sx={{
        backgroundColor: backgroundColors[type],
        border: `1px solid ${borderColors[type]}`,
        borderRadius: '8px',
      }}
      icon={<ExclamationCircleIcon color={borderColors[type]} />}
    >
      <AlertTitle
        sx={{
          fontFamily: 'DM Sans',
          fontSize: '14px',
          fontWeight: '600',
        }}
      >
        {title}
      </AlertTitle>
      <Typography
        sx={{
          fontFamily: 'DM Sans',
          fontSize: '14px',
          color: '#546E7A',
        }}
      >
        {message}
      </Typography>
    </Alert>
  );
};

export default AlertMessage;
