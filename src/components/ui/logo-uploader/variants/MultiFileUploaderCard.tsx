import React, { useEffect, useRef, useState } from 'react';
import { Tooltip } from '@mui/material';
import FileImagePlaceholder from '@/assets/feather_upload-cloud.svg';
import AttachmentIcon from '@/assets/AttachmentIcon.svg';
import TrashIcon from '@/assets/deleteIcon.svg';
import { toast } from 'react-toastify';

const ACCEPTED_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'application/pdf',
];

const MAX_WIDTH = 800;
const MAX_HEIGHT = 400;
const MAX_FILE_SIZE_MB = 10;

type Props = {
  savedFiles?: any[];
  maxFiles?: number;
  placeholder?: string;
  onChange: (files: File[]) => void;
  onRemove?: (index: number, removedFile: File) => void;
  isRemoveOnly?: boolean;
  image?: string;
  text?: string;
};

const MultiFileUploader: React.FC<Props> = ({
  savedFiles = [],
  maxFiles = 5,
  placeholder = 'Select files or drag and drop here',
  onChange,
  onRemove,
  isRemoveOnly = false,
  image,
  text,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<any[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>('');
  useEffect(() => {
    if (savedFiles.length > 0) {
      setFiles(savedFiles);
    }
  }, [savedFiles]);

  const validateFile = (file: File): Promise<string | null> => {
    return new Promise((resolve) => {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        return resolve('Invalid file type.');
      }

      if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        return resolve(`File size should not exceed ${MAX_FILE_SIZE_MB}MB.`);
      }

      if (file.type.startsWith('image/')) {
        const img = new Image();
        const reader = new FileReader();

        reader.onload = (e) => {
          if (e.target?.result) {
            img.src = e.target.result as string;
          }
        };

        img.onload = () => {
          resolve(null);
          // if (img.width > MAX_WIDTH || img.height > MAX_HEIGHT) {
          //   resolve(`Image must be ≤ ${MAX_WIDTH}x${MAX_HEIGHT}px.`);
          // } else {
          //   resolve(null);
          // }
        };

        reader.readAsDataURL(file);
      } else {
        resolve(null);
      }
    });
  };

  const resetInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const updateFiles = async (incoming: File[]) => {
    setErrorMessage('');
    const uniqueFiles = incoming.filter(
      (file) =>
        !files.some((f) => f.name === file.name && f.size === file.size),
    );

    if (files.length + uniqueFiles.length > maxFiles) {
      toast.error('You can upload a maximum of ' + maxFiles + ' files.');
      setErrorMessage(`You can upload a maximum of ${maxFiles} files.`);
      resetInput();
      return;
    }

    const validated: File[] = [];

    for (const file of uniqueFiles) {
      const error = await validateFile(file);
      if (error) {
        toast.error(error);
        setErrorMessage(error);
        resetInput();
        return;
      }
      validated.push(file);
    }

    const finalFiles = [...files, ...validated].slice(0, maxFiles);
    setFiles(finalFiles);
    onChange(finalFiles);
    resetInput();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    updateFiles(selected);
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files ?? []);
    updateFiles(dropped);
  };

  const handleRemove = (index: number,) => {
    const updated = [...files];
    const removedFile = updated[index];
    updated.splice(index, 1);
    setFiles(updated);
    if (!isRemoveOnly) {
      const onlyLocalFiles = updated.filter((f) => !(f as any).isRemote);
      onChange(onlyLocalFiles);
    }

    onRemove?.(index, removedFile);
  };

  const getFilePreview = (file: File | any): string => {
    if ((file as File).type && typeof file !== 'string') {
      return URL.createObjectURL(file);
    }

    return file.url || '';
  };
  console.log(files, 'filess');
  return (
    <>
      <label className="form-label">{placeholder}</label>

      <input
        id="file-upload-input"
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        multiple
        hidden
        onChange={handleFileChange}
      />

      <div
        onClick={() => fileInputRef.current?.click()}
        onDrop={handleFileDrop}
        onDragOver={(e) => e.preventDefault()}
        className="file-drag-drop"
      >
        <div className="file-drag-drop-img">
          <img src={image ? image : FileImagePlaceholder} alt="Preview" />
        </div>
        <div className="file-drag-drop-title">
          <span className="text-sm text-black">
            Select a file or drag and drop here
          </span>
          <br />
          <span className="mt-1">
            {text ? text : 'JPG, PNG or PDF, file size no more than 10MB'}
          </span>{' '}
          <br />
          <button className="md:!hidden btn btn-outline-primary mt-1 btn-small">
            Select File
          </button>
        </div>

        <div className="hidden md:block file-drag-drop-icon">
          <button className=" btn btn-outline-primary mt-1 btn-small">
            Select File
          </button>
        </div>
      </div>
      <div className="uploaded-files flex flex-wrap gap-2 mt-2">
        {files.map((file: any, index) => (
          <div
            key={index}
            className="flex items-center gap-1 animate-fade-in transition-all"
          >
            <div className="flex items-center gap-1 bg-[#E6F7FD] border border-[#01ADEF] text-[#222] rounded-full px-3 py-1">
              <img src={AttachmentIcon} alt="attach" className="w-4 h-4" />

              <Tooltip title={file.name}>
                <span className="text-sm truncate max-w-[120px]">
                  {file.name}
                </span>
              </Tooltip>

              <button
                type="button"
                onClick={() => handleRemove(index)}
                className="ml-1 text-red-500 hover:text-red-700 transition"
              >
                <img src={TrashIcon} alt="Remove" className="w-4 h-4" />
              </button>
            </div>{' '}
          </div>
        ))}
      </div>
    </>
  );
};

export default MultiFileUploader;
