/*
 * HomeHeader.jsx
 * The top of the Home screen: how much was spent this month, compared to
 * the last month, the list of the currencies and the Add cost button.
 */
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Field from './Field.jsx';
import { formatMoney } from '../formatMoney.js';
import { monthNames } from '../monthNames.js';
import { currencies } from '../rates.js';

// The options of the currency list
const currencyOptions = currencies.map(
  (currency) => ({ value: currency, label: currency })
);

/*
 * getComparison
 * Compares this month to the month before it.
 * Parameters: thisMonth, lastMonth - objects with month and total.
 *             currency - the currency of the totals.
 * Returns: a short sentence, for example '$128 more than November'.
 */
function getComparison(thisMonth, lastMonth, currency) {
  const lastMonthName = monthNames[lastMonth.month - 1];
  // Without costs in the last month there is nothing to compare to
  if (lastMonth.total === 0) {
    return `No costs in ${lastMonthName}`;
  }
  const difference = thisMonth.total - lastMonth.total;
  // Less than half a cent is written as 0, so it is not a difference
  if (Math.abs(difference) < 0.005) {
    return `The same as ${lastMonthName}`;
  }
  // The number is always positive, and the word tells the direction
  const differenceText = formatMoney(Math.abs(difference), currency);
  const directionText = difference > 0 ? 'more' : 'less';
  return `${differenceText} ${directionText} than ${lastMonthName}`;
}

/*
 * HomeHeader
 * Draws the total of this month, the currency and the button.
 * Parameters (props):
 *   summary - the object that getHomeSummary() returns.
 *   currency - the currency of the screen.
 *   onCurrencyChange - function called with the new currency.
 *   onAddCost - function that opens the Add Cost screen.
 * Returns: the JSX of the top of the screen.
 */
function HomeHeader({ summary, currency, onCurrencyChange, onAddCost }) {
  const { thisMonth, lastMonth } = summary;
  const monthName = monthNames[thisMonth.month - 1];

  return (
    <Box
      // The button goes below the total on a narrow screen
      sx={{
        display: 'flex', flexWrap: 'wrap', alignItems: 'end',
        justifyContent: 'space-between', gap: 3, mb: 5
      }}
    >
      <div>
        <Typography sx={{ color: 'text.secondary' }}>
          {`${monthName} ${String(thisMonth.year)}`}
        </Typography>
        {/* The total of the month is the title of the screen */}
        <Typography
          variant='h1'
          sx={{ fontSize: { xs: 34, sm: 50 }, letterSpacing: '-0.025em' }}
        >
          <Box component='span' sx={{ color: 'primary.main' }}>
            {formatMoney(thisMonth.total, currency)}
          </Box>
          {' this month'}
        </Typography>
        {/* Compared to the month before */}
        <Typography sx={{ color: 'text.secondary', fontSize: 18, mt: 1 }}>
          {getComparison(thisMonth, lastMonth, currency)}
        </Typography>
      </div>
      {/* The currency of all the screen, and a short way to add a cost */}
      <Box sx={{ display: 'flex', alignItems: 'end', gap: 1.75 }}>
        <Field
          id='home-currency'
          label='Currency'
          width={110}
          // Changing it converts all the sums on the screen
          options={currencyOptions}
          value={currency}
          onChange={(event) => onCurrencyChange(event.target.value)}
        />
        {/* The same screen also opens from the menu */}
        <Button
          variant='contained'
          onClick={onAddCost}
          sx={{ whiteSpace: 'nowrap' }}
        >
          + Add cost
        </Button>
      </Box>
    </Box>
  );
}

export default HomeHeader;
