import React from 'react';
import FileImage2 from '@/assets/upload-file-image1.svg';
import FileImage1 from '@/assets/upload-file-image1.svg';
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

const FileUploaderVariantCard: React.FC<Props> = ({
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

      <div
        onClick={onButtonClick}
        className="flex items-center justify-between border-2 border-dashed border-[#00000040] rounded-xl px-6 py-4 bg-transparent transition-all  cursor-pointer"
      >
        <div className="flex items-center">
          <div className="w-13 h-13 flex items-center justify-center rounded-md overflow-hidden">
            <img
              src={fileUrl ? FileImage1 : FileImage2}
              alt="Preview"
              className="object-cover w-11 h-11 transition-transform duration-300 ease-in-out "
            />
          </div>

          <div className="flex flex-col justify-center items-start flex-1 mx-4">
            <span className="text-[#222] font-dmSans font-medium text-sm">
              {fileName || 'Select a file or drag and drop here'}
            </span>
            <span className="text-[#707070] font-dmSans text-xs mt-1">
              JPG, PNG or PDF, file size no more than 10MB
            </span>
          </div>
        </div>

        <div>
          {fileUrl ? (
            <button
              className="btn btn-outline-danger btn-sm font-dmSans transition-all btn-small"
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
            >
              Remove
            </button>
          ) : (
            <button
              className="btn btn-outline-primary font-dmSans  transition-all btn-small"
              onClick={onButtonClick}
            >
              Select File
            </button>
          )}
        </div>
      </div>

      {errorMessage && <FormHelperText error>{errorMessage}</FormHelperText>}
    </div>
  );
};

export default FileUploaderVariantCard;
