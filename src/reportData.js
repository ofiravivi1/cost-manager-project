/*
 * reportData.js
 * Prepares the monthly report for the screen.
 */
import { normalizeCategory } from './categories.js';
import { monthNames } from './monthNames.js';
import { openWithLatestRates } from './openWithLatestRates.js';
import { convertAmount } from './rates.js';

/*
 * loadReport
 * Builds the report with the latest exchange rates.
 * Parameters: choices - an object with currency, year and month (1-12).
 * Returns: a Promise that resolves to an object with the title, the
 *          rows, the total, the currency and a warning about the rates.
 * Throws: an Error when the year or the stored data are bad.
 */
export async function loadReport({ currency, year, month }) {
  const { database, ratesWarning } = await openWithLatestRates();
  const report = database.getReport(currency, year, month);
  const rates = database.getExchangeRates();
  const monthName = monthNames[report.month - 1];

  // One row for every cost, with the original sum and the converted one
  const rows = report.costs.map((cost, index) => ({
    id: index,
    day: cost.date.day,
    // A short date, for example 'Dec 23'
    dateText: `${monthName.slice(0, 3)} ${String(cost.date.day)}`,
    description: cost.description,
    category: normalizeCategory(cost.category),
    sum: cost.sum,
    currency: cost.currency,
    convertedSum: convertAmount(cost.sum, cost.currency, currency, rates)
  }));
  // Everything the report table needs
  return {
    title: `${monthName} ${String(report.year)}`,
    rows: rows,
    total: report.total.sum,
    currency: currency,
    ratesWarning: ratesWarning
  };
}
