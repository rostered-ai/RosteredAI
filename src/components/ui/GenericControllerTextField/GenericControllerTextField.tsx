import React from 'react'
import { InputAdornment, TextField } from '@mui/material'
import { Controller, Control, FieldErrors, FieldPath, FieldValues } from 'react-hook-form'

interface GenericControllerTextFieldProps<T extends FieldValues> {
    name: FieldPath<T>;
    id?: string;
    type: string;
    color: 'primary' | 'secondary' | 'info' | 'success' | 'error' | 'warning';
    size: 'small' | 'medium';
    control: Control<T>;
    errors: FieldErrors<T>;
    placeholder?: string;
    maxLength?: number;
    labelId?: string;
    icon?: string | React.ReactNode;
}

const GenericControllerTextField = <T extends FieldValues>({
    name,
    id,
    type,
    color,
    size,
    control,
    errors,
    placeholder = 'Enter value',
    maxLength = 100,
    icon
}: GenericControllerTextFieldProps<T>) => {
    const error = errors[name];

    return (
        <Controller
            name={name}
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
                    error={!!error}
                    helperText={error?.message?.toString()}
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
    )
}

export default GenericControllerTextField
