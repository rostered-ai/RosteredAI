// colorMatcher.ts
const lightPalette = [
  '#FFEBEE',
  '#F3E5F5',
  '#E8EAF6',
  '#E1F5FE',
  '#E0F2F1',
  '#F9FBE7',
  '#FFF3E0',
  '#FBE9E7',
  '#EFEFE9',
  '#FAFAFA',
  '#F1F1F1',
  '#F7F4E4',
  '#E8E8FF',
  '#FFFEE6',
  '#E5F0F8',
  '#DAFEE2',
  '#FBB1FF',
  '#DCF6F8',
  '#F2E2E2',
  '#EAF5F2',
  '#EDF0D4',
  '#F5EDE0',
  '#F1AFD',
  '#F6F0EA',
  '#EAF0E7',
  '#FAF6F1',
  '#E4FDED',
];

const boldPalette = [
  '#FF435F',
  '#EA55FF',
  '#4C65FD',
  '#33C0FF',
  '#06E8DB',
  '#DBEE2D',
  '#F2980A',
  '#F83E29',
  '#EF6018',
  '#F21414',
  '#CC6D6D',
  '#ECC80B',
  '#5A63A0',
  '#D36B30',
  '#1A74B6',
  '#43D864',
  '#B537C9',
  '#20B1BC',
  '#BF3939',
  '#22D3A3',
  '#B3C70C',
  '#FF9F04',
  '#2D98BC',
  '#BF6E1D',
  '#5BE018',
  '#DD9D4C',
  '#8050D7',
];

export function getRelativeColor(lightColor: string): string | undefined {
  const index = lightPalette.findIndex(
    (c) => c.toLowerCase() === lightColor.toLowerCase(),
  );
  return index !== -1 ? boldPalette[index] : undefined;
}
export function getLightColor(boldColor: string): string | undefined {
  const index = boldPalette.findIndex(
    (c) => c.toLowerCase() === boldColor.toLowerCase(),
  );
  return index !== -1 ? lightPalette[index] : undefined;
}
export function getColorPair(
  color: string,
): { light: string; bold: string } | undefined {
  const lightColor = getLightColor(color);
  const boldColor = getRelativeColor(color);
  if (lightColor && boldColor) {
    return { light: lightColor, bold: boldColor };
  }
  return undefined;
}

export const fetchPlaceDetails = async (placeId: string) => {
  const apiKey = 'AIzaSyA9xsJVd6WMfGAGFbH4byE_drHFAU-upTg'; // Use your actual key
  const fields = 'name';
  const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=${fields}&key=${apiKey}`;

  try {
    const response = await fetch(url, {
      headers: { 'Access-Control-Allow-Origin': '*' },
    });
    const data = await response.json();

    if (data.status === 'OK' && data.result?.name) {
      return data.result.name;
    } else {
      console.warn('Failed to get place details:', data.status);
      return null;
    }
  } catch (error) {
    console.error('Error fetching place details:', error);
    return null;
  }
};
// how to use example
// const color = '#F3E5F5'; // Example light color
//   const borderColor = getRelativeColor(color); // Gets "#EA55FF"

export function validateMobileNumber(
  value: string | undefined | null,
  requiredMessage?: string,
): string | null {
  if (!value) {
    return requiredMessage || 'Mobile number is required.';
  }

  const formattedNumber = value.replace(/\D/g, '');

  if (formattedNumber.startsWith('04')) {
    if (formattedNumber.length !== 10) {
      return 'Mobile number must be exactly 10 digits if it starts with "04".';
    }
  } else if (formattedNumber.startsWith('4')) {
    if (!formattedNumber.startsWith('04') && formattedNumber.length !== 9) {
      return 'Mobile number must be exactly 9 digits if it starts with "4".';
    }
  }

  return null;
}

export function validateAustralianMobile(
  value: string | undefined | null,
  requiredMessage?: string,
  validationMessage?: string | null,
  isPhone?: boolean,
): string | null {
  if (!value?.trim()) {
    return requiredMessage || 'Phone number is required.';
  }

  let cleaned = value.replace(/\D/g, '');
  const isAustralianNumber = cleaned.startsWith('61');

  // Remove AU country code if present
  if (isAustralianNumber) {
    cleaned = cleaned.slice(2);

    // Must be exactly 10 digits after normalization
    if (cleaned.length !== 10) {
      return isPhone
        ? 'Contact number must be 10 digits.'
        : 'Contact number must be exactly 10 digits.';
    }

    // Valid AU prefixes
    const isValidPrefix =
      cleaned.startsWith('04') || // Mobile
      cleaned.startsWith('02') || // Landline NSW/ACT
      cleaned.startsWith('03') || // Landline VIC/TAS
      cleaned.startsWith('07') || // Landline QLD
      cleaned.startsWith('08') || // Landline SA/WA
      cleaned.startsWith('1300') || // Toll-free
      cleaned.startsWith('1800'); // Toll-free

    if (!isValidPrefix) {
      return 'Only valid Australian contact numbers are allowed.';
    }
  }
  return null;
}

// arhcived func
// export function validateAustralianMobile(
//   value: string | undefined | null,
//   requiredMessage?: string,
//   isPhone?: boolean,
// ): string | null {
//   if (!value?.trim()) {
//     return (
//       requiredMessage || `${isPhone ? 'Phone' : 'Mobile'} number is required.`
//     );
//   }

//   // Remove all non-digit characters
//   const cleaned = value.replace(/\D/g, '');

//   // Starts with 04 (domestic)
//   if (cleaned.startsWith('04')) {
//     if (cleaned.length < 10) {
//       return `Please enter the remaining digits — australian ${isPhone ? 'phone' : 'mobile'} number must be 10 digits long.`;
//     }
//     if (cleaned.length > 10) {
//       return `${isPhone ? 'Phone' : 'Mobile'} number should not exceed 10 digits.`;
//     }
//     return null;
//   }

//   // Starts with 614 (international format)
//   if (cleaned.startsWith('614')) {
//     if (cleaned.length < 11) {
//       return `Please enter the remaining digits — australian ${isPhone ? 'phone' : 'mobile'} number must be 11 digits long in international format.`;
//     }
//     if (cleaned.length > 11) {
//       return `${isPhone ? 'Phone' : 'Mobile'} number should not exceed 11 digits in international format.`;
//     }
//     return null;
//   }

//   return `Please enter a  ${isPhone ? 'phone' : 'mobile'} number in a valid format (e.g. 04XX XXX XXX).`;
// }
