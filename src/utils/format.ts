import { default as dayjs } from 'dayjs';

export const formatDate = (date: number) =>
  dayjs(date).format('MMMM D, YYYY h:mm A');

export function capitalizeFirstLetter(str: string | undefined) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function sortWeekdays(input: string | string[]) {
  const weekOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  let isArray = Array.isArray(input);
  let days: string[] = isArray
    ? (input as string[]).map((day: string) => day.trim())
    : (input as string).split(',').map((day: string) => day.trim());
  if (!Array.isArray(input) && days.length === 7) {
    return 'Everyday';
  }
  const sorted = days.sort(
    (a: string, b: string) => weekOrder.indexOf(a) - weekOrder.indexOf(b),
  );

  return isArray ? sorted : sorted.join(', ');
}
