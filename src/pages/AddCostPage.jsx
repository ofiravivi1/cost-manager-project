/*
 * AddCostPage.jsx
 * The Add Cost screen. The user fills in the sum, the currency, the
 * category and the description of a new cost item and saves it with
 * addCost() of db.js. The date is added automatically by db.js. A panel
 * at the side shows how the cost changes the totals of this month.
 */
import { useEffect, useState } from 'react';
// The MUI components this screen is built from
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import InputBase from '@mui/material/InputBase';
import Paper from '@mui/material/Paper';
// The buttons that choose the currency
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
// The parts of this screen
import AfterAddPanel from '../components/AfterAddPanel.jsx';
import CategoryPicker from '../components/CategoryPicker.jsx';
import Field from '../components/Field.jsx';
import PageTitle from '../components/PageTitle.jsx';
// Our own database, lists, money format and style
import { categories } from '../categories.js';
import { db } from '../db.js';
import { databaseName, databaseVersion } from '../dbSettings.js';
import { formatMoney } from '../formatMoney.js';
// The totals of the month and the exchange rates
import { readMonthTotals } from '../monthTotals.js';
import { openWithLatestRates } from '../openWithLatestRates.js';
import { currencies } from '../rates.js';
import { cardStyle, siteColors } from '../theme.js';

// A sum has up to 2 digits after the point, like 12, 9.99 or .5
const sumPattern = /^(\d+(\.\d{0,2})?|\.\d{1,2})$/;

// The values of an empty form: USD and the first category (Food)
const emptyForm = {
  sum: '',
  currency: currencies[0],
  category: categories[0].name,
  description: ''
};

/*
 * validateForm
 * Checks the values the user typed and finds the first problem.
 * Parameters: form - an object with sum, currency, category and
 *             description, as they appear in the form (strings).
 * Returns: an error message, or an empty string when the form is valid.
 */
function validateForm(form) {
  const sumText = form.sum.trim();
  // An empty sum gets its own, clearer message
  if (sumText === '') {
    return 'Please enter a sum.';
  }
  // Convert the text to a number explicitly; a negative or zero sum
  // gets a message about its value, not about its digits
  const sumNumber = Number(sumText);
  if (Number.isFinite(sumNumber) && sumNumber <= 0) {
    return 'Please enter a sum greater than 0.';
  }
  // The shape of the text must allow at most 2 digits after the point
  if (!sumPattern.test(sumText)) {
    return 'Please enter a sum with up to 2 digits after the point.';
  }
  // The category is always chosen, so only the description can be empty
  if (form.description.trim() === '') {
    return 'Please enter a description.';
  }
  return '';
}

/*
 * getTypedSum
 * Reads the sum while the user is still typing it.
 * Parameters: sumText - the text in the sum field.
 * Returns: the sum as a number, or 0 when it is not a valid sum yet.
 */
function getTypedSum(sumText) {
  const sumNumber = Number(sumText);
  return Number.isFinite(sumNumber) && sumNumber > 0 ? sumNumber : 0;
}

/*
 * tryReadMonthTotals
 * Reads the totals for the side panel. The panel is only an extra, so
 * when the data cannot be read the screen works without it.
 * Parameters: none.
 * Returns: the totals of this month, or null when they cannot be read.
 */
function tryReadMonthTotals() {
  try {
    return readMonthTotals();
  } catch {
    // Saving a cost explains the problem to the user
    return null;
  }
}

/*
 * AddCostPage
 * Draws the Add Cost form and saves a new cost item when it is sent.
 * Parameters: none.
 * Returns: the JSX of the screen.
 */
function AddCostPage() {
  // The current values of the form fields (all of them are strings)
  const [form, setForm] = useState(emptyForm);
  // The message under the form: { severity, text }, or null for none
  const [message, setMessage] = useState(null);
  // The totals of this month, for the panel at the side
  const [monthTotals, setMonthTotals] = useState(tryReadMonthTotals);

  // Get the latest exchange rates once, and calculate the totals again
  useEffect(() => {
    /*
     * updateRates
     * Saves the latest rates and reads the totals again.
     * Parameters: none.
     * Returns: a Promise that resolves when the update is over.
     */
    const updateRates = async () => {
      try {
        await openWithLatestRates();
        setMonthTotals(tryReadMonthTotals());
      } catch {
        // The panel keeps the totals it already has
      }
    };
    updateRates();
  }, []);

  /*
   * updateField
   * Saves a new value of one form field in the state.
   * Parameters: fieldName - the name of the field (for example 'sum').
   *             fieldValue - the new value of the field.
   * Returns: nothing.
   */
  const updateField = (fieldName, fieldValue) => {
    // Copy the old values and replace only the changed field
    setForm((oldForm) => ({ ...oldForm, [fieldName]: fieldValue }));
    // Hide the old message once the user starts typing again
    setMessage(null);
  };

  /*
   * handleSubmit
   * Validates the form and saves the cost item in the database.
   * Parameters: event - the submit event of the form.
   * Returns: nothing.
   */
  const handleSubmit = (event) => {
    // Stop the browser from reloading the page
    event.preventDefault();
    const errorText = validateForm(form);
    if (errorText !== '') {
      setMessage({ severity: 'error', text: errorText });
      return;
    }
    // Save the cost; db.js throws an Error when something is wrong
    try {
      const database = db.openCostsDB(databaseName, databaseVersion);
      // The sum is text in the form, so it is sent as a number
      const addedCost = database.addCost({
        sum: Number(form.sum),
        currency: form.currency,
        category: form.category,
        description: form.description.trim()
      });
      // The sum is written like in all the screens, for example $12.50
      const sumText = formatMoney(addedCost.sum, addedCost.currency);
      setMessage({
        severity: 'success',
        text: `Added ${sumText} to ${addedCost.category}.`
      });
      // Clear the text, but keep the currency and the category
      setForm({ ...form, sum: '', description: '' });
      setMonthTotals(tryReadMonthTotals());
    } catch (error) {
      setMessage({ severity: 'error', text: error.message });
    }
  };

  return (
    <>
      <PageTitle title='Add a cost'>
        Today&apos;s date is added automatically.
      </PageTitle>
      {/* The form and the panel are side by side on a wide screen */}
      <Box
        sx={{
          display: 'flex', flexWrap: 'wrap', alignItems: 'start',
          gap: 3, mt: 3.5
        }}
      >
        {/* noValidate: we check the values ourselves in validateForm */}
        <Paper
          component='form'
          onSubmit={handleSubmit}
          noValidate
          sx={{
            ...cardStyle, flex: '999 1 480px', minWidth: 0,
            display: 'flex', flexDirection: 'column', gap: 3.5
          }}
        >
          {/* The sum and the currency are on the same row */}
          <Box
            sx={{
              display: 'flex', flexWrap: 'wrap', alignItems: 'end',
              // A line under the sum, instead of a frame around it
              gap: 2.5, pb: 2, borderBottom: '2px solid #D5E1E1'
            }}
          >
            {/* The sum takes all the width that is left */}
            <Box sx={{ flex: '1 1 200px' }}>
              <Typography
                component='label'
                htmlFor='cost-sum'
                sx={{ fontSize: 15, fontWeight: 600 }}
              >
                Sum
              </Typography>
              {/* A large number; the check of the sum is ours */}
              <InputBase
                id='cost-sum'
                type='number'
                placeholder='0'
                fullWidth
                // The state keeps the sum as text while the user types
                value={form.sum}
                onChange={(event) => updateField('sum', event.target.value)}
                slotProps={{ input: { min: 0, step: 0.01 } }}
                // Large digits, without a frame around them
                sx={{
                  fontSize: 56, fontWeight: 500, lineHeight: 1.2,
                  '& input': { height: 'auto', p: 0 }
                }}
              />
            </Box>
            {/* The currency list comes from rates.js (4 currencies) */}
            <ToggleButtonGroup
              exclusive
              aria-label='Currency'
              value={form.currency}
              // A click on the chosen button gives null, so ignore it
              onChange={(event, newCurrency) => {
                if (newCurrency !== null) {
                  updateField('currency', newCurrency);
                }
              }}
              // All the buttons are inside one gray box
              sx={{
                gap: 0.5, p: 0.5, borderRadius: '14px',
                backgroundColor: siteColors.ground
              }}
            >
              {/* One button for every currency */}
              {currencies.map((currency) => (
                <ToggleButton
                  key={currency}
                  value={currency}
                  sx={{
                    minWidth: 58, height: 44, px: 1, fontSize: 15,
                    // Every button is round, also the middle ones
                    border: 0, '&&': { borderRadius: '10px' },
                    color: 'text.secondary',
                    // The chosen button is white
                    '&.Mui-selected, &.Mui-selected:hover': {
                      color: 'primary.main', backgroundColor: 'white'
                    }
                  }}
                >
                  {currency}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>

          {/* One button with an icon for every category */}
          <CategoryPicker
            selectedName={form.category}
            onSelect={(categoryName) =>
              updateField('category', categoryName)}
          />

          {/* A free text that describes the cost */}
          <Field
            id='cost-description'
            label='Description'
            // Shown only while the field is empty
            placeholder='What was it for?'
            value={form.description}
            onChange={(event) =>
              updateField('description', event.target.value)}
          />

          {/* The result of the last save, or the validation error */}
          {message !== null && (
            <Alert severity={message.severity}>{message.text}</Alert>
          )}

          {/* type='submit' sends the form, which calls handleSubmit */}
          <Button
            type='submit'
            variant='contained'
            // Keep the button on the left instead of full width
            sx={{ alignSelf: 'start', px: 4 }}
          >
            Add cost
          </Button>
        </Paper>

        {/* The panel, unless the saved costs cannot be read */}
        {monthTotals !== null && (
          <AfterAddPanel
            sum={getTypedSum(form.sum)}
            currency={form.currency}
            category={form.category}
            monthTotals={monthTotals}
          />
        )}
      </Box>
    </>
  );
}

export default AddCostPage;
