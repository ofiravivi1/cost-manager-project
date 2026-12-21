/*
 * NavBar.jsx
 * The navigation bar shown at the top of every screen.
 * It shows the application name and one button for every screen.
 */
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';

/*
 * NavBar
 * Draws the top bar with a button for each screen and marks the
 * button of the screen that is shown now.
 * Parameters (props):
 *   pages - array of screens, each with an id and a label.
 *   currentPageId - the id of the screen that is shown now.
 *   onSelectPage - function called with the id of the clicked screen.
 * Returns: the JSX of the navigation bar.
 */
function NavBar({ pages, currentPageId, onSelectPage }) {
  return (
    <AppBar position='static'>
      <Toolbar>
        {/* The application name on the left side of the bar */}
        <Typography variant='h6' component='div' sx={{ flexGrow: 1 }}>
          Cost Manager
        </Typography>
        {/* One button for every screen, in the order of the array */}
        <Box
          component='nav'
          sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}
        >
          {pages.map((page) => {
            // True when this button belongs to the screen shown now
            const isSelected = page.id === currentPageId;

            return (
              // The selected button gets a frame (outlined), the others not
              <Button
                key={page.id}
                color='inherit'
                variant={isSelected ? 'outlined' : 'text'}
                // Tells screen readers which screen is shown now
                aria-current={isSelected ? 'page' : undefined}
                // Clicking a button asks App to show that screen
                onClick={() => onSelectPage(page.id)}
              >
                {page.label}
              </Button>
            );
          })}
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default NavBar;
