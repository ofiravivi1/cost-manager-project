/*
 * YearBarChart.jsx
 * The bar chart of the Charts screen: the total costs of each one of
 * the 12 months of a year.
 */
import Typography from '@mui/material/Typography';
import { BarChart } from '@mui/x-charts/BarChart';
import { formatMoney } from '../formatMoney.js';
import { monthNames } from '../monthNames.js';

// Writes large numbers in a short way on the axis, for example 12K
const axisNumberFormat = new Intl.NumberFormat('en-US', {
  notation: 'compact'
});

/*
 * formatMonth
 * Chooses how to write the name of a month in the chart.
 * Parameters: monthName - the full name of the month.
 *             context - object with the location of the text in the chart.
 * Returns: three letters under the bars, and the full name elsewhere.
 */
function formatMonth(monthName, context) {
  return context.location === 'tick' ? monthName.slice(0, 3) : monthName;
}

/*
 * YearBarChart
 * Draws one bar for every month and the total of the whole year.
 * Parameters (props):
 *   chart - the object that loadYearChart() of chartData.js returns.
 * Returns: the JSX of the chart.
 */
function YearBarChart({ chart }) {
  const { currency, monthTotals, total } = chart;

  return (
    <>
      {/* The sum of all the bars */}
      <Typography>
        {`Total of the year: ${formatMoney(total, currency)}`}
      </Typography>
      <BarChart
        height={320}
        borderRadius={4}
        // Light horizontal lines help to compare the heights
        grid={{ horizontal: true }}
        xAxis={[{ data: monthNames, valueFormatter: formatMonth }]}
        // The currency is written next to the axis of the sums
        yAxis={[{
          label: currency,
          width: 70,
          valueFormatter: (sum) => axisNumberFormat.format(sum)
        }]}
        // The exact sum is shown when the mouse is over a month
        series={[{
          data: monthTotals,
          color: '#257de0',
          valueFormatter: (sum) => formatMoney(sum, currency)
        }]}
      />
    </>
  );
}

export default YearBarChart;
