import React, { useState } from 'react';
import { TextField, InputAdornment, Box, IconButton, Popper, Typography } from '@mui/material';
import { Close } from '@mui/icons-material';
import { PRESET_COLORS } from '@/constants/presetColors';

interface AreaNameWithColorPickerProps {
    value: string;
    onChange: (value: string) => void;
    color: string;
    onColorChange: (color: string) => void;
    error?: boolean;
    helperText?: string;
    placeholder?: string;
    onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
    onInput?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const AreaNameWithColorPicker: React.FC<AreaNameWithColorPickerProps> = ({
    value,
    onChange,
    color,
    onColorChange,
    error = false,
    helperText,
    placeholder = "Enter Area name",
    onKeyDown,
    onInput
}) => {
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

    const handleColorPickerOpen = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleColorPickerClose = () => {
        setAnchorEl(null);
    };

    const handleColorSelect = (selectedColor: string) => {
        onColorChange(selectedColor);
        handleColorPickerClose();
    };

    const open = Boolean(anchorEl);

    return (
        <div className='input-color'>
            <TextField
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={onKeyDown}
                onInput={onInput}
                placeholder={placeholder}
                size="small"
                fullWidth
                error={error}
                helperText={helperText}
                InputProps={{
                    endAdornment: (
                        <InputAdornment position="end" className="color-selected" onClick={handleColorPickerOpen}
                            sx={{
                                backgroundColor: color || '#9747FF',
                            }}
                        >
                        </InputAdornment>
                    ),
                }}
            />

            {open && (
                <Popper
                    open={open}
                    anchorEl={anchorEl}
                    placement="bottom-end"
                    modifiers={[
                        {
                            name: 'preventOverflow',
                            options: {
                                boundary: 'window',
                            },
                        },
                    ]}
                    sx={{ zIndex: 1301 }}
                >
                    <Box
                        position="relative"
                        top="100%"
                        right={0}
                        bgcolor="white"
                        boxShadow={3}
                        borderRadius={2}
                        marginTop={1}
                        padding={2}
                    >
                        <IconButton
                            size="small"
                            onClick={handleColorPickerClose}
                            sx={{
                                position: 'absolute',
                                top: 1,
                                right: 2,
                                color: '#666',
                            }}
                        >
                            <Close />
                        </IconButton>
                        <Typography
                            sx={{ fontFamily: 'DM Sans', fontWeight: '500' }}
                            fontSize={14}
                        >
                            Choose Tag Color
                        </Typography>

                        <Box
                            display="grid"
                            marginTop={1}
                            gridTemplateColumns="repeat(7, 1fr)"
                            gap={1.5}
                        >
                            {PRESET_COLORS.map((colorOption) => (
                                <Box
                                    key={colorOption}
                                    sx={{
                                        width: 30,
                                        height: 30,
                                        borderRadius: '50%',
                                        backgroundColor: colorOption,
                                        cursor: 'pointer',
                                        border: color === colorOption ? '2px solid #01adef' : '',
                                    }}
                                    onClick={() => handleColorSelect(colorOption)}
                                />
                            ))}
                        </Box>
                    </Box>
                </Popper>
            )}
        </div>
    );
};

export default AreaNameWithColorPicker;
