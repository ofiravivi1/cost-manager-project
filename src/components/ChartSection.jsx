/*
 * ChartSection.jsx
 * One section of the Charts screen: a form with the choices of the user
 * and, below it, the chart or a message. Both charts use this component,
 * so they look and behave in the same way.
 */
import { useState } from 'react';
// The MUI components this section is built from
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
// The lists of the months and the currencies the user can choose
import { monthNames } from '../monthNames.js';
import { currencies } from '../rates.js';

/*
 * ChartSection
 * Draws the form and shows the chart after the button is clicked.
 * Parameters (props):
 *   id - a unique text, used for the ids of the form fields.
 *   title, description - the texts at the top of the section.
 *   buttonText - the text of the button that shows the chart.
 *   emptyText - the message when there are no costs to show.
 *   hasMonth - true when the user also chooses a month.
 *   loadChart - async function that gets the choices (currency, year and
 *               month) and returns the chart object.
 *   ChartComponent - the component that draws the chart object.
 * Returns: the JSX of the section.
 */
function ChartSection({
  id, title, description, buttonText, emptyText, hasMonth, loadChart,
  ChartComponent
}) {
  // The choices of the user; the form starts with the current month
  const [month, setMonth] = useState(() => new Date().getMonth() + 1);
  const [year, setYear] = useState(() => String(new Date().getFullYear()));
  const [currency, setCurrency] = useState(currencies[0]);

  // The chart that is shown now (null before the first chart)
  const [chart, setChart] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  /*
   * clearChart
   * Hides the chart and the error, so the screen never shows a chart
   * that does not match the current choices.
   * Parameters: none.
   * Returns: nothing.
   */
  const clearChart = () => {
    setChart(null);
    setErrorMessage('');
  };

  /*
   * handleSubmit
   * Loads the chart the user asked for and shows it.
   * Parameters: event - the submit event of the form.
   * Returns: a Promise that resolves when the chart or error is shown.
   */
  const handleSubmit = async (event) => {
    // Stop the browser from reloading the page
    event.preventDefault();
    setIsLoading(true);
    clearChart();

    // Show the chart, or explain to the user what went wrong
    try {
      setChart(await loadChart({ currency, year: Number(year), month }));
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      // The button works again, also after an error
      setIsLoading(false);
    }
  };

  return (
    <Paper component='section' variant='outlined' sx={{ p: 3 }}>
      {/* The title of the section and a short explanation */}
      <Typography variant='h5' component='h2'>{title}</Typography>
      <Typography sx={{ color: 'text.secondary', mb: 3 }}>
        {description}
      </Typography>

      {/* All the choices are in one row, and wrap on a narrow screen */}
      <Box
        component='form'
        onSubmit={handleSubmit}
        sx={{
          display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2
        }}
      >
        {/* The month, only for a chart of one month */}
        {hasMonth && (
          <TextField
            select
            id={`${id}-month`}
            label='Month'
            value={month}
            disabled={isLoading}
            // A new choice hides the old chart
            onChange={(event) => {
              setMonth(Number(event.target.value));
              clearChart();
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
        )}
        {/* The browser accepts only a whole, positive year */}
        <TextField
          required
          id={`${id}-year`}
          type='number'
          label='Year'
          value={year}
          disabled={isLoading}
          // Kept as text while typing, converted to a number on submit
          onChange={(event) => {
            setYear(event.target.value);
            clearChart();
          }}
          // Only whole numbers from 1 and up
          slotProps={{ htmlInput: { min: 1, step: 1 } }}
          sx={{ width: 120 }}
        />
        {/* The currency of all the sums in the chart */}
        <TextField
          select
          id={`${id}-currency`}
          label='Currency'
          value={currency}
          disabled={isLoading}
          // A new currency hides the chart that used the old one
          onChange={(event) => {
            setCurrency(event.target.value);
            clearChart();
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
        {/* Disabled while loading, so only one chart loads at a time */}
        <Button type='submit' variant='contained' disabled={isLoading}>
          {isLoading ? 'Loading...' : buttonText}
        </Button>
      </Box>

      {/* The messages and the chart, one below the other */}
      <Stack spacing={2} sx={{ mt: 3 }}>
        {/* An explanation, until the user asks for a chart */}
        {chart === null && errorMessage === '' && !isLoading && (
          <Alert severity='info'>
            {`Choose the filters and click ${buttonText}.`}
          </Alert>
        )}

        {/* The error message, only when something went wrong */}
        {errorMessage !== '' && (
          <Alert severity='error'>{errorMessage}</Alert>
        )}

        {/* The chart, titled with the time it belongs to */}
        {chart !== null && (
          <>
            {/* A warning when the saved rates were used */}
            {chart.ratesWarning !== '' && (
              <Alert severity='warning'>{chart.ratesWarning}</Alert>
            )}
            <Typography variant='h6' component='h3'>
              {chart.title}
            </Typography>
            {/* Without costs there is a message instead of a chart */}
            {chart.isEmpty ? (
              <Alert severity='info'>{emptyText}</Alert>
            ) : (
              <ChartComponent chart={chart} />
            )}
          </>
        )}
      </Stack>
    </Paper>
  );
}

export default ChartSection;
