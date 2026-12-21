/*
 * App.jsx
 * The main component of the Cost Manager application.
 * It shows the navigation bar at the top and, below it, the screen
 * that the user chose in the menu.
 */
import { useState } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import Container from '@mui/material/Container';
import NavBar from './components/NavBar.jsx';
import AddCostPage from './pages/AddCostPage.jsx';
import ReportPage from './pages/ReportPage.jsx';
import ChartsPage from './pages/ChartsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

// The screens of the application, in the order they appear in the menu.
// Each screen has a unique id, the text of its menu button and the
// component that draws it.
const pages = [
  { id: 'add', label: 'Add Cost', component: AddCostPage },
  { id: 'report', label: 'Monthly Report', component: ReportPage },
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

  // Find the screen object that matches the selected id
  const currentPage = pages.find((page) => page.id === currentPageId);
  const CurrentPageComponent = currentPage.component;

  return (
    <>
      {/* CssBaseline resets the browser default styles (MUI) */}
      <CssBaseline />
      <NavBar
        pages={pages}
        currentPageId={currentPageId}
        onSelectPage={setCurrentPageId}
      />
      {/* The selected screen is drawn inside a centered container */}
      <Container maxWidth="md" sx={{ py: 4 }}>
        <CurrentPageComponent />
      </Container>
    </>
  );
}

export default App;
