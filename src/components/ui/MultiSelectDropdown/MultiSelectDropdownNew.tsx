import React, { useState, useRef, useEffect } from 'react';
import {
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Chip,
    Box,
    OutlinedInput,
    SelectChangeEvent,
    FormHelperText,
    TextField,
    InputAdornment,
    ListSubheader,
} from '@mui/material';
import { SxProps, Theme } from '@mui/material/styles';
import FilterCaret from '@/assets/FilterCaret.svg';
import searchIcon from '@/assets/searchLocationIcon.svg';

interface MultiSelectDropdownProps {
    label?: string;
    options: { label: string; value: string }[];
    value: string[];
    onChange: (values: string[]) => void;
    placeholder?: string;
    error?: boolean;
    helperText?: string;
    disabled?: boolean;
    required?: boolean;
    sx?: SxProps<Theme>;
    enableSearch?: boolean;
    searchPlaceholder?: string;
}

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;

const getMenuProps = (enableSearch: boolean) => ({
    PaperProps: {
        style: {
            maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP + (enableSearch ? 56 : 0),
            width: 250,
        },
    },
    MenuListProps: {
        sx: {
            paddingTop: enableSearch ? 0 : 1,
        }
    }
});

/**

 * 
 * @param label - The label for the dropdown (optional)
 * @param options - Array of {label, value} options
 * @param value - Array of selected values
 * @param onChange - Callback when selection changes
 * @param placeholder - Placeholder text when no items selected
 * @param error - Whether the field has validation errors
 * @param helperText - Helper/error text to display
 * @param disabled - Whether the dropdown is disabled
 * @param required - Whether the field is required
 * @param sx - Additional styling
 * @param enableSearch - Whether to show search functionality
 * @param searchPlaceholder - Placeholder text for search field
 */

const MultiSelectDropdown: React.FC<MultiSelectDropdownProps> = ({
    label,
    options,
    value = [],
    onChange,
    placeholder = 'Select options',
    error = false,
    helperText,
    disabled = false,
    required = false,
    sx,
    enableSearch = false,
    searchPlaceholder = 'Search...'
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [open, setOpen] = useState(false);
    const searchRef = useRef<HTMLInputElement>(null);
    const selectRef = useRef<HTMLDivElement>(null);

    const filteredOptions = options.filter(option =>
        option.label.toLowerCase().includes(searchTerm.toLowerCase())
    );

    useEffect(() => {
        if (open && enableSearch && searchRef.current) {
            const timer = setTimeout(() => searchRef.current?.focus(), 100);
            return () => clearTimeout(timer);
        }
    }, [open, enableSearch]);

    const handleClose = () => {
        setOpen(false);
        setTimeout(() => setSearchTerm(''), 100);
    };

    const stopPropagation = (e: any) => e.stopPropagation();

    const handleChange = (event: SelectChangeEvent<typeof value>) => {
        const {
            target: { value: selectedValue },
        } = event;

        const newValue = typeof selectedValue === 'string' ? selectedValue.split(',') : selectedValue;
        onChange(newValue);
    };

    const handleDelete = (chipToDelete: string) => {
        const newValue = value.filter((chip: string) => chip !== chipToDelete);
        onChange(newValue);
    };

    return (
        <FormControl fullWidth error={error} disabled={disabled} sx={sx}>
            {label && (
                <InputLabel
                    id={`${label}-label`}
                    size="small"
                    required={required}
                >
                    {label}
                </InputLabel>
            )}
            <Select
                ref={selectRef}
                labelId={label ? `${label}-label` : undefined}
                id={label ? `${label}-select` : undefined}
                multiple
                value={value}
                open={open}
                onOpen={() => setOpen(true)}
                onClose={handleClose}
                onChange={handleChange}
                input={<OutlinedInput label={label} size="small" />}
                disabled={disabled}
                displayEmpty
                IconComponent={() => (
                    <img
                        src={FilterCaret}
                        alt="dropdown"
                        style={{
                            width: '16px',
                            height: '16px',
                            marginRight: '8px'
                        }}
                    />
                )}
                renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((selectedValue) => {
                            const option = options.find(opt => opt.value === selectedValue);
                            return (
                                <Chip
                                    key={selectedValue}
                                    label={option?.label || selectedValue}
                                    size="small"
                                    onDelete={() => handleDelete(selectedValue)}
                                    onMouseDown={(event) => {
                                        event.stopPropagation();
                                    }}
                                    sx={{
                                        height: 24,
                                        fontSize: '0.75rem',
                                        '& .MuiChip-deleteIcon': {
                                            fontSize: '0.875rem'
                                        }
                                    }}
                                />
                            );
                        })}
                        {selected.length === 0 && (
                            <Box sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>
                                {placeholder}
                            </Box>
                        )}
                    </Box>
                )}
                MenuProps={getMenuProps(enableSearch)}
            >
                {options.length > 0 && enableSearch ? (
                    <ListSubheader sx={{ padding: 0 }}>
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                padding: '2px 0px 1px 0px',
                                backgroundColor: '#fff',
                            }}
                            onClick={stopPropagation}
                            onKeyDown={stopPropagation}
                        >
                            <TextField
                                size="small"
                                placeholder={searchPlaceholder}
                                fullWidth
                                inputRef={searchRef}
                                value={searchTerm}
                                onChange={(e) => {
                                    e.stopPropagation();
                                    if (e.target.value.length <= 30) {
                                        setSearchTerm(e.target.value);
                                    }
                                }}
                                onClick={stopPropagation}
                                onKeyDown={stopPropagation}
                                variant="standard"
                                inputProps={{
                                    maxLength: 30,
                                }}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <img
                                                src={searchIcon}
                                                alt="search"
                                                style={{
                                                    width: '18px',
                                                    height: '18px',
                                                }}
                                            />
                                        </InputAdornment>
                                    ),
                                    disableUnderline: false,
                                }}
                            />
                        </Box>
                    </ListSubheader>
                ) : null}

                {filteredOptions.map((option) => (
                    <MenuItem
                        key={option.value}
                        value={option.value}
                        sx={{
                            fontWeight: value.indexOf(option.value) === -1 ? 'normal' : 'bold'
                        }}
                    >
                        {option.label}
                    </MenuItem>
                ))}

                {enableSearch && filteredOptions.length === 0 && searchTerm && (
                    <MenuItem disabled>
                        <Box sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                            No options found
                        </Box>
                    </MenuItem>
                )}
            </Select>
            {helperText && (
                <FormHelperText>{helperText}</FormHelperText>
            )}
        </FormControl>
    );
};

export default MultiSelectDropdown;
