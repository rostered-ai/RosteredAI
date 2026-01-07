import React from 'react';
import { InputAdornment, TextField } from '@mui/material';
import { Controller, Control, FieldErrors, FieldPath } from 'react-hook-form';
import { OverridableStringUnion } from '@mui/types';
import { TextFieldPropsSizeOverrides } from '@mui/material/TextField';

interface GenericControllerTextFieldProps<T extends Record<string, any>> {
  name: FieldPath<T> | string;
  id?: string;
  type: string;
  color: 'primary' | 'secondary' | 'info' | 'success' | 'error' | 'warning';
  size: OverridableStringUnion<'small' | 'medium', TextFieldPropsSizeOverrides>;
  control: Control<T>;
  errors: FieldErrors<T>;
  placeholder?: string;
  maxLength?: number;
  labelId?: string;
  icon?: string | React.ReactNode;
  onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  onInput?: (event: React.ChangeEvent<HTMLInputElement>) => void;
}
const getErrorByPath = (errors: any, path: string) =>
  path.split('.').reduce((acc, key) => acc?.[key], errors);
const ControllerTextField = <T extends Record<string, any>>({
  name,
  id,
  type,
  color,
  size,
  control,
  errors,
  placeholder = 'Enter Location name',
  maxLength = 100,
  icon,
  onKeyDown = () => {},
  onInput,
}: GenericControllerTextFieldProps<T>) => {
  const fieldError = getErrorByPath(errors, name as string);
  const errorMessage = fieldError?.message;
  return (
    <Controller
      name={name as FieldPath<T>}
      control={control}
      render={({ field }) => (
        <TextField
          {...field}
          id={id}
          placeholder={placeholder}
          type={type}
          color={color}
          size={size}
          fullWidth
          error={!!errorMessage}
          helperText={errorMessage}
          onKeyDown={onKeyDown}
          onInput={onInput}
          slotProps={{
            input: {
              inputProps: {
                maxLength: maxLength,
              },
              endAdornment: (
                <InputAdornment position="end">
                  {typeof icon === 'string' ? (
                    <img alt="icon" src={icon} />
                  ) : (
                    icon || null
                  )}
                </InputAdornment>
              ),
            },
          }}
        />
      )}
    />
  );
};

export default ControllerTextField;
