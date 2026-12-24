/*
 * LatestCosts.jsx
 * The card of the Home screen with the costs that were added last.
 */
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { formatMoney } from '../formatMoney.js';
import { monthNames } from '../monthNames.js';
import { siteColors } from '../theme.js';

/*
 * LatestCosts
 * Draws one row for every cost.
 * Parameters (props):
 *   costs - array of the latest costs from getHomeSummary().
 *   currency - the currency of the sums.
 * Returns: the JSX of the list, or a message when there are no costs.
 */
function LatestCosts({ costs, currency }) {
  // Without costs, explain what will appear here
  if (costs.length === 0) {
    return (
      <Typography sx={{ color: 'text.secondary', py: 2 }}>
        There are no costs yet. The costs you add will appear here.
      </Typography>
    );
  }
  return (
    <Box component='ul' sx={{ m: 0, p: 0, listStyle: 'none' }}>
      {/* The list is short and never moves, so the index is the key */}
      {costs.map((cost, index) => (
        <Box
          component='li'
          key={index}
          // The description is on the left, the sum on the right
          sx={{
            display: 'flex', alignItems: 'center', gap: 1.5, py: 1.6,
            justifyContent: 'space-between',
            borderBottom: `1px solid ${siteColors.cardLine}`,
            '&:last-child': { border: 0 }
          }}
        >
          {/* A long description goes down to another line */}
          <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            <Typography sx={{ fontWeight: 500 }}>
              {cost.description}
            </Typography>
            {/* For example: Food, Dec 23 */}
            <Typography sx={{ color: 'text.secondary', fontSize: 14 }}>
              {`${cost.category}, ` +
                `${monthNames[cost.month - 1].slice(0, 3)} ` +
                String(cost.day)}
            </Typography>
          </Box>
          {/* The sum, in the currency of the screen */}
          <Typography sx={{ fontWeight: 600 }}>
            {formatMoney(cost.sum, currency)}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

export default LatestCosts;
