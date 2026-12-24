/*
 * App.jsx
 * The main component of the Cost Manager application.
 * It shows the navigation bar at the top and, below it, the screen
 * that the user chose in the menu. When the site opens, the logo covers
 * everything for a moment.
 */
import { useState } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';
import { ThemeProvider } from '@mui/material/styles';
// The bar at the top, the opening and the five screens
import NavBar from './components/NavBar.jsx';
import SplashScreen from './components/SplashScreen.jsx';
import HomePage from './pages/HomePage.jsx';
import AddCostPage from './pages/AddCostPage.jsx';
import ReportPage from './pages/ReportPage.jsx';
import ChartsPage from './pages/ChartsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
// The colors and the font of the whole site
import { theme } from './theme.js';

// The screens of the application, in the order they appear in the menu.
// Each screen has a unique id, the text of its menu button and the
// component that draws it.
const pages = [
  { id: 'home', label: 'Home', component: HomePage },
  { id: 'add', label: 'Add cost', component: AddCostPage },
  { id: 'report', label: 'Monthly report', component: ReportPage },
  { id: 'charts', label: 'Charts', component: ChartsPage },
  { id: 'settings', label: 'Settings', component: SettingsPage },
];

/*
 * App
 * Keeps the id of the selected screen in the state and shows it.
 * Parameters: none.
 * Returns: the JSX of the whole application.
 */
function App() {
  // The id of the screen that is shown now (the first screen at start)
  const [currentPageId, setCurrentPageId] = useState(pages[0].id);
  // True only when the site has just been opened
  const [isOpening, setIsOpening] = useState(true);

  // Find the screen object that matches the selected id
  const currentPage = pages.find((page) => page.id === currentPageId);
  const CurrentPageComponent = currentPage.component;

  return (
    // The theme gives the colors and the font to all the MUI components
    <ThemeProvider theme={theme}>
      {/* CssBaseline resets the browser default styles (MUI) */}
      <CssBaseline />
      <NavBar
        pages={pages}
        currentPageId={currentPageId}
        onSelectPage={setCurrentPageId}
      />
      {/* The selected screen is drawn inside a centered container */}
      <Container component='main' sx={{ pt: 6, pb: 8 }}>
        {/* Home uses onSelectPage for its links to the other screens */}
        <CurrentPageComponent onSelectPage={setCurrentPageId} />
      </Container>
      {/* The opening covers the page and is removed when it is over */}
      {isOpening && <SplashScreen onFinish={() => setIsOpening(false)} />}
    </ThemeProvider>
  );
}

export default App;
