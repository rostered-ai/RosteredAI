/* eslint-disable check-file/filename-naming-convention */
import CloseIcon from '@mui/icons-material/Close';
import {
  Dialog,
  DialogContent,
  IconButton,
  Typography,
  Box,
} from '@mui/material';
import React, { useEffect } from 'react';

interface AlertDialogProps {
  open: boolean;
  onClose: () => void;
}

const AlertDialog: React.FC<AlertDialogProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (open) {
      setTimeout(() => {
        onClose();
      }, 4000);
    }
  });

  return (
    <Dialog
      className='alert-dialog'
      open={open}
      onClose={onClose}
      hideBackdrop
    >
      <DialogContent
        sx={{
          px: 3,
          py: 2,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <IconButton
          className='alert-dialog-close'
          aria-label="close"
          onClick={onClose}
        >
          <CloseIcon />
        </IconButton>

        <Box>
          <Typography
            component="div"
            sx={{
              fontFamily: "DM Sans",
              fontSize: "var(--font-18)",
              fontWeight: "500",
              color: "var(--dark)"
            }}
          >
            Please select at least one item to proceed.
          </Typography>
          <Typography
            component="div"
            sx={{
              fontFamily: "DM Sans",
              fontSize: "var(--font-14)",
              fontWeight: "400",
              color: "var(--dark)",
              marginTop: "5px",
            }}
          >
            You must select an item before performing bulk actions.
          </Typography>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default AlertDialog;
