import React from 'react';
import AddAttachments from '@/assets/AddAttachments.svg';
import TrashIcon from '@/assets/deleteIcon.svg';
import { FormHelperText } from '@mui/material';

type Props = {
  fileUrl?: string;
  fileName?: string | null;
  placeholder?: string;
  errorMessage: string;
  onRemove: () => void;
  onButtonClick: () => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

const ACCEPTED_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/svg+xml',
  'image/gif',
];

const FileUploaderVariantDefault: React.FC<Props> = ({
  fileUrl,
  fileName,
  placeholder,
  errorMessage,
  onRemove,
  onButtonClick,
  fileInputRef,
  onFileChange,
}) => {
  return (
    <div className="space-y-2">
      <label className="font-medium text-base text-[#222] font-dmSans">
        {placeholder}
      </label>

      <input
        key={fileUrl || ''}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        ref={fileInputRef}
        onChange={onFileChange}
        style={{ display: 'none' }}
      />

      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-4 bg-[#F4FCFF]">
        <button
          onClick={onButtonClick}
          className="border border-[#D6E9F3] rounded-lg p-3"
        >
          <img src={AddAttachments} alt="Upload" className="w-5 h-5" />
        </button>

        <span className="text-sm text-[#222] font-dmSans">
          {fileName || 'No file selected'}
        </span>

        {fileUrl && (
          <button
            onClick={() => {
              onRemove();
            }}
          >
            <img src={TrashIcon} alt="Remove" className="w-4 h-4" />
          </button>
        )}
      </div>

      <p className="text-[#707070] text-sm font-normal font-dmSans">
        Max 5MB. Only SVG, PNG, JPG, or GIF files are allowed.
      </p>

      {errorMessage && <FormHelperText error>{errorMessage}</FormHelperText>}
    </div>
  );
};

export default FileUploaderVariantDefault;
