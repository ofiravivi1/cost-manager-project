/*
 * formatMoney.js
 * Writes sums of money in the same way in all the screens.
 */

/*
 * formatMoney
 * Builds the text of a sum of money, for example '12.50 USD'.
 * Parameters: sum - the amount of money (number).
 *             currency - the currency of the sum.
 * Returns: the text with two digits after the decimal point.
 */
export function formatMoney(sum, currency) {
  return `${sum.toFixed(2)} ${currency}`;
}
