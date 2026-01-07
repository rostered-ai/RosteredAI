import React, { useRef, useState } from 'react';
import { Button, FormHelperText } from '@mui/material';
import AddAttachments from '@/assets/icons/add-attachment.svg'; // Update path

const ACCEPTED_TYPES = [
  'image/svg+xml',
  'image/png',
  'image/jpeg',
  'image/gif',
];

type LogoUploadProps = {
  placeholder?: string;
  logoUrl?: string;
  onFileChange: (file: File) => void;
  onRemove: () => void;
  errorMessage?: string;
};

const LogoUpload: React.FC<LogoUploadProps> = ({
  placeholder = 'Upload Logo',
  logoUrl,
  onFileChange,
  onRemove,
  errorMessage,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleButtonClick = () => fileInputRef.current?.click();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileChange(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => setIsDragOver(false);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && ACCEPTED_TYPES.includes(file.type)) {
      onFileChange(file);
    }
  };

  return (
    <>
      <div className="inner-form-section">
        <h5>{placeholder}</h5>

        <div
          className="form-group"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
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
            style={{
              border: isDragOver ? '2px dashed #01ADEF' : '2px dashed #F3F3F3',
              padding: '20px',
              borderRadius: '10px',
            }}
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
                    width: '100%',
                  }}
                  onClick={handleButtonClick}
                >
                  <span
                    style={{
                      opacity: 0.5,
                      color: '#222',
                      fontSize: 20,
                      fontWeight: 400,
                      textTransform: 'capitalize',
                    }}
                  >
                    {placeholder}
                  </span>
                </Button>
              )}

              <span className="file-upload-name" style={{ marginLeft: 10 }}>
                <span
                  style={{
                    color: '#707070',
                    fontWeight: 400,
                    fontFamily: 'DM Sans',
                    fontSize: '16px',
                  }}
                >
                  SVG, PNG, JPG or GIF (Max 800x400px)
                </span>
                {logoUrl && (
                  <>
                    {' | '}
                    <span
                      tabIndex={0}
                      role="button"
                      onClick={handleButtonClick}
                      onKeyDown={handleButtonClick}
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
                      role="button"
                      onClick={onRemove}
                      onKeyDown={onRemove}
                      style={{
                        cursor: 'pointer',
                        color: '#FF204E',
                        fontWeight: 400,
                        fontFamily: 'DM Sans',
                        fontSize: '16px',
                      }}
                    >
                      Remove Photo
                    </span>
                  </>
                )}
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              cursor: 'pointer',
            }}
          >
            <button
              onClick={handleButtonClick}
              style={{ marginRight: '19px', marginTop: '-120px', zIndex: 1 }}
            >
              <img
                src={AddAttachments}
                alt="Attachment Icon"
                style={{ width: '18px', height: '18px' }}
              />
            </button>
          </div>
        </div>
      </div>

      {errorMessage && (
        <FormHelperText error={!!errorMessage}>{errorMessage}</FormHelperText>
      )}
    </>
  );
};

export default LogoUpload;
