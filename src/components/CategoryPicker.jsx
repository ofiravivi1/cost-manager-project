/*
 * CategoryPicker.jsx
 * The buttons of the Add Cost screen that choose the category.
 */
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { categories } from '../categories.js';
import { siteColors } from '../theme.js';
import CategoryIcon from './CategoryIcon.jsx';

/*
 * CategoryPicker
 * Draws the buttons and marks the category that was chosen.
 * Parameters (props):
 *   selectedName - the name of the chosen category.
 *   onSelect - function called with the name of the clicked category.
 * Returns: the JSX of the title and one button for every category.
 */
function CategoryPicker({ selectedName, onSelect }) {
  return (
    <Box role='group' aria-labelledby='category-title'>
      <Typography
        id='category-title'
        sx={{ fontSize: 15, fontWeight: 600, mb: 1.5 }}
      >
        Category
      </Typography>
      {/* Four buttons in a row, or two on a narrow screen */}
      <Box
        sx={{
          display: 'grid', gap: 1.25,
          gridTemplateColumns: {
            xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)'
          }
        }}
      >
        {categories.map((category) => {
          // True when this is the category that was chosen
          const isSelected = category.name === selectedName;

          return (
            <ButtonBase
              key={category.name}
              // Tells screen readers which button is chosen
              aria-pressed={isSelected}
              onClick={() => onSelect(category.name)}
              // The chosen category has a dark frame and a light color
              sx={{
                flexDirection: 'column', alignItems: 'start', gap: 1.25,
                p: 1.75, border: '2px solid', borderRadius: '14px',
                borderColor: isSelected ? 'primary.main' : '#D5E1E1',
                backgroundColor: isSelected ? siteColors.soft : 'white',
                fontSize: 15, fontWeight: 500
              }}
            >
              {/* The icon is above the name */}
              <CategoryIcon category={category} />
              {category.name}
            </ButtonBase>
          );
        })}
      </Box>
    </Box>
  );
}

export default CategoryPicker;
