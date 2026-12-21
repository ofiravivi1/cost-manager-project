/*
 * rates.js
 * Exchange rates module for the Cost Manager application.
 * It fetches the currency exchange rates from a URL (the URL saved by the
 * user in the settings, or the default URL of our deployed JSON file),
 * validates the response, and converts sums between the supported currencies.
 * The rates object format is: {"USD":1, "GBP":0.75, "EURO":0.86, "ILS":3.2}
 * where each value is the number of units of that currency per 1 USD.
 * The screens fetch the rates here and pass them to the database with
 * setExchangeRates(), so getReport() in db.js uses the latest rates.
 */

// The currencies the application supports
export const currencies = ['USD', 'ILS', 'GBP', 'EURO'];

// The default URL of the exchange rates JSON file we deployed on Netlify
export const defaultRatesUrl =
  'https://cost-manager-project.netlify.app/rates.json';

// The localStorage key that holds the rates URL the user chose in the settings
export const ratesUrlStorageKey = 'costManagerRatesUrl';

// How long to wait for the rates server before giving up (10 seconds)
export const ratesTimeoutMs = 10000;

/*
 * isSupportedCurrency
 * Checks whether a currency code is one of the supported currencies.
 * Parameters: currency - the currency code to check (for example 'ILS').
 * Returns: true if the currency is supported, otherwise false.
 */
export function isSupportedCurrency(currency) {
  return currencies.includes(currency);
}

/*
 * getRatesUrl
 * Returns the URL to fetch the exchange rates from.
 * If the user saved a URL in the settings (localStorage), that URL is used,
 * otherwise the default URL is used.
 * Parameters: none.
 * Returns: the rates URL as a string.
 */
export function getRatesUrl() {
  // Read the saved URL (null when nothing was saved)
  const savedUrl = window.localStorage.getItem(ratesUrlStorageKey);

  // Use the saved URL only when it is a non empty string
  if (typeof savedUrl === 'string' && savedUrl.trim() !== '') {
    return savedUrl.trim();
  }
  return defaultRatesUrl;
}

/*
 * saveRatesUrl
 * Saves the rates URL the user chose in the settings to localStorage.
 * Passing an empty string removes the saved URL, so the default URL is used.
 * Parameters: url - the URL to save.
 * Returns: nothing.
 */
export function saveRatesUrl(url) {
  const cleanUrl = String(url).trim();

  // An empty URL means "go back to the default URL"
  if (cleanUrl === '') {
    window.localStorage.removeItem(ratesUrlStorageKey);
    return;
  }
  window.localStorage.setItem(ratesUrlStorageKey, cleanUrl);
}

/*
 * validateRates
 * Checks that an object received from the server is a valid rates object:
 * it must have every supported currency, and each rate must be a positive
 * finite number. Rates given as numeric strings are converted to numbers.
 * Parameters: rawRates - the parsed JSON received from the server.
 * Returns: a new clean rates object with only the supported currencies.
 * Throws: an Error that explains what is wrong when the object is invalid.
 */
export function validateRates(rawRates) {
  // The response must be a plain object (not null and not an array)
  if (rawRates === null || typeof rawRates !== 'object' ||
      Array.isArray(rawRates)) {
    throw new Error('The exchange rates must be a JSON object');
  }

  const rates = {};

  // Check every supported currency and copy its rate as a number
  currencies.forEach((currency) => {
    // Every supported currency must appear in the server's answer
    if (!(currency in rawRates)) {
      throw new Error(`The exchange rate for ${currency} is missing`);
    }
    const rate = Number(rawRates[currency]);

    // A rate must be a real number greater than zero
    if (!Number.isFinite(rate) || rate <= 0) {
      throw new Error(
        `The exchange rate for ${currency} is not a positive number`
      );
    }
    // Keep the rate as a clean number
    rates[currency] = rate;
  });

  return rates;
}

/*
 * fetchRates
 * Fetches the exchange rates with the Fetch API and validates them.
 * Parameters: url - optional, the URL to fetch from. When it is not given,
 *             the URL from getRatesUrl() is used.
 * Returns: a Promise that resolves to a valid rates object.
 * Throws: an Error when the request fails, takes longer than
 *         ratesTimeoutMs, or the response is not valid.
 */
export async function fetchRates(url = getRatesUrl()) {
  let response;

  // Send the request (this fails on network errors or a blocked URL)
  try {
    // The signal stops the request when the server is too slow
    response = await fetch(url, {
      signal: AbortSignal.timeout(ratesTimeoutMs)
    });
  } catch (error) {
    // The browser names the error 'TimeoutError' when the time is up
    if (error.name === 'TimeoutError') {
      const seconds = String(ratesTimeoutMs / 1000);
      throw new Error(
        `The exchange rates URL did not answer within ${seconds} seconds`,
        { cause: error }
      );
    }
    // Say which URL failed, so the user can check it in the settings
    throw new Error(
      `Could not connect to the exchange rates URL: ${url}`,
      { cause: error }
    );
  }

  // The server must answer with a success status (200-299)
  if (!response.ok) {
    const status = String(response.status);
    throw new Error(`The exchange rates URL answered with status ${status}`);
  }

  let rawRates;

  // Parse the response body as JSON
  try {
    rawRates = await response.json();
  } catch (error) {
    // The answer arrived but it is not JSON (for example an HTML page)
    throw new Error(
      'The exchange rates URL did not return valid JSON',
      { cause: error }
    );
  }

  // Only a checked rates object leaves this function
  return validateRates(rawRates);
}

/*
 * convertAmount
 * Converts a sum of money from one currency to another.
 * The sum is converted first to USD (dividing by the source rate),
 * and then from USD to the target currency (multiplying by the target rate).
 * This is a pure function: it does not change anything outside of it.
 * Parameters: sum - the amount of money to convert.
 *             fromCurrency - the currency of the sum (for example 'USD').
 *             toCurrency - the currency to convert to (for example 'ILS').
 *             rates - a valid rates object (see validateRates).
 * Returns: the converted sum as a number (not rounded).
 * Throws: an Error when the sum, a currency or a rate is not valid.
 */
export function convertAmount(sum, fromCurrency, toCurrency, rates) {
  const amount = Number(sum);

  // The sum must be a real number
  if (!Number.isFinite(amount)) {
    throw new Error('The sum to convert must be a number');
  }

  // Both currencies must be supported
  if (!isSupportedCurrency(fromCurrency)) {
    throw new Error(`Unsupported currency: ${String(fromCurrency)}`);
  }
  if (!isSupportedCurrency(toCurrency)) {
    throw new Error(`Unsupported currency: ${String(toCurrency)}`);
  }

  // The rates object must contain both currencies
  if (rates === null || typeof rates !== 'object') {
    throw new Error('The exchange rates are missing');
  }
  const fromRate = Number(rates[fromCurrency]);
  const toRate = Number(rates[toCurrency]);

  // Both rates must be positive numbers to avoid dividing by zero
  if (!Number.isFinite(fromRate) || fromRate <= 0 ||
      !Number.isFinite(toRate) || toRate <= 0) {
    throw new Error('The exchange rates are not valid');
  }

  // No conversion is needed for the same currency
  if (fromCurrency === toCurrency) {
    return amount;
  }

  // Convert to USD first, then to the target currency
  const amountInUsd = amount / fromRate;
  return amountInUsd * toRate;
}
