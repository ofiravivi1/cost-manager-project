/*
 * HomePage.jsx
 * The first screen of the site. It shows this month at a glance: the
 * total, the categories, the latest costs and the year so far.
 */
import { useEffect, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
// The parts of this screen
import CategoryTiles from '../components/CategoryTiles.jsx';
import HomeHeader from '../components/HomeHeader.jsx';
import LatestCosts from '../components/LatestCosts.jsx';
import RatesLine from '../components/RatesLine.jsx';
import YearPanel from '../components/YearPanel.jsx';
import { getHomeSummary, loadHome } from '../homeData.js';
import { currencies } from '../rates.js';

/*
 * SectionTitle
 * Draws the title of a part of the screen, with a link next to it.
 * Parameters (props): title - the title of a part of the screen.
 *                     linkText - the text of the link next to it.
 *                     onClick - function that opens the other screen.
 * Returns: the JSX of the title and the link, on the same row.
 */
function SectionTitle({ title, linkText, onClick }) {
  return (
    <Box
      sx={{
        display: 'flex', flexWrap: 'wrap', alignItems: 'center',
        justifyContent: 'space-between', columnGap: 2.5
      }}
    >
      <Typography variant='h2'>{title}</Typography>
      {/* It looks like a link, and works like a button */}
      <Link
        component='button'
        onClick={onClick}
        // High enough to click easily, also on a phone
        sx={{ fontSize: 16, fontWeight: 600, minHeight: 44 }}
      >
        {linkText}
      </Link>
    </Box>
  );
}

/*
 * HomePage
 * Draws the Home screen.
 * Parameters (props):
 *   onSelectPage - function that opens another screen by its id.
 * Returns: the JSX of the screen, or null until the costs are loaded.
 */
function HomePage({ onSelectPage }) {
  const [currency, setCurrency] = useState(currencies[0]);
  // The stored costs and the rates, or null before they are loaded
  const [home, setHome] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Load the costs once, when the screen opens
  useEffect(() => {
    /*
     * load
     * Loads the costs, or keeps the message of what went wrong.
     * Parameters: none.
     * Returns: a Promise that resolves when the loading is over.
     */
    const load = async () => {
      try {
        setHome(await loadHome());
      } catch (error) {
        // For example, when the stored data is corrupted
        setErrorMessage(error.message);
      }
    };
    load();
  }, []);

  if (errorMessage !== '') {
    return <Alert severity='error'>{errorMessage}</Alert>;
  }
  // Nothing is drawn during the short loading
  if (home === null) {
    return null;
  }
  // Everything the screen shows, in the chosen currency
  const summary = getHomeSummary(home.reports, home.rates, currency);

  return (
    <>
      {/* A warning when the saved rates are used */}
      {home.ratesWarning !== '' && (
        <Alert severity='warning' sx={{ mb: 3 }}>{home.ratesWarning}</Alert>
      )}
      <HomeHeader
        summary={summary}
        currency={currency}
        onCurrencyChange={setCurrency}
        onAddCost={() => onSelectPage('add')}
      />

      {/* The categories of this month */}
      <SectionTitle
        title='Where it went'
        linkText='See the charts'
        onClick={() => onSelectPage('charts')}
      />
      <CategoryTiles tiles={summary.tiles} currency={currency} />

      {/* The latest costs, with the year next to them */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.75, mt: 5 }}>
        <Paper
          component='section'
          // The latest costs are wider than the year
          sx={{
            flex: '3 1 320px', minWidth: 0, borderRadius: '20px',
            px: { xs: 2.5, sm: 4 }, pt: 3, pb: 2
          }}
        >
          <SectionTitle
            // The link opens the Monthly Report screen
            title='Latest costs'
            linkText='See the full report'
            onClick={() => onSelectPage('report')}
          />
          <LatestCosts costs={summary.latestCosts} currency={currency} />
        </Paper>
        {/* The totals of the year */}
        <YearPanel summary={summary} currency={currency} />
      </Box>

      {/* The exchange rates that were used in this screen */}
      <RatesLine
        currency={currency}
        rates={home.rates}
        onOpenSettings={() => onSelectPage('settings')}
      />
    </>
  );
}

export default HomePage;
