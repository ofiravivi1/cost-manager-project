/*
 * YearPanel.jsx
 * The panel of the Home screen with the numbers of the year so far.
 */
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { formatWholeMoney } from '../formatMoney.js';
import { monthNames } from '../monthNames.js';
import { siteColors } from '../theme.js';

/*
 * YearPanel
 * Draws the total, the average and the highest month of the year.
 * Parameters (props):
 *   summary - the object that getHomeSummary() returns.
 *   currency - the currency of the sums.
 * Returns: the JSX of the panel.
 */
function YearPanel({ summary, currency }) {
  const { thisMonth, yearTotal, averageMonth, highestMonth } = summary;
  // The three rows of the panel; only the last one has a small note
  const rows = [
    { label: 'Spent this year', sum: yearTotal, note: '' },
    { label: 'Average month', sum: averageMonth, note: '' },
    {
      // The note is the name of that month
      label: 'Highest month',
      sum: highestMonth.total,
      note: monthNames[highestMonth.month - 1]
    }
  ];

  return (
    <Paper
      component='section'
      // The panel is narrower than the latest costs
      sx={{
        flex: '2 1 260px', display: 'flex', flexDirection: 'column',
        p: 3.5, pb: 2, borderRadius: '20px',
        backgroundColor: siteColors.panel
      }}
    >
      <Typography variant='h2' sx={{ lineHeight: '44px' }}>
        {`${String(thisMonth.year)} so far`}
      </Typography>
      {/* The rows fill the height of the card next to the panel */}
      <Box
        component='dl'
        sx={{
          flexGrow: 1, display: 'flex', flexDirection: 'column', m: 0
        }}
      >
        {rows.map(({ label, sum, note }) => (
          <Box
            key={label}
            // A line between every two rows
            sx={{
              flexGrow: 1, display: 'flex', alignItems: 'center',
              justifyContent: 'space-between', gap: 2, py: 1.5,
              borderBottom: `1px solid ${siteColors.panelLine}`,
              '&:last-child': { border: 0 }
            }}
          >
            <Box component='dt' sx={{ fontWeight: 500 }}>
              {label}
              {/* The name of the month, under the label */}
              <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>
                {note}
              </Typography>
            </Box>
            {/* The sum, on the right side */}
            <Box
              component='dd'
              sx={{ m: 0, fontSize: 22, fontWeight: 600 }}
            >
              {formatWholeMoney(sum, currency)}
            </Box>
          </Box>
        ))}
      </Box>
    </Paper>
  );
}

export default YearPanel;
