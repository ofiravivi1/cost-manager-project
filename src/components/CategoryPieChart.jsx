/*
 * CategoryPieChart.jsx
 * The pie chart of the Charts screen: how the costs of one month are
 * divided between the categories, with a table of the exact sums.
 */
import Table from '@mui/material/Table';
// The parts of the table: head, body, footer, rows and cells
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableFooter from '@mui/material/TableFooter';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
// The pie chart itself comes from MUI X Charts
import { PieChart } from '@mui/x-charts/PieChart';
import { formatMoney } from '../formatMoney.js';

// Seven colors, in an order that keeps neighboring slices easy to tell
// apart, also for color blind people
const sliceColors = [
  '#257de0', '#f47230', '#00b894', '#f2a600',
  '#ee7fac', '#008a17', '#ec4647'
];

// The style of the cells in the total row, so it stands out
const totalCellStyle = { fontWeight: 'bold', fontSize: '1rem' };

/*
 * getSlices
 * Builds the slices of the pie. There is one color for every slice, so
 * when there are too many categories the smallest ones share a slice.
 * Parameters: categoryTotals - array of { category, sum }, largest first.
 * Returns: an array of slices, as the PieChart component expects them.
 */
function getSlices(categoryTotals) {
  const slices = categoryTotals.map(({ category, sum }, index) => ({
    id: category, label: category, value: sum, color: sliceColors[index]
  }));
  // There are enough colors, so every category gets its own slice
  if (slices.length <= sliceColors.length) {
    return slices;
  }
  // Keep the largest categories and join all the others in one slice
  const lastIndex = sliceColors.length - 1;
  const joinedSum = slices.slice(lastIndex)
    .reduce((sum, slice) => sum + slice.value, 0);
  // A number as id can never be the same as a category name (text)
  return [
    ...slices.slice(0, lastIndex),
    {
      id: lastIndex,
      label: 'All the rest',
      value: joinedSum,
      color: sliceColors[lastIndex]
    }
  ];
}

/*
 * CategoryPieChart
 * Draws the pie and, below it, the sum and the share of every category.
 * Parameters (props):
 *   chart - the object that loadCategoryChart() of chartData.js returns.
 * Returns: the JSX of the chart and the table.
 */
function CategoryPieChart({ chart }) {
  const { categoryTotals, currency, total } = chart;
  // The shares are calculated from the exact sums, before rounding
  const exactTotal = categoryTotals.reduce((sum, item) => sum + item.sum, 0);

  return (
    <>
      <PieChart
        height={300}
        // The names are below the pie, so long names never push it away
        slotProps={{
          legend: {
            direction: 'horizontal',
            position: { vertical: 'bottom', horizontal: 'center' }
          }
        }}
        // White lines separate the slices from each other
        sx={{ '& .MuiPieChart-arc': { stroke: 'white', strokeWidth: 2 } }}
        series={[{
          data: getSlices(categoryTotals),
          // The text that is shown when the mouse is over a slice
          valueFormatter: (slice) => formatMoney(slice.value, currency)
        }]}
      />
      {/* The table lists every category, also the ones that share a slice */}
      <TableContainer>
        <Table size='small' aria-label='Costs by category'>
          {/* The titles of the columns */}
          <TableHead>
            <TableRow>
              <TableCell>Category</TableCell>
              <TableCell align='right'>Sum</TableCell>
              <TableCell align='right'>Share</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {/* Every category appears once, so its name is the key */}
            {categoryTotals.map(({ category, sum }) => (
              <TableRow key={category}>
                <TableCell>{category}</TableCell>
                <TableCell align='right'>
                  {formatMoney(sum, currency)}
                </TableCell>
                {/* The part of the category in the total of the month */}
                <TableCell align='right'>
                  {`${(sum / exactTotal * 100).toFixed(1)}%`}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          {/* The same total the monthly report shows */}
          <TableFooter>
            <TableRow>
              <TableCell sx={totalCellStyle}>Total</TableCell>
              <TableCell align='right' sx={totalCellStyle}>
                {formatMoney(total, currency)}
              </TableCell>
              {/* Empty, because the total is always 100% */}
              <TableCell />
            </TableRow>
          </TableFooter>
        </Table>
      </TableContainer>
    </>
  );
}

export default CategoryPieChart;
