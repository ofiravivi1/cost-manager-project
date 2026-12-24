/*
 * formatMoney.js
 * Writes sums of money in the same way in all the screens.
 */

// The sign that is written before a sum in every currency
export const currencySigns = { USD: '$', ILS: '₪', GBP: '£', EURO: '€' };

/*
 * formatMoney
 * Builds the text of an exact sum of money, for example '$1,250' or
 * '$12.50'. The digits after the point appear only when they are needed.
 * Parameters: sum - the amount of money (number).
 *             currency - the currency of the sum.
 * Returns: the text of the sum with the sign of its currency.
 */
export function formatMoney(sum, currency) {
  // Round to cents first, so 11.999999 is written as 12
  const roundedSum = Math.round(sum * 100) / 100;
  const digits = Number.isInteger(roundedSum) ? 0 : 2;
  const sumText = roundedSum.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
  return `${currencySigns[currency]}${sumText}`;
}

/*
 * formatWholeMoney
 * Builds a short text of a sum, without digits after the point. It is
 * used above the bars of the year chart, where there is little space.
 * Parameters: sum - the amount of money (number).
 *             currency - the currency of the sum.
 * Returns: the text of the rounded sum, for example '$1,250'.
 */
export function formatWholeMoney(sum, currency) {
  return formatMoney(Math.round(sum), currency);
}
