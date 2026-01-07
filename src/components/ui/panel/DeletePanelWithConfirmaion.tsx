import { useState } from 'react';
import { TextField } from '@mui/material';
import WithdrawDialog from '@/features/auth/components/contract/onboardingProcess/dialogs/withdraw-dialog';
import DeleteUserIcon from '@/assets/DeleteUserIcon.svg';
import { DeletePanelWithConfirmaionProps } from './type';

const DeletePanelWithConfirmaion: React.FC<DeletePanelWithConfirmaionProps> = ({
  open,
  onClose,
  handleDelete,
  content,
  btnLabel,
  title,
  isDisabled = false,
}) => {
  const [deleteText, setDeleteText] = useState('');
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDeleteText(event.target.value);
  };
  const isDeleteConfirmed = deleteText.trim() === 'DELETE';

  return (
    <WithdrawDialog
      title={title}
      open={open}
      onClose={onClose}
      body={
        <div>
          {content}
          <div className="flex  flex-col pt-7">
            <label
              htmlFor="deleteConfirm"
              className="mb-1 text-start font-dm text-sm font-medium text-dark"
            >
              <span>Type 'DELETE' to confirm</span>{' '}
              <span className="text-red-500">*</span>
            </label>
            <TextField
              id="deleteConfirm"
              fullWidth
              type="text"
              color="info"
              autoComplete="off"
              placeholder="Enter Delete"
              size="small"
              name="deleteText"
              value={deleteText}
              onChange={handleInputChange}
              sx={{
                borderRadius: '8px',
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                  fontSize: '14px',
                  padding: '10px',
                  background: '#fff',
                },
                '& .MuiInputLabel-root': {
                  fontSize: '14px',
                },
              }}
            />
          </div>
        </div>
      }
      image={DeleteUserIcon}
      actions={[
        {
          label: 'No, Cancel',
          onClick: onClose,
          variant: 'default',
          disabled: isDisabled,
        },
        {
          label: btnLabel,
          onClick: handleDelete,
          variant: 'danger',
          disabled: !isDeleteConfirmed || isDisabled,
        },
      ]}
    />
  );
};

export default DeletePanelWithConfirmaion;
