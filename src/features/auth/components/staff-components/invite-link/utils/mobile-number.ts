export const validatePhoneNumber = (
  id: string,
  value: string,
  setError: React.Dispatch<React.SetStateAction<Record<string, string>>>,
): boolean => {
  const cleanedValue = value.replace(/\s+/g, '').replace(/[^0-9+]/g, ''); // remove spaces and non-numeric (except +)

  if (!cleanedValue) {
    setError((prev) => ({ ...prev, [id]: 'Mobile number is required.' }));
    return false;
  }

  let normalized = cleanedValue.startsWith('+')
    ? cleanedValue.slice(1)
    : cleanedValue;

  if (normalized.startsWith('04')) {
    normalized = '61' + normalized.slice(1); // Convert to international format
  }

  if (!/^614\d{8}$/.test(normalized)) {
    setError((prev) => ({
      ...prev,
      [id]: 'Invalid mobile number format. Must start with 04 or 614 and be valid Australian format.',
    }));
    return false;
  }

  // Valid
  setError((prev) => {
    const { [id]: _, ...rest } = prev;
    return rest;
  });

  return true;
};
