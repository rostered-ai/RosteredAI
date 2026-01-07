const Regex = {
  // email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, // Basic email validation
  email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,

  mobile: /^(\+?\d{1,3}[- ]?)?(\(?\d{2,4}\)?[- ]?)?[\d\- ]{6,10}$/,
  // Supports optional country code, area code, and flexible spacing (e.g. +61 412 345 678, (03) 9876 5432)

  ausMobile: /^04\d{8}$/, // Australian mobile numbers only (e.g. 0412345678)

  phone: /^(\(0[2-8]\)\s?\d{4}\s?\d{4}|0[2-8]\s?\d{4}\s?\d{4})$/,
  // Australian landline e.g. (03) 9123 4567 or 0391234567

  postalCode: /^\d{4}$/, // 4 digit postcode

  password:
    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])[A-Za-z\d!@#$%^&*(),.?":{}|<>]{8,}$/,
  // Minimum 8 characters, at least 1 letter, 1 number, and 1 special character

  numericOnly: /^\d+$/, // Only numbers

  alphabetOnly: /^[a-zA-Z\s]+$/, // Only alphabets and spaces

  alphanumeric: /^[a-zA-Z0-9\s]+$/, // Alphanumeric with spaces

  abn: /^\d{11}$/, // Australian Business Number (11 digits)

  acn: /^\d{9}$/, // Australian Company Number (9 digits)

  onlyLetters: /^[a-zA-Z\s]+$/,
};

export default Regex;
