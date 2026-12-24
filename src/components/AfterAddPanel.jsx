/*
 * AfterAddPanel.jsx
 * The side panel of the Add Cost screen. While the user types, it shows
 * how the new cost will change the totals of this month.
 */
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
// Our own money format, month names and exchange rates
import { formatMoney } from '../formatMoney.js';
import { monthNames } from '../monthNames.js';
import { getCurrentPeriod } from '../period.js';
import { convertAmount, currencies } from '../rates.js';
import { siteColors } from '../theme.js';

/*
 * AfterAddPanel
 * Draws the totals of this month before and after the new cost.
 * Parameters (props):
 *   sum - the sum in the form (number); 0 when there is no valid sum.
 *   currency - the currency in the form.
 *   category - the chosen category.
 *   monthTotals - the object that readMonthTotals() returns.
 * Returns: the JSX of the panel.
 */
function AfterAddPanel({ sum, currency, category, monthTotals }) {
  const { total, categoryTotals, rates } = monthTotals;
  // The totals are in the main currency, so convert the new sum too
  const mainCurrency = currencies[0];
  const addedSum = convertAmount(sum, currency, mainCurrency, rates);
  // A category without costs this month starts from 0
  const categorySum = categoryTotals.find(
    (item) => item.category === category
  )?.sum ?? 0;
  const monthName = monthNames[getCurrentPeriod().month - 1];

  // Another currency gets an explanation of how much it is in USD
  const note = currency === mainCurrency || sum === 0
    ? `Your totals for this month, in ${mainCurrency}.`
    : `${formatMoney(sum, currency)} is about ` +
      `${formatMoney(addedSum, mainCurrency)}.`;

  // The two totals that change when the cost is added
  const changes = [
    { label: `${category} in ${monthName}`, before: categorySum },
    { label: `All of ${monthName}`, before: total }
  ];

  return (
    <Paper
      component='aside'
      aria-label='After you add this'
      // The green side panel, like in the Settings screen
      sx={{
        flex: '1 1 300px', p: 3.5, pb: 2, borderRadius: '20px',
        backgroundColor: siteColors.panel
      }}
    >
      <Typography variant='h2' sx={{ fontSize: 18 }}>
        After you add this
      </Typography>
      {/* The explanation about the currency */}
      <Typography sx={{ color: 'text.secondary', fontSize: 15, mt: 0.5 }}>
        {note}
      </Typography>
      {/* A list of terms: the name of the total and its two values */}
      <Box component='dl' sx={{ m: 0, mt: 1 }}>
        {changes.map(({ label, before }) => (
          <Box
            key={label}
            // A line between the two totals
            sx={{
              py: 2, borderBottom: `1px solid ${siteColors.panelLine}`,
              '&:last-child': { border: 0 }
            }}
          >
            <Typography component='dt' sx={{ fontSize: 15 }}>
              {label}
            </Typography>
            {/* The total now, an arrow, and the total after adding */}
            <Box
              component='dd'
              sx={{
                display: 'flex', flexWrap: 'wrap', alignItems: 'baseline',
                gap: 1.25, m: 0, mt: 0.5
              }}
            >
              <Typography sx={{ color: 'text.secondary', fontSize: 18 }}>
                {formatMoney(before, mainCurrency)}
              </Typography>
              {/* Screen readers say "becomes" instead of the arrow */}
              <Box
                component='span'
                role='img'
                aria-label='becomes'
                sx={{ color: 'primary.main' }}
              >
                →
              </Box>
              {/* The total after the cost is added */}
              <Typography sx={{ fontSize: 26, fontWeight: 600 }}>
                {formatMoney(before + addedSum, mainCurrency)}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </Paper>
  );
}

export default AfterAddPanel;
