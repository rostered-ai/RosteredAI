import { Control, Controller, FieldErrors } from 'react-hook-form';
import {
  Checkbox,
  FormControlLabel,
  FormHelperText,
  TextField,
} from '@mui/material';
import { DesktopDatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import SearchableSelect from '@/components/ui/StateSelectWithSearch/SearchableSelect';
import { CalendarIcon } from './CalendarIcon';
import { QualificationAdditionalField } from '../types/qualification.type';

interface AdditionalFieldRendererProps {
  field: QualificationAdditionalField;
  control: Control<any>;
  errors: FieldErrors;
}

const datePickerPopperModifiers = [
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

export const AdditionalFieldRenderer: React.FC<
  AdditionalFieldRendererProps
> = ({ field, control, errors }) => {
  const fieldKey = `additionalField_${field.tblQualificationAdditionalFieldId}`;
  const fieldError = (errors as any)[fieldKey];

  // Helper function to get error message with field label
  const getErrorMessage = () => {
    if (!fieldError) return '';

    if (fieldError.message) {
      return String(fieldError.message);
    }

    if (fieldError.type) {
      return `${field.label} is required`;
    }

    return `${field.label} is required`;
  };

  if (field.fieldTypeName === 'Dropdown') {
    const options = field.optionValue
      ? field.optionValue.split(',').map((opt: string) => ({
          label: opt.trim(),
          value: opt.trim(),
        }))
      : [];

    return (
      <div className="form-group" key={field.tblQualificationAdditionalFieldId}>
        <label className="form-label">
          {field.label}
          {field.fieldRequired && <span style={{ color: 'red' }}> *</span>}
        </label>
        <Controller
          name={fieldKey}
          control={control}
          render={({ field: formField }) => (
            <SearchableSelect
              name={formField.name}
              options={options}
              value={formField.value}
              onChange={(e) => formField.onChange(e.target.value)}
              error={!!fieldError}
              placeholder={field.label}
              className="select-button bg-white"
              searchConfig={{ placeholder: `Search ${field.label}` }}
            />
          )}
        />
        {fieldError && (
          <FormHelperText error>{getErrorMessage()}</FormHelperText>
        )}
      </div>
    );
  }

  if (field.fieldTypeName === 'Text') {
    return (
      <div className="form-group" key={field.tblQualificationAdditionalFieldId}>
        <label className="form-label">
          {field.label}
          {field.fieldRequired && <span style={{ color: 'red' }}> *</span>}
        </label>
        <Controller
          name={fieldKey}
          control={control}
          render={({ field: formField }) => (
            <TextField
              fullWidth
              type="text"
              color="info"
              size="small"
              error={!!fieldError}
              placeholder={field.label}
              value={formField.value || ''}
              onChange={formField.onChange}
            />
          )}
        />
        {fieldError && (
          <FormHelperText error>{getErrorMessage()}</FormHelperText>
        )}
      </div>
    );
  }

  if (field.fieldTypeName === 'Date') {
    return (
      <div className="form-group" key={field.tblQualificationAdditionalFieldId}>
        <label className="form-label">
          {field.label}
          {field.fieldRequired && <span style={{ color: 'red' }}> *</span>}
        </label>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <Controller
            name={fieldKey}
            control={control}
            render={({ field: formField }) => (
              <DesktopDatePicker
                format="DD/MM/YYYY"
                value={formField.value ? dayjs(formField.value) : null}
                onChange={(date) =>
                  formField.onChange(date ? date.toISOString() : null)
                }
                slots={{ openPickerIcon: CalendarIcon }}
                slotProps={{
                  textField: {
                    error: !!fieldError,
                    inputProps: { placeholder: field.label },
                  },
                  popper: { modifiers: datePickerPopperModifiers },
                }}
                reduceAnimations
                closeOnSelect={false}
              />
            )}
          />
        </LocalizationProvider>
        {fieldError && (
          <FormHelperText error>{getErrorMessage()}</FormHelperText>
        )}
      </div>
    );
  }

  if (field.fieldTypeName === 'Radio Button') {
    return (
      <div className="" key={field.tblQualificationAdditionalFieldId}>
        <Controller
          name={fieldKey}
          control={control}
          render={({ field: formField }) => (
            <FormControlLabel
              value={field.optionValue}
              control={
                <Checkbox
                  checked={formField.value === field.label}
                  onChange={() => {
                    if (formField.value === field.label) {
                      formField.onChange('');
                    } else {
                      formField.onChange(field.label);
                    }
                  }}
                  icon={
                    <div
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: '50%',
                        border: '1.5px solid #01ADEF',
                      }}
                    />
                  }
                  checkedIcon={
                    <div
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: '50%',
                        border: '1.5px solid #01ADEF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <div
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          backgroundColor: '#01ADEF',
                        }}
                      />
                    </div>
                  }
                />
              }
              label={
                <span>
                  {field.label}
                  {field.fieldRequired && (
                    <span style={{ color: 'red' }}> *</span>
                  )}
                </span>
              }
              sx={{
                '& .MuiFormControlLabel-label': {
                  fontSize: '16px',
                  fontFamily: 'DM Sans',
                  color: '#222222',
                },
              }}
            />
          )}
        />
        {fieldError && (
          <FormHelperText error>{getErrorMessage()}</FormHelperText>
        )}
      </div>
    );
  }

  if (field.fieldTypeName === 'Checkbox') {
    return (
      <div className="" key={field.tblQualificationAdditionalFieldId}>
        <Controller
          name={fieldKey}
          control={control}
          render={({ field: checkboxField }) => (
            <FormControlLabel
              control={
                <Checkbox
                  color="primary"
                  checked={checkboxField.value || false}
                  onChange={(e) => checkboxField.onChange(e.target.checked)}
                  sx={{
                    '& .MuiSvgIcon-root': { display: 'none' },
                    '&::after': {
                      content: '""',
                      display: 'block',
                      borderRadius: '4px',
                    },
                  }}
                  icon={
                    <img
                      src={`${import.meta.env.VITE_PUBLIC_URL}/UnchackedCheckBox.svg`}
                      alt="unchecked"
                      style={{ width: 18, height: 18 }}
                    />
                  }
                  checkedIcon={
                    <img
                      src={`${import.meta.env.VITE_PUBLIC_URL}/CheckedCheckBox.svg`}
                      alt="checked"
                      style={{ width: 18, height: 18 }}
                    />
                  }
                />
              }
              sx={{
                '& .MuiFormControlLabel-label': {
                  fontSize: '16px',
                  fontFamily: 'DM Sans',
                },
              }}
              label={
                <span>
                  {field.label}
                  {field.fieldRequired && (
                    <span style={{ color: 'red' }}> *</span>
                  )}
                </span>
              }
            />
          )}
        />
        {fieldError && (
          <FormHelperText error>{getErrorMessage()}</FormHelperText>
        )}
      </div>
    );
  }

  return null;
};
