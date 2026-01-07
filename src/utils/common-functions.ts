// POSTAL CODE VALIDATION, WHICH ALLOW DIGIT AND LIMIT TO 4 DIGITS 
export const handlePostalCodeInput = (e: React.ChangeEvent<HTMLInputElement>) => {
  e.target.value = e.target.value.replaceAll(/\D/g, '').slice(0, 4);
};

