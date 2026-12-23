/*
 * YearBarChart.jsx
 * The bar chart of the Charts screen: the total costs of each one of
 * the 12 months of a year, with the sum above every bar.
 */
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { BarChart } from '@mui/x-charts/BarChart';
import { formatMoney, formatWholeMoney } from '../formatMoney.js';
import { monthNames } from '../monthNames.js';
import { getCurrentPeriod } from '../period.js';
import { siteColors } from '../theme.js';

/*
 * YearBarChart
 * Draws one bar for every month. The current month is darker.
 * Parameters (props):
 *   chart - the object that loadYearChart() of chartData.js returns.
 * Returns: the JSX of the chart.
 */
function YearBarChart({ chart }) {
  const { currency, monthTotals, year } = chart;
  const theme = useTheme();
  // On a narrow screen there is no place for 12 sums above the bars
  const isWide = useMediaQuery(theme.breakpoints.up('md'));

  // Choose a color for every month
  const today = getCurrentPeriod();
  const barColors = monthNames.map((monthName, index) => (
    year === today.year && index + 1 === today.month
      ? theme.palette.primary.main
      : siteColors.softBar
  ));

  /*
   * formatMonth
   * Writes a short name under the bar and the full name in the tooltip.
   * Parameters: monthName - the full name of the month.
   *             context - object with the location of the text.
   * Returns: the text of the month.
   */
  const formatMonth = (monthName, context) => {
    if (context.location !== 'tick') {
      return monthName;
    }
    return monthName.slice(0, isWide ? 3 : 1);
  };

  return (
    // The top margin leaves place for the highest sum
    <BarChart
      height={290}
      borderRadius={4}
      hideLegend
      margin={{ top: 28, right: 0, bottom: 0, left: 0 }}
      // The colors are matched to the months by their order
      xAxis={[{
        data: monthNames,
        valueFormatter: formatMonth,
        disableTicks: true,
        categoryGapRatio: 0.35,
        colorMap: { type: 'ordinal', values: monthNames, colors: barColors }
      }]}
      // The sums are above the bars, so the side axis is not needed
      yAxis={[{ position: 'none' }]}
      series={[{
        data: monthTotals,
        // A month without costs has no bar, so it has no sum either
        barLabel: (bar) => (isWide && bar.value > 0
          ? formatWholeMoney(bar.value, currency) : null),
        barLabelPlacement: 'outside',
        // The exact sum is shown when the mouse is over a month
        valueFormatter: (sum) => formatMoney(sum, currency)
      }]}
      // The style of the sums above the bars
      sx={{
        '& .MuiBarLabel-root': {
          fontSize: 15, fontWeight: 500, fill: theme.palette.text.primary
        }
      }}
    />
  );
}

export default YearBarChart;
