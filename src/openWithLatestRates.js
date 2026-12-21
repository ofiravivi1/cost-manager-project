/*
 * openWithLatestRates.js
 * Opens the database with up to date exchange rates. The report and the
 * charts use it, so they always convert sums in the same way.
 */
import { db } from './db.js';
import { databaseName, databaseVersion } from './dbSettings.js';
import { fetchRates } from './rates.js';

/*
 * openWithLatestRates
 * Opens the database, gets the latest exchange rates from the server and
 * saves them in the database. When the rates cannot be loaded, the last
 * rates saved in the database are used, and a warning explains it.
 * Parameters: none.
 * Returns: a Promise that resolves to an object with the database and a
 *          warning text (an empty string when there is no warning).
 * Throws: an Error when the stored data is corrupted.
 */
export async function openWithLatestRates() {
  const database = db.openCostsDB(databaseName, databaseVersion);
  let ratesWarning = '';

  // The totals should use the server's rates, so they are updated first
  try {
    const rates = await fetchRates();
    database.setExchangeRates(rates);
  } catch (error) {
    // Without the server, the saved rates still work
    ratesWarning =
      `${error.message}. The total uses the last saved exchange rates.`;
  }
  return { database: database, ratesWarning: ratesWarning };
}
