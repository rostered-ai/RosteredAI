export type FieldValidator = {
  pattern: RegExp;
  message: string;
};

export type FieldValidatorKeys =
  | 'name'
  | 'locationName'
  | 'shortCode'
  | 'address'
  | 'suburb'
  | 'message'
  | 'areaName';

export type FieldValidatorsMap = Record<FieldValidatorKeys, FieldValidator>;

export const FieldValidators: FieldValidatorsMap = {
  name: {
    pattern: /^[a-zA-Z\s,'.\/-]*$/,
    message: 'Only alphabetic characters are allowed.',
  },
  locationName: {
    pattern: /^[a-zA-Z0-9\s,'.\/-]*$/,
    message:
      'Only alphabetic characters are allowed.',
  },
  shortCode: {
    pattern: /^[a-zA-Z0-9\s,'.\/-]*$/,
    message:
      'Only alphabetic characters are allowed.',
  },
  address: {
    pattern: /^[a-zA-Z0-9\s,'.\/-]*$/,
    message:
      'Please enter a valid address.',
  },
  suburb: {
    pattern: /^[a-zA-Z0-9\s,'.\/-]*$/,
    message:
      'Only alphabetic characters are allowed.',
  },
  message: {
    pattern: /^[^<>]*$/,
    message:
      'Only alphabetic characters are allowed.',
  },
  areaName: {
    pattern: /^[a-zA-Z0-9\s,'.\/-]*$/,
    message:
      'Please enter a valid name without special characters',
  },
};

export const validateCharacters = (value: string, pattern: RegExp): boolean => {
  return pattern.test(value);
};

export const getCharacterValidationMessage = (
  value: any,
  key: keyof typeof FieldValidators,
): any => {
  const { pattern, message } = FieldValidators[key];
  return pattern.test(value) ? '' : message;
};

export const sanitizeInput = (input: string): string => {
  return input.replace(/[<>]/g, ''); // Remove angle brackets to prevent script injection
};

// How to use
// example

//   const FieldValidationMap: Record<string, keyof typeof FieldValidators> = {
//     addressLine1: 'address',
//     addressLine2: 'address',
//     contactPersonName: 'name',
//     contactPersonLastName: 'name',
//     suburb: 'suburb',
//     shortCode: 'shortCode',
//     locationName: 'locationName',
//   };

//    if (!errorMessage && FieldValidationMap[name]) {
//         const patternKey = FieldValidationMap[name];
//         const charError = getCharacterValidationMessage(value, patternKey);
//         if (charError) errorMessage = charError;
//       }
