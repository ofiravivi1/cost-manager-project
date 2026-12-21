/*
 * ChartsPage.jsx
 * The Charts screen. It shows a pie chart of the categories of one month
 * and a bar chart of the 12 months of one year. The user chooses the
 * time and the currency of each chart separately.
 */
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
// The section with the form, the two charts and their data
import CategoryPieChart from '../components/CategoryPieChart.jsx';
import ChartSection from '../components/ChartSection.jsx';
import YearBarChart from '../components/YearBarChart.jsx';
import { loadCategoryChart, loadYearChart } from '../chartData.js';

/*
 * ChartsPage
 * Draws the Charts screen.
 * Parameters: none.
 * Returns: the JSX of the screen.
 */
function ChartsPage() {
  return (
    <Stack spacing={3}>
      {/* The title of the screen and a short explanation */}
      <div>
        <Typography variant='h4' component='h1'>
          Charts
        </Typography>
        <Typography sx={{ color: 'text.secondary' }}>
          See where the money went, in the currency you choose.
        </Typography>
      </div>
      {/* The categories of one month */}
      <ChartSection
        id='pie'
        title='Monthly Pie Chart'
        description='The total costs of every category in one month.'
        buttonText='Show Pie Chart'
        emptyText='There are no costs in this month.'
        // This chart needs a month, so the form shows the month field
        hasMonth
        loadChart={loadCategoryChart}
        ChartComponent={CategoryPieChart}
      />
      {/* The 12 months of one year */}
      <ChartSection
        id='bar'
        title='Yearly Bar Chart'
        description='The total costs of each one of the 12 months.'
        buttonText='Show Bar Chart'
        emptyText='There are no costs in this year.'
        // This chart shows a whole year, so there is no month field
        hasMonth={false}
        loadChart={loadYearChart}
        ChartComponent={YearBarChart}
      />
    </Stack>
  );
}

export default ChartsPage;
