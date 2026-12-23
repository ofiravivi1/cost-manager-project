/*
 * ReportPage.jsx
 * The Monthly Report screen. It opens with the report of this month, and
 * the user can choose another month, year and currency.
 */
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
// Our own form, messages and table
import LoadedMessages from '../components/LoadedMessages.jsx';
import PageTitle from '../components/PageTitle.jsx';
import PeriodForm from '../components/PeriodForm.jsx';
import ReportTable from '../components/ReportTable.jsx';
import { loadReport } from '../reportData.js';
import { cardStyle } from '../theme.js';
import { usePeriodLoader } from '../usePeriodLoader.js';

/*
 * ReportPage
 * Draws the Monthly Report screen: the form with the three choices and
 * the report below it.
 * Parameters: none.
 * Returns: the JSX of the screen.
 */
function ReportPage() {
  // The choices of the user and the report they asked for
  const loader = usePeriodLoader(loadReport);
  const { loaded: report, errorMessage } = loader;
  const hasCosts = report !== null && report.rows.length > 0;

  return (
    <>
      {/* The title on the left and the form on the right */}
      <Box
        sx={{
          display: 'flex', flexWrap: 'wrap',
          justifyContent: 'space-between', gap: 3, mb: 3.5
        }}
      >
        <PageTitle title='Monthly report'>
          Every cost in one month, in the currency you choose.
        </PageTitle>
        {/* The month, the year and the currency */}
        <PeriodForm
          id='report'
          hasMonth
          buttonText='Show report'
          loader={loader}
        />
      </Box>

      {/* An error, a warning about the rates, or an empty month */}
      <LoadedMessages
        errorMessage={errorMessage}
        ratesWarning={report?.ratesWarning}
        emptyText={report !== null && !hasCosts
          ? `There are no costs in ${report.title}.` : ''}
      />
      {/* The list of the costs, with the total in the last row */}
      {hasCosts && (
        <Paper component='section' sx={cardStyle}>
          <ReportTable report={report} />
        </Paper>
      )}
    </>
  );
}

export default ReportPage;
