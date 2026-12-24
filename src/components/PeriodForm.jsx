/*
 * PeriodForm.jsx
 * The form above the report and above each chart. The user chooses a
 * month, a year and a currency. A date in the future cannot be chosen.
 */
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
// The label with its field, and the rules about the dates
import Field from './Field.jsx';
import { monthNames } from '../monthNames.js';
import {
  getCurrentPeriod, getPeriodError, isFuturePeriod
} from '../period.js';
import { currencies } from '../rates.js';

// The options of the currency list
const currencyOptions = currencies.map(
  (currency) => ({ value: currency, label: currency })
);

/*
 * PeriodForm
 * Draws the form and checks that the date is not in the future.
 * Parameters (props):
 *   id - a unique text, used for the ids of the fields.
 *   hasMonth - true when the user also chooses a month.
 *   buttonText - the text of the button.
 *   loader - the object that usePeriodLoader() returns.
 * Returns: the JSX of the form.
 */
function PeriodForm({ id, hasMonth, buttonText, loader }) {
  const { choices, updateChoice, submit, isLoading } = loader;
  const today = getCurrentPeriod();
  // The message changes while typing, so the mistake is seen at once
  const periodError = getPeriodError(
    choices.year, hasMonth ? choices.month : null, today
  );

  // Months that have not started yet are gray and cannot be chosen
  const monthOptions = monthNames.map((monthName, index) => ({
    value: index + 1,
    label: monthName,
    isDisabled: Number(choices.year) === today.year &&
      isFuturePeriod(today.year, index + 1, today)
  }));

  /*
   * handleSubmit
   * Asks for the new period, unless there is a mistake in the form.
   * Parameters: event - the submit event of the form.
   * Returns: nothing.
   */
  const handleSubmit = (event) => {
    // Stop the browser from reloading the page
    event.preventDefault();
    if (periodError === '') {
      submit();
    }
  };

  return (
    // noValidate: we show our own message instead of the browser's
    <Box component='form' onSubmit={handleSubmit} noValidate>
      {/* All the choices are in one row, and wrap on a narrow screen */}
      <Box
        sx={{
          display: 'flex', flexWrap: 'wrap', alignItems: 'end', gap: 1.75
        }}
      >
        {/* The month, only when a single month is shown */}
        {hasMonth && (
          <Field
            id={`${id}-month`}
            label='Month'
            width={160}
            // The 12 months; the future ones are disabled
            options={monthOptions}
            value={choices.month}
            disabled={isLoading}
            // The list gives text, so convert it to a number
            onChange={(event) =>
              updateChoice('month', Number(event.target.value))}
          />
        )}
        {/* The arrows of the field stop at the current year (max) */}
        <Field
          id={`${id}-year`}
          label='Year'
          width={104}
          type='number'
          value={choices.year}
          disabled={isLoading}
          // A red frame marks a wrong date
          error={periodError !== ''}
          inputProps={{
            min: 1, max: today.year, step: 1,
            // Screen readers read the message together with the field
            'aria-describedby': `${id}-error`
          }}
          onChange={(event) => updateChoice('year', event.target.value)}
        />
        {/* The currency that all the sums are converted to */}
        <Field
          id={`${id}-currency`}
          label='Currency'
          width={110}
          // The four supported currencies
          options={currencyOptions}
          value={choices.currency}
          disabled={isLoading}
          onChange={(event) =>
            updateChoice('currency', event.target.value)}
        />
        {/* Disabled while loading, so only one request runs at a time */}
        <Button type='submit' variant='contained' disabled={isLoading}>
          {buttonText}
        </Button>
      </Box>
      {/* The message about a wrong date, empty when all is well */}
      <Typography
        id={`${id}-error`}
        role='alert'
        sx={{
          color: 'error.main', fontSize: 15, fontWeight: 500,
          mt: periodError === '' ? 0 : 1.5,
          // A long message must not make the form wider
          width: 0, minWidth: '100%'
        }}
      >
        {periodError}
      </Typography>
    </Box>
  );
}

export default PeriodForm;
