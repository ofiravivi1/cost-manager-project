/*
 * dbSettings.js
 * The name and the version of the database the application works with.
 * Every screen that opens the database imports these two values, so all
 * the screens always read and write the same data, for example:
 * const database = db.openCostsDB(databaseName, databaseVersion);
 */

// The name of the database (the same name the lecturer's test uses)
export const databaseName = 'costsdb';

// The version number of the database
export const databaseVersion = 1;
