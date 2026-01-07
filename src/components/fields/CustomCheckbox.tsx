import React from 'react';
import { FormGroup, FormControlLabel, Checkbox } from '@mui/material';
import UnCheckedCheckBoxIcon from '@/assets/icons/UnCheckedCheckBoxIcon.svg';
import CheckedCheckBoxIcon from '@/assets/icons/CheckedCheckBoxIcon.svg';

interface CustomCheckboxProps {
  label?: string;
  iconSize?: number;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const CustomCheckbox: React.FC<CustomCheckboxProps> = ({
  label = 'Require',
  iconSize = 18,
  checked,
  onChange,
}) => {
  const handleToggle = (e: React.MouseEvent | React.ChangeEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onChange(!checked);
  };

  return (
    <FormGroup
      tabIndex={-1}
      onMouseDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <FormControlLabel
        onMouseDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onClick={handleToggle}
        control={
          <Checkbox
            icon={
              <img
                src={UnCheckedCheckBoxIcon}
                alt="unchecked"
                style={{ width: iconSize, height: iconSize }}
              />
            }
            checkedIcon={
              <img
                src={CheckedCheckBoxIcon}
                alt="checked"
                style={{ width: iconSize, height: iconSize }}
              />
            }
            checked={checked}
            onChange={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onChange(e.target.checked);
            }}
          />
        }
        label={label}
        style={{ color: '#222222' }}
      />
    </FormGroup>
  );
};

export default CustomCheckbox;
