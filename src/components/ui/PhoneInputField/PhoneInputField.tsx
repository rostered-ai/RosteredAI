import React, { useEffect, useRef, useState } from 'react';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import './PhoneInputField.css';
import { FormHelperText } from '@mui/material';

interface PhoneInputFieldProps {
  name: string;
  value?: string | null;
  onChange?: (e: { target: { name: string; value: string } }) => void;

  placeholder?: string;
  error?: string | null;
  disabled?: boolean;
  icon?: string;

  country?: string;
  enableSearch?: boolean;
  enableAreaCodes?: boolean;
  disableDropdown?: boolean;

  /** react-hook-form support */
  field?: any;
}

/* ================= MASK DEFINITIONS ================= */

const MOBILE_MASKING = { au: '.... ... ...' }; // 04XX XXX XXX
const LANDLINE_MASKING = { au: '.. .... ....' }; // 02/03/07/08 XXXX XXXX
const TOLLFREE_MASKING = { au: '.... ... ...' }; // 1300 / 1800 XXX XXX

/* ================= MASK DECIDER ================= */

const getAuMask = (value?: string | null) => {
  const digits = value?.replaceAll(/\D/g, '');

  if (!digits) return MOBILE_MASKING;

  // +61 1300 / 1800
  if (digits.startsWith('611300') || digits.startsWith('611800')) {
    return TOLLFREE_MASKING;
  }

  // +61 04 mobile
  if (digits.startsWith('6104')) {
    return MOBILE_MASKING;
  }

  // +61 02 / 03 / 07 / 08 landline
  if (
    digits.startsWith('6102') ||
    digits.startsWith('6103') ||
    digits.startsWith('6107') ||
    digits.startsWith('6108')
  ) {
    return LANDLINE_MASKING;
  }

  return MOBILE_MASKING;
};


/* ================= COMPONENT ================= */

const PhoneInputField: React.FC<PhoneInputFieldProps> = ({
  name,
  value,
  onChange,

  placeholder = 'Enter phone number',
  error,
  disabled = false,
  icon,

  country = 'au',
  enableSearch = false,
  enableAreaCodes = false,
  disableDropdown = false,

  field,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [mask, setMask] = useState(() => getAuMask(value));
  const [restoreFocus, setRestoreFocus] = useState(false);

  /* ---- Restore focus after remount (mask switch) ---- */
  useEffect(() => {
    if (restoreFocus) {
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
      setRestoreFocus(false);
    }
  }, [restoreFocus]);

  /* ---- Sync external value changes ---- */
  useEffect(() => {
    const nextMask = getAuMask(value);
    if (nextMask.au !== mask.au) {
      setMask(nextMask);
    }
  }, [value]);

  const handleChange = (val: string) => {
    const nextMask = getAuMask(val);

    if (nextMask.au !== mask.au) {
      setRestoreFocus(true);
      setMask(nextMask);
    }

    onChange?.({
      target: {
        name,
        value: val,
      },
    });

    field?.onChange?.(val);
  };

  return (
    <>
      <div
        className={`flex flex-wrap tel-input-container ${error ? 'has-error' : ''}`}
      >
        <PhoneInput
          key={mask.au} // 🔑 force remount when mask changes
          country={country}
          value={value ?? ''}
          disabled={disabled}
          placeholder={placeholder}
          masks={mask}
          enableSearch={enableSearch}
          enableAreaCodes={enableAreaCodes}
          disableDropdown={disableDropdown}
          inputProps={{
            name,
            ref: (el: HTMLInputElement) => {
              inputRef.current = el;
            },
          }}
          onChange={handleChange}
        />

        {icon && (
          <div className="MuiInputAdornment-root">
            <img src={icon} alt="phone icon" />
          </div>
        )}
      </div>

      {error && <FormHelperText error>{error}</FormHelperText>}
    </>
  );
};

export default PhoneInputField;
