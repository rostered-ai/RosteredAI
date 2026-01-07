import React, { useEffect, useRef, useState } from 'react';
import FileUploaderVariantDefault from './variants/FileUploaderVariantDefault';
import FileUploaderVariantCard from './variants/FileUploaderVariantCard';

type FileAttachmentUploaderVariant = 'default' | 'compact' | 'card' | string;

type FileAttachmentUploaderProps = {
  fileUrl?: string;
  onUpload: (file: File) => void;
  onRemove: () => void;
  placeholder?: string;
  variant?: FileAttachmentUploaderVariant;
  savedFile: File | null;
};

const ACCEPTED_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/svg+xml',
  'image/gif',
];

const FileAttachmentUploader: React.FC<FileAttachmentUploaderProps> = ({
  fileUrl,
  onUpload,
  onRemove,
  placeholder,
  variant = 'default',
  savedFile,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);

  const MAX_WIDTH = 800;
  const MAX_HEIGHT = 400;

  useEffect(() => {
    if (savedFile && savedFile.name) {
      setFileName(savedFile.name);
    }
  }, [savedFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const resetInput = () => {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setErrorMessage('Invalid file type. Please select a valid image.');
      resetInput();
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
        resetInput();
      } else {
        setErrorMessage('');
        setFileName(file.name);
        onUpload(file);
        resetInput(); 
      }
    };

    reader.readAsDataURL(file);
  };

  const renderVariant = () => {
    switch (variant) {
      case 'default':
        return (
          <FileUploaderVariantDefault
            fileUrl={fileUrl}
            fileName={fileName}
            placeholder={placeholder}
            errorMessage={errorMessage}
            onRemove={() => {
              onRemove();
              setFileName(null);
            }}
            onButtonClick={() => fileInputRef.current?.click()}
            fileInputRef={fileInputRef}
            onFileChange={handleFileChange}
          />
        );

      case 'card':
        return (
          <FileUploaderVariantCard
            fileUrl={fileUrl}
            fileName={fileName}
            placeholder={placeholder}
            errorMessage={errorMessage}
            onRemove={() => {
              onRemove();
              setFileName(null);
            }}
            onButtonClick={() => fileInputRef.current?.click()}
            fileInputRef={fileInputRef}
            onFileChange={handleFileChange}
          />
        );

      default:
        return <div>Unknown variant</div>;
    }
  };

  return renderVariant();
};

export default FileAttachmentUploader;
