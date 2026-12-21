/*
 * AddCostPage.jsx
 * The Add Cost screen. The user fills in the sum, the currency, the
 * category and the description of a new cost item and saves it with
 * addCost() of db.js. The date is added automatically by db.js.
 */
import { useState } from 'react';
// The MUI components this screen is built from
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Autocomplete from '@mui/material/Autocomplete';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
// Our own database, currency list, settings and money format
import { db } from '../db.js';
import { currencies } from '../rates.js';
import { databaseName, databaseVersion } from '../dbSettings.js';
import { formatMoney } from '../formatMoney.js';

// Category suggestions; the user can also type any other category
const categorySuggestions = [
  'Food', 'Transport', 'Housing', 'Bills', 'Health',
  'Education', 'Entertainment', 'Shopping', 'Other'
];

// A sum has up to 2 digits after the point, like 12, 9.99 or .5
const sumPattern = /^(\d+(\.\d{0,2})?|\.\d{1,2})$/;

// The values of an empty form (the currency starts as USD)
const emptyForm = {
  sum: '',
  currency: 'USD',
  category: '',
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
  // The category and the description must not be empty
  if (form.category.trim() === '') {
    return 'Please enter a category.';
  }
  if (form.description.trim() === '') {
    return 'Please enter a description.';
  }
  return '';
}

/*
 * normalizeCategory
 * Writes every category in the same way: first letter upper case and
 * the rest lower case. So 'FOOD', 'food' and 'Food' all become 'Food',
 * and the charts show one category instead of three.
 * Parameters: categoryText - the category the user typed or chose.
 * Returns: the category in its uniform spelling.
 */
function normalizeCategory(categoryText) {
  const trimmedText = categoryText.trim();
  // Upper case for the first letter, lower case for all the others
  const firstLetter = trimmedText.charAt(0).toUpperCase();
  return `${firstLetter}${trimmedText.slice(1).toLowerCase()}`;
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
      // The sum is sent as a number and the category in one spelling
      const addedCost = database.addCost({
        sum: Number(form.sum),
        currency: form.currency,
        category: normalizeCategory(form.category),
        description: form.description.trim()
      });
      // Two digits after the point, like the report (12.50 USD)
      const sumText = formatMoney(addedCost.sum, addedCost.currency);
      setMessage({ severity: 'success', text: `Cost added: ${sumText}` });
      // Clear the form, but keep the chosen currency for the next cost
      setForm({ ...emptyForm, currency: form.currency });
    } catch (error) {
      setMessage({ severity: 'error', text: error.message });
    }
  };

  return (
    <Stack spacing={3}>
      {/* The title of the screen and a short explanation */}
      <div>
        <Typography variant='h4' component='h1'>
          Add Cost
        </Typography>
        <Typography sx={{ color: 'text.secondary' }}>
          Enter a new cost item. Today&apos;s date is added automatically.
        </Typography>
      </div>

      {/* noValidate: we check the values ourselves in validateForm */}
      <Paper
        component='form'
        variant='outlined'
        onSubmit={handleSubmit}
        noValidate
        sx={{ p: 3 }}
      >
        <Stack spacing={2}>
          {/* The sum and the currency are on the same row */}
          <Stack direction='row' spacing={2}>
            {/* The browser shows number arrows; the check is ours */}
            <TextField
              label='Sum'
              type='number'
              value={form.sum}
              onChange={(event) => updateField('sum', event.target.value)}
              slotProps={{ htmlInput: { min: 0, step: 0.01 } }}
              required
              fullWidth
            />
            {/* The currency list comes from rates.js (USD, ILS, GBP, EURO) */}
            <TextField
              select
              label='Currency'
              value={form.currency}
              onChange={(event) =>
                updateField('currency', event.target.value)}
              sx={{ minWidth: 140 }}
            >
              {/* One option for every supported currency */}
              {currencies.map((currency) => (
                <MenuItem key={currency} value={currency}>
                  {currency}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          {/* freeSolo lets the user type a category that is not listed.
              Both the chosen value and the typed text come from the
              state, so clearing the form clears the chosen category too */}
          <Autocomplete
            freeSolo
            options={categorySuggestions}
            value={form.category === '' ? null : form.category}
            onChange={(event, newCategory) =>
              updateField('category', newCategory ?? '')}
            // The text in the box, also while the user is typing
            inputValue={form.category}
            onInputChange={(event, newText) =>
              updateField('category', newText)}
            renderInput={(params) => (
              <TextField {...params} label='Category' required />
            )}
          />

          {/* A longer free text that describes the cost */}
          <TextField
            label='Description'
            value={form.description}
            onChange={(event) =>
              updateField('description', event.target.value)}
            // Two rows at least, and it grows with the text
            multiline
            minRows={2}
            required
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
            sx={{ alignSelf: 'start' }}
          >
            Add Cost
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
}

export default AddCostPage;
