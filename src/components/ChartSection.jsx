/*
 * ChartSection.jsx
 * One section of the Charts screen: a title, a form with the choices of
 * the user and the chart. Both charts use this component, so they look
 * and behave in the same way.
 */
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
// The form, the messages and the loading are shared with the report
import LoadedMessages from './LoadedMessages.jsx';
import PeriodForm from './PeriodForm.jsx';
import { formatMoney } from '../formatMoney.js';
import { cardStyle } from '../theme.js';
import { usePeriodLoader } from '../usePeriodLoader.js';

/*
 * ChartSection
 * Draws the form and the chart. It opens with the current period.
 * Parameters (props):
 *   id - a unique text, used for the ids of the form fields.
 *   title - the text at the top of the section.
 *   buttonText - the text of the button that shows the chart.
 *   hasMonth - true when the user also chooses a month.
 *   loadChart - async function that gets the choices (currency, year and
 *               month) and returns the chart object.
 *   ChartComponent - the component that draws the chart object.
 * Returns: the JSX of the section.
 */
function ChartSection({
  id, title, buttonText, hasMonth, loadChart, ChartComponent
}) {
  // The choices of the user and the chart they asked for
  const loader = usePeriodLoader(loadChart);
  const { loaded: chart, errorMessage } = loader;
  const hasCosts = chart !== null && !chart.isEmpty;

  return (
    <Paper component='section' sx={cardStyle}>
      {/* The title on the left and the form on the right */}
      <Box
        sx={{
          display: 'flex', flexWrap: 'wrap',
          justifyContent: 'space-between', gap: 2.5, mb: 4
        }}
      >
        <div>
          <Typography variant='h2'>{title}</Typography>
          {/* The period of the chart that is shown now, and its total */}
          <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>
            {hasCosts && `${chart.title}: ` +
              formatMoney(chart.total, chart.currency)}
          </Typography>
        </div>
        {/* The same form as in the Monthly Report screen */}
        <PeriodForm
          id={id}
          hasMonth={hasMonth}
          buttonText={buttonText}
          loader={loader}
        />
      </Box>

      {/* An error, a warning about the rates, or an empty period */}
      <LoadedMessages
        errorMessage={errorMessage}
        ratesWarning={chart?.ratesWarning}
        emptyText={chart !== null && chart.isEmpty
          ? `There are no costs in ${chart.title}.` : ''}
      />
      {/* The chart, only when there is something to draw */}
      {hasCosts && <ChartComponent chart={chart} />}
    </Paper>
  );
}

export default ChartSection;
