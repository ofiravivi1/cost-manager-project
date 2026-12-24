/*
 * homeData.js
 * Prepares the numbers of the Home screen from the stored costs: this
 * month compared to the last one, the categories, the latest costs and
 * the year so far.
 */
import {
  categories, findCategory, normalizeCategory
} from './categories.js';
import { getCategoryTotals } from './chartData.js';
import { openWithLatestRates } from './openWithLatestRates.js';
import { currencies, convertAmount } from './rates.js';

// A whole year back is enough for every number on the screen
const loadedMonthsCount = 12;

// How many costs the list of the latest costs shows
const latestCostsCount = 4;

/*
 * getRecentReports
 * Gets the reports of the last 12 months, from the newest to the oldest.
 * Parameters: database - the opened database.
 *             now - the current date.
 * Returns: an array of reports; the first one is the current month.
 */
function getRecentReports(database, now) {
  return Array.from({ length: loadedMonthsCount }, (empty, index) => {
    // Date moves to the previous year by itself when it is needed
    const monthStart = new Date(
      now.getFullYear(), now.getMonth() - index, 1
    );
    return database.getReport(
      currencies[0], monthStart.getFullYear(), monthStart.getMonth() + 1
    );
  });
}

/*
 * loadHome
 * Reads the costs once. After that, changing the currency on the screen
 * only needs getHomeSummary(), so it happens immediately.
 * Parameters: none.
 * Returns: a Promise that resolves to an object with the reports, the
 *          exchange rates and a warning about the rates.
 * Throws: an Error when the stored data is corrupted.
 */
export async function loadHome() {
  const { database, ratesWarning } = await openWithLatestRates();
  return {
    reports: getRecentReports(database, new Date()),
    rates: database.getExchangeRates(),
    ratesWarning: ratesWarning
  };
}

/*
 * getTiles
 * Finds the total of each one of the categories in the list. A category
 * that is not in the list is counted in Other, so nothing is missing.
 * Parameters: categoryTotals - array of { category, sum }.
 * Returns: an array of { category, sum }, where category is the object
 *          from categories.js. The largest is first and Other is last.
 */
function getTiles(categoryTotals) {
  const tiles = categories.map((category) => ({
    category: category,
    sum: categoryTotals
      .filter((item) => findCategory(item.category) === category)
      .reduce((sum, item) => sum + item.sum, 0)
  }));
  // Other is the last one in the list, and it stays at the end
  const otherTile = tiles[tiles.length - 1];
  const sortedTiles = tiles.slice(0, -1)
    .sort((first, second) => second.sum - first.sum);
  return [...sortedTiles, otherTile];
}

/*
 * getLatestCosts
 * Finds the costs that were added last.
 * Parameters: reports - the reports, from the newest to the oldest.
 *             convert - function that converts a cost to the currency
 *                       of the screen.
 * Returns: an array of up to 4 objects with the description, category,
 *          month, day and sum, from the newest to the oldest.
 */
function getLatestCosts(reports, convert) {
  // In every report the newest cost is the last one, so turn it around
  const allCosts = reports.flatMap((report) =>
    report.costs.toReversed().map((cost) => ({
      description: cost.description,
      category: normalizeCategory(cost.category),
      month: report.month,
      day: cost.date.day,
      sum: convert(cost)
    }))
  );
  // Keep only the newest ones
  return allCosts.slice(0, latestCostsCount);
}

/*
 * getHomeSummary
 * Calculates everything the Home screen shows, in one currency.
 * This is a pure function: it does not change the reports or the rates.
 * Parameters: reports - the reports that loadHome() returned.
 *             rates - a valid exchange rates object.
 *             currency - the currency of all the sums.
 * Returns: an object with the month and year, the totals, the tiles, the
 *          latest costs and the numbers of the year so far.
 */
export function getHomeSummary(reports, rates, currency) {
  /*
   * convert
   * Converts one cost to the currency of the screen.
   * Parameters: cost - a cost item of a report.
   * Returns: the converted sum (number, not rounded).
   */
  const convert = (cost) =>
    convertAmount(cost.sum, cost.currency, currency, rates);
  // The total of every month, in the same order as the reports
  const months = reports.map((report) => ({
    year: report.year,
    month: report.month,
    total: report.costs.reduce((sum, cost) => sum + convert(cost), 0)
  }));
  const [thisMonth, lastMonth] = months;

  // Months without any cost would make the average too small
  const yearMonths = months.filter(
    (month) => month.year === thisMonth.year && month.total > 0
  );
  const yearTotal = yearMonths.reduce((sum, month) => sum + month.total, 0);
  // The month with the largest total, or this month when all are empty
  const highestMonth = yearMonths.reduce(
    (highest, month) => (month.total > highest.total ? month : highest),
    thisMonth
  );
  // Everything the Home screen shows
  return {
    thisMonth: thisMonth,
    lastMonth: lastMonth,
    tiles: getTiles(getCategoryTotals(reports[0].costs, currency, rates)),
    latestCosts: getLatestCosts(reports, convert),
    // The numbers of the year so far
    yearTotal: yearTotal,
    averageMonth: yearTotal / Math.max(yearMonths.length, 1),
    highestMonth: highestMonth
  };
}
