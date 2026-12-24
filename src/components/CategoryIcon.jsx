/*
 * CategoryIcon.jsx
 * The small icon of a category, inside a square in a light color.
 */
import Box from '@mui/material/Box';

/*
 * CategoryIcon
 * Draws the icon of one category inside a colored square.
 * Parameters (props): category - an object from the categories.js list.
 * Returns: the JSX of the icon. Screen readers skip it, because the
 *          name of the category is always written next to it.
 */
function CategoryIcon({ category }) {
  return (
    <Box
      component='span'
      aria-hidden='true'
      // The icon is in the middle of the square
      sx={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flex: 'none', width: 36, height: 36, borderRadius: '11px',
        backgroundColor: category.tint
      }}
    >
      {/* The drawing itself: lines in the dark color of the category */}
      <svg
        width='20'
        height='20'
        viewBox='0 0 24 24'
        fill='none'
        stroke={category.ink}
        strokeWidth='2'
        // Round ends make the lines look softer
        strokeLinecap='round'
        strokeLinejoin='round'
      >
        <path d={category.iconPath} />
      </svg>
    </Box>
  );
}

export default CategoryIcon;
