/*
 * chartData.js
 * Prepares the numbers of the two charts from the stored costs:
 * the totals of the categories in one month (pie chart) and the totals
 * of the 12 months of one year (bar chart).
 */
import { normalizeCategory } from './categories.js';
import { monthNames } from './monthNames.js';
import { openWithLatestRates } from './openWithLatestRates.js';
import { convertAmount } from './rates.js';

/*
 * getCategoryTotals
 * Adds up the costs of every category in one currency. 'FOOD' and
 * 'Food' are the same category, so they are added together.
 * This is a pure function: it does not change the costs or the rates.
 * Parameters: costs - array of the cost items of a report.
 *             currency - the currency of the totals.
 *             rates - a valid exchange rates object.
 * Returns: an array of { category, sum }, from the largest sum to the
 *          smallest one.
 */
export function getCategoryTotals(costs, currency, rates) {
  // A Map keeps one sum for every category name
  const sums = new Map();
  costs.forEach((cost) => {
    const convertedSum = convertAmount(
      cost.sum, cost.currency, currency, rates
    );
    // A category that was not seen yet starts from 0
    const category = normalizeCategory(cost.category);
    const oldSum = sums.get(category) ?? 0;
    sums.set(category, oldSum + convertedSum);
  });

  // Turn the Map into an array, with the largest category first
  return Array.from(sums, ([category, sum]) => ({ category, sum }))
    .sort((first, second) => second.sum - first.sum);
}

/*
 * loadCategoryChart
 * Prepares the pie chart of one month.
 * Parameters: choices - an object with currency, year and month (1-12).
 * Returns: a Promise that resolves to an object with the title, the
 *          currency, the category totals, the total of the month, isEmpty
 *          (true without costs) and a warning about the exchange rates.
 * Throws: an Error when the year or the stored data are bad.
 */
export async function loadCategoryChart({ currency, year, month }) {
  const { database, ratesWarning } = await openWithLatestRates();
  const report = database.getReport(currency, year, month);

  // The costs keep their original currencies, so convert them here with
  // the same rates the database used for the total
  const categoryTotals = getCategoryTotals(
    report.costs, currency, database.getExchangeRates()
  );
  // Everything the pie chart and its table need
  return {
    title: `${monthNames[report.month - 1]} ${String(report.year)}`,
    currency: currency,
    categoryTotals: categoryTotals,
    total: report.total.sum,
    isEmpty: report.costs.length === 0,
    ratesWarning: ratesWarning
  };
}

/*
 * loadYearChart
 * Prepares the bar chart of one year.
 * Parameters: choices - an object with currency and year.
 * Returns: a Promise that resolves to an object with the title, the
 *          currency, the totals of the 12 months, the total of the year,
 *          isEmpty (true without costs) and a warning about the rates.
 * Throws: an Error when the year or the stored data are bad.
 */
export async function loadYearChart({ currency, year }) {
  const { database, ratesWarning } = await openWithLatestRates();

  // One report for every month; the index starts at 0, so add 1
  const reports = monthNames.map(
    (monthName, index) => database.getReport(currency, year, index + 1)
  );
  // The database already converted the total of every month
  const monthTotals = reports.map((report) => report.total.sum);
  // Everything the bar chart needs
  return {
    year: year,
    title: String(year),
    currency: currency,
    monthTotals: monthTotals,
    total: monthTotals.reduce((sum, monthTotal) => sum + monthTotal, 0),
    // The year is empty only when all of its months have no costs
    isEmpty: reports.every((report) => report.costs.length === 0),
    ratesWarning: ratesWarning
  };
}
