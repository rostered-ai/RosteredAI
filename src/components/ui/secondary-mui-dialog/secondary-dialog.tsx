import { Dialog } from '@mui/material';
import { styled } from '@mui/material/styles';
import * as React from 'react';
import PrimaryOffCanvas from '../off-canvas/primary-off-canvas';

interface Action {
  label: string;
  variant?: 'primary' | 'dark' | 'danger' | 'default' | 'contained' | 'green';
  onClick: () => void;
  disabled?: boolean;
}

interface CommonModalProps {
  open: boolean;
  onClose: () => void;
  body: React.ReactNode;
  icon: string;
  actions?: Action[];
  title?: string;
}
const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(4),
    textAlign: 'center',
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(3),
    justifyContent: 'center',
    flexWrap: 'nowrap',
    [theme.breakpoints.down('sm')]: {
      flexWrap: 'wrap',
    },
  },
  '& .MuiPaper-root': {
    borderRadius: '25px',
    width: '100%',
    maxWidth: '650px', // Desktop default
    margin: theme.spacing(2),

    // Tablet
    [theme.breakpoints.down('md')]: {
      maxWidth: '500px',
    },

    // Mobile
    [theme.breakpoints.down('sm')]: {
      maxWidth: '90%',
      minWidth: 'auto',
      borderRadius: '16px',
    },
  },
}));
const SecondaryDialog: React.FC<CommonModalProps> = ({
  open,
  onClose,
  body,
  icon,
  actions = [],
  title = '',
}) => {
  return (
    <PrimaryOffCanvas
      title={title}
      open={open}
      onClose={onClose}
      width="md"
      actions={actions}
    >
      <div className="flex flex-col items-center space-y-4 text-center">
        <img src={icon} alt="Delete Icon" className="size-24 sm:size-28" />
        {body}
      </div>
    </PrimaryOffCanvas>
    // <BootstrapDialog
    //   onClose={onClose}
    //   aria-labelledby="customized-dialog-title"
    //   open={open}
    // >
    //   <DialogContent>
    //     <div className="flex flex-col items-center space-y-4">
    //       <img src={icon} alt="Delete Icon" className="size-24 sm:size-28" />
    //       {body}
    //     </div>
    //   </DialogContent>
    //   <hr />
    //   <DialogActions className="flex items-center">
    //     {actions.map((action, index) => (
    //       <button
    //         key={index}
    //         className={getButtonClass(action.variant)}
    //         onClick={action.onClick}
    //         disabled={action.disabled}
    //       >
    //         {action.label}
    //       </button>
    //     ))}
    //   </DialogActions>
    // </BootstrapDialog>
  );
};

export { SecondaryDialog };
