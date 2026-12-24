/*
 * CategoryTiles.jsx
 * The cards of the Home screen: one card for every category, with the
 * sum of this month and a line that shows how large it is.
 */
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import CategoryIcon from './CategoryIcon.jsx';
import { formatMoney } from '../formatMoney.js';
import { siteColors } from '../theme.js';

/*
 * CategoryTiles
 * Draws one card for every category.
 * Parameters (props):
 *   tiles - array of { category, sum } from getHomeSummary().
 *   currency - the currency of the sums.
 * Returns: the JSX of the cards.
 */
function CategoryTiles({ tiles, currency }) {
  // The line of the largest category is full, and the others match it
  const largestSum = Math.max(...tiles.map((tile) => tile.sum));

  return (
    <Box
      component='ul'
      sx={{
        display: 'grid', gap: 1.75, m: 0, p: 0, listStyle: 'none',
        // Four cards in a row, or two on a narrow screen
        gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }
      }}
    >
      {tiles.map(({ category, sum }) => (
        <Paper
          component='li'
          key={category.name}
          // Inside a card, the parts are one below the other
          sx={{
            display: 'flex', flexDirection: 'column', gap: 1.75, p: 2,
            py: 2.5, borderRadius: '18px'
          }}
        >
          {/* The icon is above the name when there is little space */}
          <Box
            sx={{
              display: 'flex', gap: 1.25, fontSize: 15, fontWeight: 500,
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'start', sm: 'center' }
            }}
          >
            {/* The icon, and then the name */}
            <CategoryIcon category={category} />
            {category.name}
          </Box>
          {/* The sum of the category this month */}
          <Typography
            // Smaller on a phone, so two large sums fit side by side
            sx={{
              fontSize: { xs: 20, sm: 26 }, fontWeight: 600, lineHeight: 1.1
            }}
          >
            {formatMoney(sum, currency)}
          </Typography>
          {/* The gray line is the full length, the color is the sum */}
          <Box
            aria-hidden='true'
            sx={{
              height: 6, borderRadius: '3px', overflow: 'hidden',
              backgroundColor: siteColors.ground
            }}
          >
            {/* The colored part, above the gray line */}
            <Box
              sx={{
                height: 6, borderRadius: '3px',
                backgroundColor: category.color,
                // Without any costs, dividing by 0 must be avoided
                width: largestSum === 0
                  ? 0 : `${sum / largestSum * 100}%`
              }}
            />
          </Box>
        </Paper>
      ))}
    </Box>
  );
}

export default CategoryTiles;
