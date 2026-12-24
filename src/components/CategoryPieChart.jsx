/*
 * CategoryPieChart.jsx
 * The pie chart of the Charts screen: how the costs of one month are
 * divided between the categories, with a list of the exact sums.
 */
import { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
// The pie chart itself comes from MUI X Charts
import { PieChart } from '@mui/x-charts/PieChart';
import { findCategory } from '../categories.js';
import { formatMoney } from '../formatMoney.js';
import { siteColors } from '../theme.js';

// The width and the height of the pie in pixels
const pieSize = 300;

// The name of the only series, used to highlight one of its slices
const seriesId = 'categories';

/*
 * CategoryPieChart
 * Draws the pie and, next to it, the sum and the share of every
 * category. The middle of the pie shows the total, or the category that
 * the mouse is over.
 * Parameters (props):
 *   chart - the object that loadCategoryChart() of chartData.js returns.
 * Returns: the JSX of the chart and the list.
 */
function CategoryPieChart({ chart }) {
  const { categoryTotals, currency, total } = chart;
  // The index of the highlighted slice, or null when there is none
  const [activeIndex, setActiveIndex] = useState(null);
  // Another month can have fewer slices, so the slice may not exist
  const activeItem = categoryTotals[activeIndex] ??
    { category: 'Total', sum: total };
  // The shares are calculated from the exact sums, before rounding
  const exactTotal = categoryTotals.reduce((sum, item) => sum + item.sum, 0);

  // Every slice gets the color of its category
  const slices = categoryTotals.map(({ category, sum }) => ({
    id: category,
    label: category,
    value: sum,
    color: findCategory(category).color
  }));

  return (
    <Box
      // The list goes below the pie on a narrow screen
      sx={{
        display: 'flex', flexWrap: 'wrap', alignItems: 'center',
        justifyContent: 'center', gap: { xs: 3, md: 9 }
      }}
    >
      {/* The sums in the list are written, so the pie has no tooltip */}
      <Box sx={{ position: 'relative', width: pieSize }}>
        <PieChart
          width={pieSize}
          height={pieSize}
          margin={0}
          hideLegend
          slotProps={{ tooltip: { trigger: 'none' } }}
          // White lines between the slices; the colors never change
          sx={{
            '& .MuiPieChart-arc': {
              stroke: 'white', strokeWidth: 3, filter: 'none !important'
            }
          }}
          // A ring, with a place for the total in the middle
          series={[{
            id: seriesId,
            data: slices,
            innerRadius: '64%',
            outerRadius: '100%',
            highlightScope: { highlight: 'item', fade: 'global' }
          }]}
          // The highlight is shared between the pie and the list
          highlightedItem={activeIndex === null
            ? null : { seriesId: seriesId, dataIndex: activeIndex }}
          onHighlightChange={(item) =>
            setActiveIndex(item?.dataIndex ?? null)}
        />
        {/* The text in the middle; the mouse passes through it */}
        <Box
          sx={{
            position: 'absolute', inset: 0, display: 'flex',
            flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', pointerEvents: 'none'
          }}
        >
          {/* The name of the category, and its sum below it */}
          <Typography sx={{ color: 'text.secondary' }}>
            {activeItem.category}
          </Typography>
          <Typography sx={{ fontSize: 30, fontWeight: 600 }}>
            {formatMoney(activeItem.sum, currency)}
          </Typography>
        </Box>
      </Box>

      {/* The list of all the categories, from the largest one */}
      <Box
        component='ul'
        sx={{
          // Every row has its own dot, so there are no bullets
          flex: '1 1 300px', maxWidth: 480, m: 0, p: 0, listStyle: 'none'
        }}
      >
        {categoryTotals.map(({ category, sum }, index) => (
          <Box
            component='li'
            key={category}
            // Pointing at a row also highlights its slice
            onMouseEnter={() => setActiveIndex(index)}
            onMouseLeave={() => setActiveIndex(null)}
            sx={{
              display: 'flex', alignItems: 'center', gap: 1.5, py: 1.1,
              borderBottom: `1px solid ${siteColors.cardLine}`,
              '&:last-child': { border: 0 }
            }}
          >
            {/* A dot in the color of the slice */}
            <Box
              component='span'
              sx={{
                // A small circle that keeps its size
                flex: 'none', width: 12, height: 12, borderRadius: '50%',
                backgroundColor: findCategory(category).color
              }}
            />
            <Box component='span' sx={{ flexGrow: 1, fontWeight: 500 }}>
              {category}
            </Box>
            {/* The part of the category in the total of the month */}
            <Box component='span' sx={{ color: 'text.secondary' }}>
              {`${(sum / exactTotal * 100).toFixed(1)}%`}
            </Box>
            {/* The exact sum, aligned to the right */}
            <Box
              component='span'
              sx={{ minWidth: 88, textAlign: 'right', fontWeight: 600 }}
            >
              {formatMoney(sum, currency)}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

export default CategoryPieChart;
