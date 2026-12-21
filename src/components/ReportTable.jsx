/*
 * ReportTable.jsx
 * The table of the Monthly Report screen. It lists the costs of one
 * month and shows their total in the last row.
 */
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
// The parts of the table: head, body, footer, rows and cells
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableFooter from '@mui/material/TableFooter';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';

// The style of the cells in the total row, so it stands out
const totalCellStyle = { fontWeight: 'bold', fontSize: '1rem' };

/*
 * formatMoney
 * Builds the text of a sum of money, for example '12.50 USD'.
 * Parameters: sum - the amount of money (number).
 *             currency - the currency of the sum.
 * Returns: the text with two digits after the decimal point.
 */
function formatMoney(sum, currency) {
  return `${sum.toFixed(2)} ${currency}`;
}

/*
 * ReportTable
 * Draws the costs of a report, one row for every cost.
 * Every cost is shown in its original currency, and the total is shown
 * in the currency that was chosen for the report.
 * Parameters (props):
 *   costs - array of the report's cost items.
 *   total - object with the currency and the sum of the whole report.
 * Returns: the JSX of the table.
 */
function ReportTable({ costs, total }) {
  return (
    <TableContainer component={Paper}>
      <Table aria-label='Costs of the month'>
        {/* The titles of the columns */}
        <TableHead>
          <TableRow>
            <TableCell>Day</TableCell>
            <TableCell>Category</TableCell>
            <TableCell>Description</TableCell>
            {/* Sums are aligned to the right so they are easy to compare */}
            <TableCell align='right'>Sum</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {/* Costs have no id and never move, so the index is the key */}
          {costs.map((cost, index) => (
            <TableRow key={index}>
              <TableCell>{cost.date.day}</TableCell>
              <TableCell>{cost.category}</TableCell>
              <TableCell>{cost.description}</TableCell>
              {/* The sum stays in the original currency of the cost */}
              <TableCell align='right'>
                {formatMoney(cost.sum, cost.currency)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        {/* The total of all the costs, in the chosen currency */}
        <TableFooter>
          <TableRow>
            {/* The word Total takes the place of the first 3 columns */}
            <TableCell colSpan={3} sx={totalCellStyle}>Total</TableCell>
            {/* The total was already converted by the database */}
            <TableCell align='right' sx={totalCellStyle}>
              {formatMoney(total.sum, total.currency)}
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </TableContainer>
  );
}

export default ReportTable;
