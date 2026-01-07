import React from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { FormHelperText } from '@mui/material';
import AreaSelector from '@/components/ui/StateSelectWithSearch/AreaSelector';
import MultiFileUploaderCard from '@/components/ui/logo-uploader/variants/MultiFileUploaderCard';
import ControllerTextField from '../../../location-area/updatedAddLocation/ControllerTextField';
import { DocumentCreateProps } from './types';
import { DocumentFormPanelValues } from './validation';
import { FileNameWithIcon } from '@/components/ui/logo-uploader/FileNameWithIcon';

const DocumentCreate = ({
  handleFile,
  areas,
  loading,
  setHierarchicalAreas,
  editData,
  editFlow,
  fileName = null,
}: DocumentCreateProps) => {
  const {
    control,
    formState: { errors },
  } = useFormContext<DocumentFormPanelValues>();
  return (
    <div className="form-container">
      <div className="inner-form-section">
        {fileName === null ? (
          <div className="form-group">
            <Controller
              name="File"
              control={control}
              defaultValue={null} // make sure RHF tracks it
              render={({ field }) => (
                <MultiFileUploaderCard
                  savedFiles={field.value ? [field.value] : []}
                  maxFiles={1}
                  onChange={(files) => {
                    handleFile(files);
                    const file = files?.[0] || null;
                    field.onChange(file); // update RHF state
                  }}
                  onRemove={() => {
                    field.onChange(null); // update RHF state
                  }}
                  isRemoveOnly={true}
                  placeholder="Upload File"
                  text="JPG, PNG or PDF, file size no more than 10MB"
                />
              )}
            />
            {errors.File && (
              <FormHelperText error>
                {errors.File.message as string}
              </FormHelperText>
            )}
          </div>
        ) : (
          <div className="form-group">
            <label
              htmlFor="#address-1"
              className="form-label"
              style={{ color: '#222222', marginBottom: '0' }}
            >
              Uploaded File <span style={{ color: 'red' }}>*</span>
            </label>
            <FileNameWithIcon fileName={fileName} />
          </div>
        )}

        <div className="form-group">
          <label
            htmlFor="#address-1"
            className="form-label"
            style={{ color: '#222222' }}
          >
            Document Name <span style={{ color: 'red' }}>*</span>
          </label>
          <ControllerTextField
            name="documentName"
            id="text-business-name"
            type="text"
            color="info"
            size="small"
            control={control}
            errors={errors}
            placeholder="My new document"
            maxLength={100}
            onKeyDown={(e) => {
              if (['<', '>'].includes(e.key)) {
                e.preventDefault();
              }
            }}
          />
        </div>
        <div className="form-group" style={{ marginBottom: '10px' }}>
          <label
            htmlFor="#address-1"
            className="form-label"
            style={{ color: '#222222' }}
          >
            Scope this document to areas/locations (optional){' '}
          </label>
          <Controller
            name="areas"
            control={control}
            render={({ field }) => (
              <AreaSelector
                allArea={areas}
                onChange={(value) => field.onChange(value)} // saves area IDs in form
                getHierarchicalChangeID={(hierarchical) => {
                  setHierarchicalAreas?.(hierarchical);
                }}
                value={field.value || []}
                placeholder="Select Area/Locations"
                placeholderSearch="Search Area/Locations"
              />
            )}
          />
        </div>
        <div className="form-group">
          <label
            htmlFor="#address-1"
            className="form-label"
            style={{ color: '#7a7e80', fontSize: '14px' }}
          >
            if none are selected, this document will be available to all areas
          </label>
        </div>
      </div>
    </div>
  );
};

export default DocumentCreate;
