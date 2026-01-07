import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { styled } from '@mui/material/styles';
import * as React from 'react';


interface Action {
  label: string;
  variant?: 'primary' | 'dark' | 'danger' | 'default' | 'contained'; // Custom variant
  onClick: () => void;
  disabled?: boolean;
}

interface CommonModalProps {
  title: string;
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  actions?: Action[];
  className?: string;
}

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
}));

const getButtonClass = (variant?: string) => {
  switch (variant) {
    case 'primary':
      return 'btn btn-primary btn-medium';
    case 'dark':
      return 'btn btn-dark btn-medium';
    case 'danger':
      return 'btn btn-danger btn-medium';
    default:
      return 'btn btn-light-dark btn-medium';
  }
};
const MuiDialog: React.FC<CommonModalProps> = ({
  title,
  open,
  onClose,
  children,
  actions = [],
  className
}) => {
  return (
    <BootstrapDialog
      onClose={onClose}
      aria-labelledby="customized-dialog-title"
      open={open}
      sx={{ overflow: 'visible' }}
      PaperProps={{
        sx: { overflow: 'visible' }, 
      }}
      className={className}
    >
      <div className='dialog-header'>
        <DialogTitle id="customized-dialog-title">{title}</DialogTitle>
        <button onClick={onClose} className="dialog-close-btn"></button>
      </div>

      <DialogContent dividers className='dialog-content'>{children}</DialogContent>
      <DialogActions className='dialog-footer'>
        {actions.map((action, index) => (
          <button
            key={index}
            style={{ opacity: action.disabled ? 0.5 : 1 }}
            className={getButtonClass(action.variant)}
            onClick={action.onClick}
            disabled={action.disabled}
          >
            {action.label}
          </button>
        ))}
      </DialogActions>
    </BootstrapDialog>
  );
};

export { MuiDialog };
