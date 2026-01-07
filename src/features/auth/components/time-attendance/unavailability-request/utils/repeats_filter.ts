export const getRepeatsWeeklyValue = (filters: any) => {
  const repeats = filters?.repeats;
  if (!repeats) return null;
  const days = [
    'Repeat on Monday',
    'Repeat on Tuesday',
    'Repeat on Wednesday',
    'Repeat on Thursday',
    'Repeat on Friday',
    'Repeat on Saturday',
    'Repeat on Sunday',
  ];
  const hasOnceOff = repeats.includes('Once Off');
  const hasDays = days.some((day) => repeats.includes(day));
  const hasWeekly = repeats.includes('Weekly');

  if (hasWeekly && hasOnceOff) return null;
  if (hasOnceOff) return false;
  if (hasDays || hasWeekly) return true;
  return null;
};
