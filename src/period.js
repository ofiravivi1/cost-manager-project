/*
 * period.js
 * Rules about the month and the year the user can ask for. The current
 * date always comes from the computer, so a new year opens by itself.
 */
import { monthNames } from './monthNames.js';

/*
 * getCurrentPeriod
 * Finds the month and the year of today.
 * Parameters: none.
 * Returns: an object with month (1-12) and year.
 */
export function getCurrentPeriod() {
  const now = new Date();
  // JavaScript counts months from 0, so add 1 to get 1-12
  return { month: now.getMonth() + 1, year: now.getFullYear() };
}

/*
 * isFuturePeriod
 * Checks whether a month has not started yet.
 * Parameters: year - the year (number).
 *             month - the month (1-12).
 *             today - the object that getCurrentPeriod() returns.
 * Returns: true when the month is later than the current month.
 */
export function isFuturePeriod(year, month, today) {
  return year > today.year ||
    (year === today.year && month > today.month);
}

/*
 * getPeriodError
 * Explains why the costs of a month or a year cannot be shown.
 * Parameters: yearText - the year, as it was typed in the form.
 *             month - the month (1-12), or null for a whole year.
 *             today - the object that getCurrentPeriod() returns.
 * Returns: an error message, or an empty string when there is no error.
 */
export function getPeriodError(yearText, month, today) {
  const year = Number(yearText);
  // An empty year becomes 0, so it is rejected here too
  if (!Number.isInteger(year) || year < 1) {
    return 'Please enter a year.';
  }
  // A year has started when its first month has started
  if (month === null) {
    return isFuturePeriod(year, 1, today)
      ? `This year is in the future. The latest is ${String(today.year)}.`
      : '';
  }
  // A month needs both the month and the year to be checked together
  if (isFuturePeriod(year, month, today)) {
    const latest = `${monthNames[today.month - 1]} ${String(today.year)}`;
    return 'This date is in the future. ' +
      `The latest you can choose is ${latest}.`;
  }
  return '';
}
