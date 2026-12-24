/*
 * categories.js
 * The categories of the costs: their names, colors and icons. All the
 * screens use this list, so a category looks the same everywhere.
 */

// Every category has a pastel color for the charts (color), a light one
// for the background of its icon (tint) and a dark one for the icon
// itself (ink). The iconPath is the drawing of the icon in SVG format.
export const categories = [
  {
    name: 'Food',
    color: '#F0C987',
    tint: '#FBEED6',
    ink: '#94650F',
    iconPath: 'M7 3v7M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 21V3c-3 1-4 5-4 9h4'
  },
  // Rent, electricity and everything of the home
  {
    name: 'Housing',
    color: '#7CC4BF',
    tint: '#DDF0EE',
    ink: '#2A7F7A',
    iconPath: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6'
  },
  // Fuel, parking and repairs
  {
    name: 'Car',
    color: '#9DB8E0',
    tint: '#E4EBF7',
    ink: '#4A69A3',
    iconPath: 'M4 16v-4l2-6h12l2 6v4zM4 12h16M6 16v3M18 16v3'
  },
  // Studies, books and courses
  {
    name: 'Education',
    color: '#EBA69B',
    tint: '#FAE5E1',
    ink: '#A94F42',
    iconPath: 'M2 9l10-5 10 5-10 5zM6 11.5V17c3 2.5 9 2.5 12 0v-5.5'
  },
  // The four categories of the second row
  {
    name: 'Health',
    color: '#A6DDF0',
    tint: '#E1F1F9',
    ink: '#2F7296',
    // The drawing is long, so its two parts are joined
    iconPath: [
      'M12 20C5 15 3 12 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9',
      '1.5C21 12 19 15 12 20z'
    ].join(' ')
  },
  // Movies, concerts and going out
  {
    name: 'Entertainment',
    color: '#B99BDA',
    tint: '#EEE7F6',
    ink: '#7A5BA3',
    // The drawing is long, so its two parts are joined
    iconPath: [
      'M3 7h18v3.5a1.5 1.5 0 0 0 0 3V17H3v-3.5a1.5 1.5 0 0 0',
      '0-3zM14 7v10'
    ].join(' ')
  },
  // Clothes, presents and things for the home
  {
    name: 'Shopping',
    color: '#B9D29A',
    tint: '#EAF2DF',
    ink: '#577529',
    iconPath: 'M5 8h14l1 12H4zM9 10V7a3 3 0 0 1 6 0v3'
  },
  // Always the last one; see otherCategory below
  {
    name: 'Other',
    color: '#C5CFD2',
    tint: '#ECF0F1',
    ink: '#5A6D72',
    // The drawing is long, so its two parts are joined
    iconPath: [
      'M6 12a1 1 0 1 1-2 0a1 1 0 1 1 2 0M13 12a1 1 0 1 1-2 0a1 1 0',
      '1 1 2 0M20 12a1 1 0 1 1-2 0a1 1 0 1 1 2 0'
    ].join(' ')
  }
];

// The category of everything that does not fit the others
export const otherCategory = categories[categories.length - 1];

/*
 * normalizeCategory
 * Writes every category in the same way: first letter upper case and
 * the rest lower case. So 'FOOD', 'food' and 'Food' all become 'Food',
 * and the charts show one category instead of three.
 * Parameters: categoryText - the category as it was saved or typed.
 * Returns: the category in its uniform spelling.
 */
export function normalizeCategory(categoryText) {
  const trimmedText = String(categoryText).trim();
  // Upper case for the first letter, lower case for all the others
  const firstLetter = trimmedText.charAt(0).toUpperCase();
  return `${firstLetter}${trimmedText.slice(1).toLowerCase()}`;
}

/*
 * findCategory
 * Finds the colors and the icon of a category by its name.
 * Parameters: categoryName - the name of the category, in any spelling.
 * Returns: the matching object of the list. A category that is not in
 *          the list (for example, an old one) gets the look of Other.
 */
export function findCategory(categoryName) {
  const cleanName = normalizeCategory(categoryName);
  return categories.find((category) => category.name === cleanName) ??
    otherCategory;
}
