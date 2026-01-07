import { Button, FormHelperText } from '@mui/material';
import React, { useRef, useState } from 'react';

import AddAttachments from '@/assets/AddAttachments.svg';

type LogoUploaderProps = {
  logoUrl?: string | null;
  onUpload: (file: File) => void;
  onRemove: () => void;
  placeholder?: string;
};

const ACCEPTED_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/svg+xml',
  'image/gif',
];

export const LogoUploader: React.FC<LogoUploaderProps> = ({
  logoUrl,
  onUpload,
  onRemove,
  placeholder = 'Business Logo',
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const MAX_WIDTH = 800;
  const MAX_HEIGHT = 400;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setErrorMessage('Invalid file type. Please select a valid image.');

      e.target.value = ''; // Reset the input to close file picker
      return;
    }

    const img = new Image();
    const reader = new FileReader();

    reader.onload = (event) => {
      if (event.target?.result) {
        img.src = event.target.result as string;
      }
    };

    img.onload = () => {
      if (img.width > MAX_WIDTH || img.height > MAX_HEIGHT) {
        setErrorMessage(
          `Image size should not exceed ${MAX_WIDTH}x${MAX_HEIGHT}px.`,
        );

        e.target.value = ''; // Reset input so user can reselect
      } else {
        setErrorMessage('');
        onUpload(file);
      }
    };

    reader.readAsDataURL(file);
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && ACCEPTED_TYPES.includes(file.type)) {
      onUpload(file);
    }
  };

  return (
    <>
      <div className="inner-form-section">
        <h5>Upload Logo</h5>
        <div
          className="form-group"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
            key={logoUrl || ''}
            type="file"
            accept={ACCEPTED_TYPES.join(',')}
            ref={fileInputRef}
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />

          <label className="form-label">
            Upload your business logo (SVG, PNG, JPG, or GIF format)
          </label>

          <div
            className="file-upload-container"
          //   style={{ border: isDragOver ? '2px dashed #01adef' : 'none' }}
          >
            <div
              style={{ display: 'flex', alignItems: 'center', height: '100%' }}
            >
              {logoUrl ? (
                <img
                  className="file-upload-img"
                  src={logoUrl}
                  alt="Uploaded logo"
                />
              ) : (
                <Button
                  sx={{
                    fontFamily: 'DM Sans, sans-serif',
                    background: '#F3F3F3',
                    color: '#222',
                    height: '80px',
                    fontWeight: 600,
                    borderRadius: '10px',
                  }}
                  onClick={handleButtonClick}
                >
                  <span
                    style={{
                      opacity: 0.5,
                      textAlign: 'center',
                      color: '#222222',
                      fontSize: 20,
                      fontWeight: '400',
                      fontFamily: 'DM Sans',
                      textTransform: 'capitalize',
                    }}
                  >
                    {placeholder}
                  </span>
                </Button>
              )}
              <span className="file-upload-name flex flex-wrap items-center gap-2 pl-3 text-[16px] font-[400] text-[#707070] font-['DM_Sans']">
                <span className="text-[#707070]">
                  SVG, PNG, JPG or GIF (Max 800x400px)
                </span>

                {logoUrl && (
                  <>
                    <span className="hidden sm:inline text-[#707070]">|</span>
                    <button
                      type="button"
                      onClick={handleButtonClick}
                      className="cursor-pointer text-[#01ADEF] hover:underline focus:outline-none"
                    >
                      Re-Upload Logo
                    </button>

                    <span className="hidden sm:inline text-[#707070]">|</span>
                    <button
                      type="button"
                      onClick={onRemove}
                      className="cursor-pointer text-[#FF204E] hover:underline focus:outline-none"
                    >
                      Remove Logo
                    </button>

                    <button
                      type="button"
                      onClick={handleButtonClick}
                      className="flex items-center justify-center cursor-pointer bg-transparent border-none p-0"
                    >
                      <img
                        src={AddAttachments}
                        alt="Attachment Icon"
                        className="w-[18px] h-[18px] ml-1"
                      />
                    </button>
                  </>
                )}
              </span>

              {/* <span className="file-upload-name !pl-3 flex">
                <span
                  style={{
                    color: '#707070',
                    fontWeight: 400,
                    fontFamily: 'DM Sans',
                    fontSize: '16px',
                  }}
                >
                  SVG, PNG, JPG or GIF (Max 800x400px)
                </span>{' '}
                {logoUrl && (
                  <>
                    |{' '}
                    <span
                      tabIndex={0}
                      onClick={handleButtonClick}
                      onKeyDown={handleButtonClick}
                      role="button"
                      style={{
                        cursor: 'pointer',
                        color: '#01ADEF',
                        fontWeight: 400,
                        fontFamily: 'DM Sans',
                        fontSize: '16px',
                      }}
                    >
                      Re-Upload Logo
                    </span>{' '}
                    |{' '}
                    <span
                      tabIndex={0}
                      onClick={onRemove}
                      onKeyDown={onRemove}
                      role="button"
                      style={{
                        cursor: 'pointer',
                        color: '#FF204E',
                        fontWeight: 400,
                        fontFamily: 'DM Sans',
                        fontSize: '16px',
                      }}
                    >
                      Remove Logo
                    </span>
                    <span
                      onClick={handleButtonClick}
                      style={{
                        // marginLeft: '6px',
                        paddingLeft: '6px',
                        // paddingRight: '6px',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1,
                        height: '100%',
                      }}
                    >
                      <img
                        src={AddAttachments}
                        alt="Attachment Icon"
                        style={{
                          width: '18px',
                          height: '18px',
                          display: 'block',
                          margin: 'auto',
                        }}
                      />
                    </span>
                  </>
                )}
              </span> */}
              {!logoUrl && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    cursor: 'pointer',
                    gap: '8px',
                    padding: '8px 0',
                  }}
                >
                  <button
                    onClick={handleButtonClick}
                    style={{
                      padding: '6px',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      zIndex: 1,
                    }}
                  >
                    <img
                      src={AddAttachments}
                      alt="Attachment Icon"
                      style={{
                        width: '18px',
                        height: '18px',
                      }}
                    />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {errorMessage && (
        <FormHelperText error={errorMessage.length !== 0}>
          {errorMessage}
        </FormHelperText>
      )}
    </>
  );
};
