import React, { useEffect, useState } from 'react';
import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import { postData } from '@/services/apiservices';
import { Box, CircularProgress } from '@mui/material';
import { toast } from 'react-toastify';
import classes from '../../../tenant-components/TenantRegistrationMain.module.css';
import { UpdateContractCommunicationStatus } from '../api/update-contract-communication-status';
import { getUserAI } from '@/lib/auth';

const ViewAproveSidePanel = ({
  isView = false,
  open,
  close,
  save,
  selectedRows = {},
}: {
  isView?: boolean;
  open: boolean;
  close: () => void;
  save: () => void;
  selectedRows: any;
}) => {
  const user = getUserAI();
  const [isLoading, setIsLoading] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [pdfUrl, setPdfUrl] = useState('');
  const title = isView ? 'View' : 'View & Approve';

  useEffect(() => {
    const fetchAreas = async () => {
      setIsLoading(true);
      try {
        const response: any = await postData(
          'staff',
          '/api/Contract/get-docuseal-submission',
          {
            contractID: selectedRows?.contractID,
            userID: selectedRows?.sentToID,
          },
        );
        setPdfUrl(response?.documents[0]?.url);
      } catch (err) {
        console.error('Error fetching contract slug:', err);
        toast.error('Error fetching signed document.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAreas();
  }, [selectedRows]);

  const handleApprove = async () => {
    setIsActionLoading(true);
    try {
      const res: any = await UpdateContractCommunicationStatus(
        selectedRows?.id,
        user?.id,
        'c900ed8f-4bce-4dda-9db0-bf8b37c9bb55',
        false,
        'Approved signed documents.',
      );

      if (res?.success) {
        save();
        toast.success(res?.message);
      } else {
        toast.error(res?.message);
      }
      setIsActionLoading(false);
    } catch (err) {
      toast.error('Status not update.');
      console.error('Error fetching token:', err);
    } finally {
      setIsActionLoading(false);
    }
  };

  return (
    <PrimaryOffCanvas
      title={title}
      open={open}
      onClose={close}
      width="xl"
      actions={
        isView
          ? []
          : [
              {
                label: 'Approve',
                onClick: () => {
                  handleApprove();
                },
                variant: 'green',
                type: 'button',
                disabled: isLoading || isActionLoading,
              },
            ]
      }
    >
      {isLoading ? (
        <CircularProgress className={classes.circularProgress} />
      ) : (
        <Box sx={{ width: '100%', height: '80vh' }}>
          <iframe
            src={pdfUrl}
            width="100%"
            height="100%"
            style={{ border: 'none' }}
            title={'Contract Document'}
          />
        </Box>
      )}
    </PrimaryOffCanvas>
  );
};

export default ViewAproveSidePanel;
