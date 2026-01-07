// components/ControlledSearchableSelect.tsx
import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import SearchableSelect, { SearchConfig } from './SearchableSelect';
import { SelectChangeEvent } from '@mui/material';

type OptionType = { label: string; value: string | number };

type Props<T extends FieldValues> = {
  name: Path<T>;
  control: Control<T>;
  options: OptionType[];
  placeholder?: string;
  error?: boolean;
  helperText?: string;
  required?: boolean;
  searchConfig?: SearchConfig;
  className?: any;
  customSelectStyle?: any;
  customInputStyle?: any;
};

function ControlledSearchableSelect<T extends FieldValues>({
  name,
  control,
  options,
  placeholder,
  error,
  helperText,
  required = true,
  searchConfig,
  className,
  customSelectStyle,
  customInputStyle,
}: Props<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <SearchableSelect
          {...field}
          options={options}
          placeholder={placeholder}
          onChange={(e: SelectChangeEvent<string>) => field.onChange(e)}
          error={error}
          name={name}
          required={required}
          searchConfig={searchConfig}
          className={className}
          customSelectStyle={customSelectStyle}
          customInputStyle={customInputStyle}
        />
      )}
    />
  );
}

export default ControlledSearchableSelect;

