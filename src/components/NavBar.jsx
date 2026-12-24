/*
 * NavBar.jsx
 * The navigation bar shown at the top of every screen.
 * It shows the logo, the name and one button for every screen.
 */
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Logo from './Logo.jsx';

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
    <Container
      component='header'
      sx={{
        display: 'flex', flexWrap: 'wrap', alignItems: 'center',
        justifyContent: 'space-between', gap: 2, pt: 3.5
      }}
    >
      {/* A click on the logo opens the first screen (Home) */}
      <ButtonBase
        onClick={() => onSelectPage(pages[0].id)}
        sx={{
          gap: 1.5, minHeight: 44, borderRadius: 1,
          fontSize: 20, fontWeight: 600
        }}
      >
        {/* The drawing and the name of the site */}
        <Logo size={32} />
        Cost Manager
      </ButtonBase>
      {/* One button for every screen, in the order of the array */}
      <Box
        component='nav'
        aria-label='Main'
        sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}
      >
        {pages.map((page) => {
          // True when this button belongs to the screen shown now
          const isSelected = page.id === currentPageId;

          return (
            // The selected button is white, the others have no background
            <Button
              key={page.id}
              // Tells screen readers which screen is shown now
              aria-current={isSelected ? 'page' : undefined}
              // Clicking a button asks App to show that screen
              onClick={() => onSelectPage(page.id)}
              // White marks the screen that is shown now
              sx={{
                minHeight: 44, px: 2.25, borderRadius: '22px',
                color: isSelected ? 'primary.main' : 'text.secondary',
                backgroundColor: isSelected ? 'white' : 'transparent',
                fontWeight: isSelected ? 600 : 500
              }}
            >
              {page.label}
            </Button>
          );
        })}
      </Box>
    </Container>
  );
}

export default NavBar;
