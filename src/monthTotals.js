/*
 * monthTotals.js
 * The totals of the current month, for the Add Cost screen. They are
 * always in USD, the main currency of the site.
 */
import { getCategoryTotals } from './chartData.js';
import { db } from './db.js';
import { databaseName, databaseVersion } from './dbSettings.js';
import { currencies } from './rates.js';

/*
 * readMonthTotals
 * Reads the costs of this month, with the rates saved in the database.
 * Parameters: none.
 * Returns: an object with the exact total of the month, the
 *          categoryTotals and the exchange rates.
 * Throws: an Error when the stored data is corrupted.
 */
export function readMonthTotals() {
  const database = db.openCostsDB(databaseName, databaseVersion);
  const rates = database.getExchangeRates();
  const report = database.getReport(currencies[0]);
  const categoryTotals = getCategoryTotals(
    report.costs, currencies[0], rates
  );
  return {
    // Add up the exact sums; only the text on the screen is rounded
    total: categoryTotals.reduce((sum, item) => sum + item.sum, 0),
    categoryTotals: categoryTotals,
    rates: rates
  };
}
