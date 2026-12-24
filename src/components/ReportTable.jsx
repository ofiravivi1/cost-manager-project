/*
 * ReportTable.jsx
 * The table of the Monthly Report screen. It lists the costs of one
 * month and shows their total in the last row. The user can sort it by
 * the list above the table or by a click on the title of a column.
 */
import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Table from '@mui/material/Table';
// The parts of the table: head, body, footer, rows and cells
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableFooter from '@mui/material/TableFooter';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
// The title of a column that sorts the table
import TableSortLabel from '@mui/material/TableSortLabel';
import Typography from '@mui/material/Typography';
// Our own colors, money format and sorting
import { findCategory } from '../categories.js';
import { formatMoney } from '../formatMoney.js';
import { sortCosts, sortOptions } from '../sortCosts.js';
import { siteColors } from '../theme.js';

// The style of all the cells: large text and light lines
const tableStyle = {
  minWidth: 640,
  '& .MuiTableCell-root': {
    fontSize: '1rem', borderColor: siteColors.cardLine
  },
  // The titles of the columns are smaller than the costs
  '& .MuiTableCell-head': { fontSize: '0.875rem', fontWeight: 600 }
};

// The cells of the total row have no line, and a larger text
const totalCellStyle = {
  '&.MuiTableCell-root': {
    border: 0, color: 'text.primary', fontSize: 18, fontWeight: 600
  }
};

/*
 * ReportTable
 * Draws the costs of a report, one row for every cost.
 * Every cost is shown in its original currency and also in the currency
 * that was chosen for the report.
 * Parameters (props):
 *   report - the object that loadReport() of reportData.js returns.
 * Returns: the JSX of the title, the sorting and the table.
 */
function ReportTable({ report }) {
  const { title, rows, total, currency } = report;
  // The table starts from the oldest cost of the month
  const [sortKey, setSortKey] = useState('date');
  const [order, setOrder] = useState('asc');

  /*
   * reverseOrder
   * Turns the current order around.
   * Parameters: none.
   * Returns: nothing.
   */
  const reverseOrder = () => setOrder(order === 'asc' ? 'desc' : 'asc');

  /*
   * chooseSort
   * Sorts by another column. Sums start from the highest one, because
   * the large costs are usually the interesting ones.
   * Parameters: newSortKey - one of the values of sortOptions.
   * Returns: nothing.
   */
  const chooseSort = (newSortKey) => {
    setSortKey(newSortKey);
    setOrder(newSortKey === 'sum' ? 'desc' : 'asc');
  };

  // The names of the two orders depend on the chosen column
  const { orderNames } = sortOptions.find(
    (option) => option.value === sortKey
  );
  const countText = rows.length === 1
    ? '1 cost' : `${String(rows.length)} costs`;

  // The titles of the columns; Sum paid has no key, so it is not sorted
  const columns = [
    { label: 'Date', key: 'date' },
    { label: 'Description', key: 'description' },
    { label: 'Category', key: 'category' },
    { label: 'Sum paid', align: 'right' },
    // The converted sum, in the currency of the report
    { label: `In ${currency}`, key: 'sum', align: 'right' }
  ];

  return (
    <>
      {/* The row above the table */}
      <Box
        sx={{
          display: 'flex', flexWrap: 'wrap', alignItems: 'center',
          justifyContent: 'space-between', gap: 2, mb: 2
        }}
      >
        {/* The month of the report and the number of costs */}
        <div>
          <Typography variant='h2'>{title}</Typography>
          <Typography sx={{ color: 'text.secondary' }}>
            {countText}
          </Typography>
        </div>
        {/* The list of the ways to sort, and the button of the order */}
        <Box
          sx={{
            display: 'flex', flexWrap: 'wrap', alignItems: 'center',
            gap: 1.25, whiteSpace: 'nowrap'
          }}
        >
          {/* The name of the list */}
          <Typography
            component='label'
            htmlFor='report-sort'
            sx={{ fontSize: 14, fontWeight: 600 }}
          >
            Sort by
          </Typography>
          <Box
            // A native list, like in the other forms
            component='select'
            id='report-sort'
            value={sortKey}
            onChange={(event) => chooseSort(event.target.value)}
            // The same look as the other fields of the site
            sx={{
              height: 48, px: 1.5, border: '1px solid #849A9C',
              borderRadius: 1, backgroundColor: 'white',
              color: 'text.primary', font: 'inherit', fontSize: 16
            }}
          >
            {/* One option for every way of sorting */}
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Box>
          {/* The button says what the order is now */}
          <Button
            onClick={reverseOrder}
            sx={{ px: 2, backgroundColor: siteColors.soft }}
          >
            {orderNames[order]}
          </Button>
        </Box>
      </Box>

      {/* On a narrow screen the table scrolls inside its own box */}
      <TableContainer>
        <Table aria-label='Costs of the month' sx={tableStyle}>
          <TableHead>
            <TableRow>
              {/* One title for every column */}
              {columns.map((column) => (
                <TableCell
                  key={column.label}
                  align={column.align}
                  // Tells screen readers how the table is sorted
                  sortDirection={column.key === sortKey ? order : false}
                >
                  {/* A title with a key is a button that sorts */}
                  {column.key === undefined ? column.label : (
                    <TableSortLabel
                      active={column.key === sortKey}
                      direction={column.key === sortKey ? order : 'asc'}
                      // A second click turns the order around
                      onClick={() => (column.key === sortKey
                        ? reverseOrder()
                        : chooseSort(column.key))}
                    >
                      {column.label}
                    </TableSortLabel>
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          {/* The costs, in the order the user chose */}
          <TableBody>
            {sortCosts(rows, sortKey, order).map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.dateText}</TableCell>
                <TableCell sx={{ fontWeight: 500 }}>
                  {row.description}
                </TableCell>
                {/* A dot in the color of the category, and its name */}
                <TableCell>
                  <Box
                    component='span'
                    // The same color as in the charts
                    sx={{
                      display: 'inline-block', width: 10, height: 10,
                      mr: 1.25, borderRadius: '50%',
                      backgroundColor: findCategory(row.category).color
                    }}
                  />
                  {row.category}
                </TableCell>
                {/* The sum in the original currency of the cost */}
                <TableCell align='right' sx={{ color: 'text.secondary' }}>
                  {formatMoney(row.sum, row.currency)}
                </TableCell>
                {/* The same sum in the currency of the report */}
                <TableCell align='right' sx={{ fontWeight: 600 }}>
                  {formatMoney(row.convertedSum, currency)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          {/* The total was already converted by the database */}
          <TableFooter>
            <TableRow>
              {/* Total takes the place of the first four columns */}
              <TableCell colSpan={4} sx={totalCellStyle}>Total</TableCell>
              {/* The total, in the currency of the report */}
              <TableCell align='right' sx={totalCellStyle}>
                {formatMoney(total, currency)}
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </TableContainer>
    </>
  );
}

export default ReportTable;
