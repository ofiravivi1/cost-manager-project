/*
 * sortCosts.js
 * Puts the costs of the report in the order the user chose.
 */

// The ways to sort. The two order names are written on the button that
// turns the order around: first the ascending one, then the descending
export const sortOptions = [
  {
    value: 'date', label: 'Date',
    orderNames: { asc: 'Oldest first', desc: 'Newest first' }
  },
  {
    value: 'category', label: 'Category',
    orderNames: { asc: 'A to Z', desc: 'Z to A' }
  },
  // Sums are compared after they were converted to one currency
  {
    value: 'sum', label: 'Sum',
    orderNames: { asc: 'Lowest first', desc: 'Highest first' }
  },
  {
    value: 'description', label: 'Description',
    orderNames: { asc: 'A to Z', desc: 'Z to A' }
  }
];

// How to compare two costs in every way of sorting. The answer is
// negative when the first cost should be before the second one
const comparers = {
  date: (first, second) => first.day - second.day,
  category: (first, second) =>
    first.category.localeCompare(second.category),
  sum: (first, second) => first.convertedSum - second.convertedSum,
  description: (first, second) =>
    first.description.localeCompare(second.description)
};

/*
 * sortCosts
 * This is a pure function: it returns a new array, and the original one
 * stays in its order.
 * Parameters: costs - array of the rows of the report.
 *             sortKey - one of the values of sortOptions.
 *             order - 'asc' or 'desc'.
 * Returns: a new sorted array. Costs that are equal stay by their date.
 */
export function sortCosts(costs, sortKey, order) {
  const direction = order === 'asc' ? 1 : -1;
  return costs.toSorted((first, second) =>
    direction * comparers[sortKey](first, second) ||
      comparers.date(first, second)
  );
}
