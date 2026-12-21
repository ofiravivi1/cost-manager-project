/*
 * db.js (vanilla version)
 * A small library that wraps the browser's Local Storage. It lets the
 * Cost Manager application save cost items and build monthly reports.
 * Adding this file with a <script> element adds one property, "db",
 * to the global object. Nothing else is added to the global scope.
 */
(function (globalObject) {
  'use strict';

  // The four currencies the application supports
  const supportedCurrencies = ['USD', 'ILS', 'GBP', 'EURO'];

  // Rates used until the application saves rates it got from the server.
  // Each value says how much of that currency equals 1 USD.
  const defaultExchangeRates = { USD: 1, GBP: 0.75, EURO: 0.86, ILS: 3.2 };

  // Prefix for the Local Storage key of every database
  const storageKeyPrefix = 'costs-db-';

  /*
   * isSupportedCurrency
   * Checks whether a currency symbol is one of the supported currencies.
   * Parameters: currency - the currency symbol to check (for example 'ILS').
   * Returns: true if the currency is supported, otherwise false.
   */
  function isSupportedCurrency(currency) {
    return supportedCurrencies.includes(currency);
  }

  /*
   * isNonEmptyString
   * Checks whether an input is a string with at least one visible character.
   * Parameters: input - the input to check (for example, a category).
   * Returns: true if the input is a non-empty string, otherwise false.
   */
  function isNonEmptyString(input) {
    return typeof input === 'string' && input.trim() !== '';
  }

  /*
   * validateCurrency
   * Makes sure a currency symbol is one of the supported currencies.
   * Parameters: currency - the currency symbol to check.
   * Returns: nothing.
   * Throws: an Error when the currency is not supported.
   */
  function validateCurrency(currency) {
    // Stop here when the currency is not one of the four we support
    if (!isSupportedCurrency(currency)) {
      throw new Error(`Unsupported currency: ${String(currency)}`);
    }
  }

  /*
   * validateCost
   * Validates a cost item that comes from the outside (the user or a test)
   * and returns a clean copy with only the four expected properties.
   * Checking the data here, at the entry point, means the rest of the
   * library can trust that every stored cost item has the right types.
   * Parameters: cost - an object with sum, currency, category and
   *             description.
   * Returns: a new cost object with the four checked properties.
   * Throws: an Error that explains which property is not valid.
   */
  function validateCost(cost) {
    // The cost item must be a plain object
    if (typeof cost !== 'object' || cost === null) {
      throw new Error('A cost item must be an object');
    }
    // The sum must be a positive number
    if (typeof cost.sum !== 'number' || !Number.isFinite(cost.sum) ||
        cost.sum <= 0) {
      throw new Error('The sum must be a positive number');
    }
    validateCurrency(cost.currency);
    // The category must be a non-empty string
    if (!isNonEmptyString(cost.category)) {
      throw new Error('The category must be a non-empty string');
    }
    // The description must be a string (it may be empty)
    if (typeof cost.description !== 'string') {
      throw new Error('The description must be a string');
    }
    // Return a copy so later changes to the input do not affect our data
    return {
      sum: cost.sum,
      currency: cost.currency,
      category: cost.category.trim(),
      description: cost.description.trim()
    };
  }

  /*
   * validateExchangeRates
   * Checks that a rates object holds a positive number for each
   * supported currency.
   * Parameters: rates - the exchange rates object to check.
   * Returns: nothing.
   * Throws: an Error when the object or one of its rates is not valid.
   */
  function validateExchangeRates(rates) {
    if (typeof rates !== 'object' || rates === null) {
      throw new Error('The exchange rates must be an object');
    }
    // Every supported currency needs a positive numeric rate
    supportedCurrencies.forEach((currency) => {
      const rate = rates[currency];
      if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) {
        throw new Error(`Missing or invalid exchange rate for ${currency}`);
      }
    });
  }

  /*
   * convertSum
   * Converts a sum from one currency to another.
   * Every rate says how much of a currency equals 1 USD, so we first
   * divide by the source rate (getting USD) and then multiply by the
   * target rate. For example, with GBP 0.75, 120 GBP = 160 USD.
   * Parameters: sum - the amount of money to convert.
   *             fromCurrency - the currency of the sum.
   *             toCurrency - the currency to convert to.
   *             rates - a valid exchange rates object.
   * Returns: the converted sum as a number (not rounded).
   */
  function convertSum(sum, fromCurrency, toCurrency, rates) {
    const sumInUsd = sum / rates[fromCurrency];
    return sumInUsd * rates[toCurrency];
  }

  /*
   * roundToCents
   * Rounds an amount of money to two digits after the decimal point.
   * Parameters: amount - the number to round.
   * Returns: the rounded number.
   */
  function roundToCents(amount) {
    // Move the point two places, round, and move it back
    return Math.round(amount * 100) / 100;
  }

  /*
   * getCurrentDate
   * Returns today's date split into its parts.
   * Parameters: none.
   * Returns: an object with year, month (1-12) and day.
   */
  function getCurrentDate() {
    const now = new Date();
    // JavaScript counts months from 0, so we add 1 to get 1-12
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate()
    };
  }

  /*
   * validateRecord
   * Checks that a stored database record has a list of cost items and
   * valid exchange rates.
   * Parameters: record - the record that was read from Local Storage.
   * Returns: nothing.
   * Throws: an Error when a part of the record is missing or not valid.
   */
  function validateRecord(record) {
    // The record must be an object that holds an array of cost items
    if (typeof record !== 'object' || record === null ||
        !Array.isArray(record.costs)) {
      throw new Error('The list of cost items is missing');
    }
    validateExchangeRates(record.exchangeRates);
  }

  /*
   * readRecord
   * Reads a database record from Local Storage.
   * Parameters: storageKey - the Local Storage key of the database.
   * Returns: the record object, or null when it does not exist.
   * Throws: an Error when the stored text is not a valid database record.
   */
  function readRecord(storageKey) {
    const storedText = globalObject.localStorage.getItem(storageKey);
    // A missing key means the database was never created
    if (storedText === null) {
      return null;
    }
    // Stored data that cannot be used is reported as an error
    try {
      const record = JSON.parse(storedText);
      // Make sure the costs and the rates are really there
      validateRecord(record);
      return record;
    } catch (error) {
      throw new Error('The stored data is corrupted', { cause: error });
    }
  }

  /*
   * readExistingRecord
   * Reads the record of a database that was already opened. The record can
   * be missing if the user cleared the browser's data in the meantime.
   * Parameters: storageKey - the Local Storage key of the database.
   * Returns: the record object.
   * Throws: an Error when the record does not exist anymore.
   */
  function readExistingRecord(storageKey) {
    const record = readRecord(storageKey);
    // Explain the problem instead of failing later with an unclear error
    if (record === null) {
      throw new Error('The database was deleted, please open it again');
    }
    return record;
  }

  /*
   * writeRecord
   * Writes a database record to Local Storage as JSON text.
   * Parameters: storageKey - the Local Storage key of the database.
   *             record - the record object to save.
   * Returns: nothing.
   */
  function writeRecord(storageKey, record) {
    globalObject.localStorage.setItem(storageKey, JSON.stringify(record));
  }

  /*
   * createEmptyRecord
   * Creates the record of a new, empty database.
   * Parameters: databaseVersion - the version number of the database.
   * Returns: a record with the version, the default rates and no costs.
   */
  function createEmptyRecord(databaseVersion) {
    return {
      version: databaseVersion,
      exchangeRates: { ...defaultExchangeRates },
      costs: []
    };
  }

  /*
   * CostsDatabase
   * Represents one opened database. The object keeps only the database
   * name, version and storage key; the data itself always lives in
   * Local Storage, so every method reads the latest saved state.
   * Parameters: databaseName - the name of the database.
   *             databaseVersion - the version number of the database.
   */
  function CostsDatabase(databaseName, databaseVersion) {
    this.name = databaseName;
    this.version = databaseVersion;
    this.storageKey = `${storageKeyPrefix}${databaseName}`;
  }

  /*
   * addCost
   * Adds a new cost item to the database, dated today.
   * Parameters: cost - an object with sum (number), currency (string),
   *             category (string) and description (string).
   * Returns: a new object with the four properties of the added item.
   * Throws: an Error when the cost item is not valid.
   */
  CostsDatabase.prototype.addCost =
    function (cost) {
      const cleanCost = validateCost(cost);
      const record = readExistingRecord(this.storageKey);
      // The date of every cost item is the date on which it was added
      const storedCost = { ...cleanCost, date: getCurrentDate() };
      record.costs.push(storedCost);
      writeRecord(this.storageKey, record);
      // Return only the four properties the specification lists
      return { ...cleanCost };
    };

  /*
   * getReport
   * Builds a detailed report for one month in one currency.
   * When the year and the month are not passed, the report is built for
   * the current month. Every cost item keeps its original currency in
   * the report, and only the total is converted to the requested currency.
   * Parameters: currency - the currency of the total (for example 'USD').
   *             year - optional, the year of the report.
   *             month - optional, the month of the report (1-12).
   * Returns: an object with year, month, costs and total.
   * Throws: an Error when the currency, the year or the month is not valid.
   */
  CostsDatabase.prototype.getReport =
    function (currency, year, month) {
      validateCurrency(currency);
      const today = getCurrentDate();
      // Use the current year and month for values that were not passed
      const reportYear = year === undefined ? today.year : Number(year);
      const reportMonth = month === undefined ? today.month : Number(month);
      // An empty year becomes 0, so 0 is rejected as well
      if (!Number.isInteger(reportYear) || reportYear < 1) {
        throw new Error('The year must be a positive whole number');
      }
      // Months are numbered 1 (January) to 12 (December)
      if (!Number.isInteger(reportMonth) || reportMonth < 1 ||
          reportMonth > 12) {
        throw new Error('The month must be a whole number from 1 to 12');
      }
      const record = readExistingRecord(this.storageKey);
      // Keep only the cost items of the requested month
      const monthCosts = record.costs.filter(
        (cost) => cost.date.year === reportYear &&
          cost.date.month === reportMonth
      );
      // In the report, every item's date holds only the day of the month
      const reportCosts = monthCosts.map((cost) => ({
        sum: cost.sum,
        currency: cost.currency,
        category: cost.category,
        description: cost.description,
        date: { day: cost.date.day }
      }));
      // Add up all the sums after converting them to the report currency
      const totalSum = monthCosts.reduce(
        (total, cost) => total + convertSum(
          cost.sum, cost.currency, currency, record.exchangeRates
        ),
        0
      );
      // The report object, shaped like the example in the requirements
      return {
        year: reportYear,
        month: reportMonth,
        costs: reportCosts,
        total: { currency: currency, sum: roundToCents(totalSum) }
      };
    };

  /*
   * setExchangeRates
   * Saves exchange rates (for example, rates fetched from the server)
   * so that later reports use them.
   * Parameters: rates - an object with a positive rate for each currency.
   * Returns: nothing.
   * Throws: an Error when the rates are not valid.
   */
  CostsDatabase.prototype.setExchangeRates =
    function (rates) {
      validateExchangeRates(rates);
      const record = readExistingRecord(this.storageKey);
      // Keep only the four supported currencies
      record.exchangeRates = {
        USD: rates.USD,
        ILS: rates.ILS,
        GBP: rates.GBP,
        EURO: rates.EURO
      };
      // Save the new rates so the next reports use them
      writeRecord(this.storageKey, record);
    };

  /*
   * getExchangeRates
   * Returns the exchange rates the database currently uses.
   * Parameters: none.
   * Returns: a copy of the exchange rates object.
   */
  CostsDatabase.prototype.getExchangeRates =
    function () {
      const record = readExistingRecord(this.storageKey);
      return { ...record.exchangeRates };
    };

  /*
   * openCostsDB
   * Opens a database (and creates it if it does not exist yet) and
   * returns an object that represents it. When the database exists with
   * an older version number, the stored version is updated.
   * Parameters: databaseName - the name of the database (string).
   *             databaseVersion - the version number (positive integer).
   * Returns: an object that represents the database.
   * Throws: an Error when the name or the version is not valid.
   */
  function openCostsDB(databaseName, databaseVersion) {
    if (!isNonEmptyString(databaseName)) {
      throw new Error('The database name must be a non-empty string');
    }
    // The version must be a positive whole number
    if (!Number.isInteger(databaseVersion) || databaseVersion < 1) {
      throw new Error('The database version must be a positive whole number');
    }
    const database = new CostsDatabase(databaseName, databaseVersion);
    const record = readRecord(database.storageKey);
    // Create the database the first time it is opened
    if (record === null) {
      writeRecord(database.storageKey, createEmptyRecord(databaseVersion));
    } else if (record.version < databaseVersion) {
      // The database exists with an older version, so update its version
      record.version = databaseVersion;
      writeRecord(database.storageKey, record);
    }
    return database;
  }

  // The only property this library adds to the global object
  globalObject.db = {
    openCostsDB: openCostsDB
  };
})(globalThis);
