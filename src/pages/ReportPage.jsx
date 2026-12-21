/*
 * ReportPage.jsx
 * The Monthly Report screen. The user chooses a month, a year and a
 * currency, and gets the list of that month's costs with their total.
 */
import { useState } from 'react';
// The MUI components this screen is built from
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
// Our own table, database and exchange rates modules
import ReportTable from '../components/ReportTable.jsx';
import { db } from '../db.js';
import { currencies, fetchRates } from '../rates.js';
import { databaseName, databaseVersion } from '../dbSettings.js';

// The names of the months; January is first, so month 1 is at index 0
const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'
];

/*
 * loadReport
 * Gets the latest exchange rates from the server, saves them in the
 * database and builds the report with them. When the rates cannot be
 * loaded, the report is built with the last rates saved in the database,
 * and a warning explains it.
 * Parameters: currency - the currency of the total (for example 'USD').
 *             year - the year of the report (number).
 *             month - the month of the report (1-12).
 * Returns: a Promise that resolves to an object with the report and a
 *          warning text (an empty string when there is no warning).
 * Throws: an Error when the year or the stored data are bad.
 */
async function loadReport(currency, year, month) {
  const database = db.openCostsDB(databaseName, databaseVersion);
  let ratesWarning = '';

  // The total should use the server's rates, so they are updated first
  try {
    const rates = await fetchRates();
    database.setExchangeRates(rates);
  } catch (error) {
    // Without the server, the report still works with the saved rates
    ratesWarning =
      `${error.message}. The total uses the last saved exchange rates.`;
  }
  return {
    report: database.getReport(currency, year, month),
    ratesWarning: ratesWarning
  };
}

/*
 * ReportPage
 * Draws the Monthly Report screen: the form with the three choices and,
 * after the button is clicked, the report or an error message.
 * Parameters: none.
 * Returns: the JSX of the screen.
 */
function ReportPage() {
  // The choices of the user; the form starts with the current month
  const [month, setMonth] = useState(() => new Date().getMonth() + 1);
  const [year, setYear] = useState(() => String(new Date().getFullYear()));
  const [currency, setCurrency] = useState(currencies[0]);

  // The report that is shown now (null before the first report)
  const [report, setReport] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [ratesWarning, setRatesWarning] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  /*
   * clearReport
   * Hides the report and the messages, so the screen never shows a
   * report that does not match the current choices.
   * Parameters: none.
   * Returns: nothing.
   */
  const clearReport = () => {
    setReport(null);
    setErrorMessage('');
    setRatesWarning('');
  };

  /*
   * handleSubmit
   * Builds the report the user asked for and shows it.
   * Parameters: event - the submit event of the form.
   * Returns: a Promise that resolves when the report or error is shown.
   */
  const handleSubmit = async (event) => {
    // Stop the browser from reloading the page
    event.preventDefault();
    setIsLoading(true);
    clearReport();

    // Show the report, or explain to the user what went wrong
    try {
      const loadedReport = await loadReport(currency, Number(year), month);
      setReport(loadedReport.report);
      setRatesWarning(loadedReport.ratesWarning);
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      // The button works again, also after an error
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* The title of the screen and a short explanation */}
      <Typography variant='h4' component='h1' gutterBottom>
        Monthly Report
      </Typography>
      <Typography sx={{ mb: 3 }}>
        Choose a month, a year and a currency to see the costs.
      </Typography>
      {/* The form where the user chooses what to show */}
      <Paper
        component='form'
        variant='outlined'
        onSubmit={handleSubmit}
        sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, p: 3, mb: 4 }}
      >
        {/* The month, chosen by its name */}
        <TextField
          select
          id='report-month'
          label='Month'
          value={month}
          // Locked while a report is loading
          disabled={isLoading}
          // The menu gives the number of the month; the old report is hidden
          onChange={(event) => {
            setMonth(Number(event.target.value));
            clearReport();
          }}
          sx={{ minWidth: 150 }}
        >
          {/* The value of every month is its number, from 1 to 12 */}
          {monthNames.map((monthName, index) => (
            <MenuItem key={monthName} value={index + 1}>
              {monthName}
            </MenuItem>
          ))}
        </TextField>
        {/* The browser accepts only a whole, positive year */}
        <TextField
          required
          id='report-year'
          type='number'
          label='Year'
          value={year}
          disabled={isLoading}
          // Kept as text while typing, converted to a number on submit
          onChange={(event) => {
            setYear(event.target.value);
            clearReport();
          }}
          slotProps={{ htmlInput: { min: 1, step: 1 } }}
          sx={{ width: 120 }}
        />
        {/* The currency of the total */}
        <TextField
          select
          id='report-currency'
          label='Currency'
          value={currency}
          disabled={isLoading}
          // A new currency hides the report that used the old one
          onChange={(event) => {
            setCurrency(event.target.value);
            clearReport();
          }}
          sx={{ minWidth: 120 }}
        >
          {/* One option for every supported currency */}
          {currencies.map((currencyOption) => (
            <MenuItem key={currencyOption} value={currencyOption}>
              {currencyOption}
            </MenuItem>
          ))}
        </TextField>
        {/* Disabled while loading, so only one report loads at a time */}
        <Button type='submit' variant='contained' disabled={isLoading}>
          {isLoading ? 'Loading...' : 'Show Report'}
        </Button>
      </Paper>

      {/* An explanation, until the user asks for the first report */}
      {report === null && errorMessage === '' && !isLoading && (
        <Alert severity='info'>
          Click Show Report to see the costs of the chosen month.
        </Alert>
      )}

      {/* The error message, only when something went wrong */}
      {errorMessage !== '' && <Alert severity='error'>{errorMessage}</Alert>}

      {/* A warning when the saved rates were used instead of the server's */}
      {ratesWarning !== '' && (
        <Alert severity='warning' sx={{ mb: 2 }}>{ratesWarning}</Alert>
      )}

      {/* The report, titled with the month and the year it belongs to */}
      {report !== null && (
        <>
          <Typography variant='h5' component='h2' gutterBottom>
            {`${monthNames[report.month - 1]} ${String(report.year)}`}
          </Typography>
          {/* A month without costs gets a message instead of a table */}
          {report.costs.length === 0 ? (
            <Alert severity='info'>There are no costs in this month.</Alert>
          ) : (
            // The list of the costs, with the total in the last row
            <ReportTable costs={report.costs} total={report.total} />
          )}
        </>
      )}
    </>
  );
}

export default ReportPage;
