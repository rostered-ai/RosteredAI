import { Controller } from 'react-hook-form';
import { FormHelperText, TextareaAutosize, TextField } from '@mui/material';
import { DesktopDatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';

import PrimaryOffCanvas from '@/components/ui/off-canvas/primary-off-canvas';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import MultiFileUploaderCard from '@/components/ui/logo-uploader/variants/MultiFileUploaderCard';
import { Spinner } from '@/components/ui/spinner';

import { NewQualificationProps } from '../types/qualification.type';
import { useQualificationForm } from '../hooks/useQualificationForm';

import { AdditionalFieldRenderer } from './AdditionalFieldRender';
import { CalendarIcon } from './CalendarIcon';

const DATE_PICKER_POPPER_MODIFIERS = [
  {
    name: 'sameWidth',
    enabled: true,
    phase: 'beforeWrite' as const,
    requires: ['computeStyles'],
    fn: ({ state }: any) => {
      state.styles.popper.width = `${state.rects.reference.width}px`;
    },
  },
];

export const AddStaffQualification: React.FC<NewQualificationProps> = ({
  open,
  onClose,
}) => {
  const {
    form,
    isLoading,
    listLoading,
    qualificationDetails,
    qualificationOptions,
    handleFileUpload,
    handleRemoveFile,
    onSubmit,
    resetForm,
    isSubmitting,
  } = useQualificationForm(onClose);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = form as any;

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <PrimaryOffCanvas
      open={open}
      onClose={handleClose}
      title="Add qualification"
      width="lg2"
      side="right"
      actions={[
        { label: 'Cancel', onClick: handleClose, variant: 'dark' as const },
        {
          label: 'Add',
          onClick: handleSubmit(onSubmit),
          disabled: isSubmitting,
          variant: 'primary' as const,
        },
      ]}
    >
      <div className="inner-form-section">
        {/* Qualification Select */}
        <div className="form-group">
          <label htmlFor="qualification" className="form-label">
            Select Qualification <span style={{ color: 'red' }}>*</span>
          </label>
          <Controller
            name="qualification"
            control={control}
            render={({ field }) => (
              <SearchableSelect
                name={field.name}
                options={qualificationOptions}
                value={field.value}
                isLoading={listLoading}
                onChange={(e) => field.onChange(e.target.value)}
                error={!!errors.qualification}
                placeholder="Select Qualification"
                className="select-button bg-white"
                searchConfig={{ placeholder: 'Search qualification' }}
              />
            )}
          />
          {errors.qualification && (
            <FormHelperText error>
              {String(
                errors.qualification?.message || 'Qualification is required',
              )}
            </FormHelperText>
          )}
        </div>

        {isLoading ? (
          <Spinner />
        ) : (
          <>
            {/* Registration Number */}
            {qualificationDetails?.registrationNumberLabel && (
              <div className="form-group">
                <label htmlFor="registeredNumber" className="form-label">
                  {qualificationDetails.registrationNumberLabel}
                </label>
                <TextField
                  fullWidth
                  type="text"
                  color="info"
                  size="small"
                  placeholder={qualificationDetails.registrationNumberLabel}
                  {...register('registeredNumber')}
                  error={!!errors.registeredNumber}
                />
                {errors.registeredNumber && (
                  <FormHelperText error>
                    {errors.registeredNumber?.message ?? ''}
                  </FormHelperText>
                )}
              </div>
            )}

            {/* Additional Fields */}
            {qualificationDetails?.additionalFields?.map((field) => (
              <AdditionalFieldRenderer
                key={field.tblQualificationAdditionalFieldId}
                field={field}
                control={control}
                errors={errors}
              />
            ))}

            {/* Issue Date */}
            {qualificationDetails?.issueDateLabel && (
              <div className="form-group">
                <label htmlFor="issueDate" className="form-label">
                  {qualificationDetails.issueDateLabel}
                  {qualificationDetails.issueDateRequired === 1 && (
                    <span style={{ color: 'red' }}> *</span>
                  )}
                </label>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <Controller
                    name="issueDate"
                    control={control}
                    render={({ field }) => (
                      <DesktopDatePicker
                        format="DD/MM/YYYY"
                        disableFuture
                        value={field.value ? dayjs(field.value) : null}
                        onChange={(date) =>
                          field.onChange(date ? date.toISOString() : null)
                        }
                        slots={{ openPickerIcon: CalendarIcon }}
                        slotProps={{
                          textField: {
                            error: !!errors.issueDate,
                            inputProps: {
                              placeholder: qualificationDetails.issueDateLabel,
                            },
                          },
                          popper: { modifiers: DATE_PICKER_POPPER_MODIFIERS },
                        }}
                        reduceAnimations
                        closeOnSelect={false}
                      />
                    )}
                  />
                </LocalizationProvider>
                {errors.issueDate && (
                  <FormHelperText error>
                    {errors.issueDate?.message ?? ''}
                  </FormHelperText>
                )}
              </div>
            )}

            {/* Expiry Date */}
            {qualificationDetails?.expiryDateLabel && (
              <div className="form-group">
                <label className="form-label">
                  {qualificationDetails.expiryDateLabel}
                  {qualificationDetails.expiryDateRequired === 1 && (
                    <span style={{ color: 'red' }}> *</span>
                  )}
                </label>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <Controller
                    name="expiryDate"
                    control={control}
                    render={({ field }) => (
                      <DesktopDatePicker
                        format="DD/MM/YYYY"
                        value={field.value ? dayjs(field.value) : null}
                        onChange={(date) =>
                          field.onChange(date ? date.toISOString() : null)
                        }
                        slots={{ openPickerIcon: CalendarIcon }}
                        slotProps={{
                          textField: {
                            error: !!errors.expiryDate,
                            inputProps: {
                              placeholder: qualificationDetails.expiryDateLabel,
                            },
                          },
                          popper: { modifiers: DATE_PICKER_POPPER_MODIFIERS },
                        }}
                        reduceAnimations
                        closeOnSelect={false}
                      />
                    )}
                  />
                </LocalizationProvider>
                {errors.expiryDate && (
                  <FormHelperText error>
                    {errors.expiryDate?.message ?? ''}
                  </FormHelperText>
                )}
              </div>
            )}

            {/* Attachment */}
            <div className="form-group">
              <label className="text-xl !pb-3 font-medium">
                Attachment
                {qualificationDetails?.attachmentRequired && (
                  <span style={{ color: 'red' }}> *</span>
                )}
              </label>
              <Controller
                name="uploadedFiles"
                control={control}
                render={({ field }) => (
                  <MultiFileUploaderCard
                    savedFiles={field.value || []}
                    maxFiles={5}
                    onChange={handleFileUpload}
                    onRemove={handleRemoveFile}
                    placeholder=""
                  />
                )}
              />
              {errors.uploadedFiles && (
                <FormHelperText error>
                  {errors.uploadedFiles?.message ?? 'File upload error'}
                </FormHelperText>
              )}
            </div>

            {/* Note */}
            <div className="form-group">
              <label htmlFor="note" className="form-label">
                Note
              </label>
              <TextareaAutosize
                minRows={3}
                className="custom-leave-textarea autosize-textarea"
                {...register('note')}
                maxLength={200}
                placeholder="Add any additional notes about this qualification"
              />
            </div>
          </>
        )}
      </div>
    </PrimaryOffCanvas>
  );
};
