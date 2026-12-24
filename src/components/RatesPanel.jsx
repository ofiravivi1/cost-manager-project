/*
 * RatesPanel.jsx
 * The side panel of the Settings screen: how much one USD is worth in
 * each one of the other currencies.
 */
import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { currencies, fetchRates } from '../rates.js';
import { siteColors } from '../theme.js';

/*
 * RatesPanel
 * Fetches the rates from the URL and draws them.
 * Parameters (props):
 *   ratesUrl - the URL that is used now; a new URL loads new rates.
 * Returns: the JSX of the panel.
 */
function RatesPanel({ ratesUrl }) {
  // The rates that were loaded, or null when there are none
  const [rates, setRates] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const mainCurrency = currencies[0];

  // Load the rates when the screen opens and when the URL changes
  useEffect(() => {
    // False once these rates are not needed anymore
    let isNeeded = true;

    /*
     * loadRates
     * Fetches the rates and shows them, or shows what went wrong.
     * Parameters: none.
     * Returns: a Promise that resolves when the loading is over.
     */
    const loadRates = async () => {
      let newRates = null;
      let newMessage = '';
      try {
        newRates = await fetchRates(ratesUrl);
      } catch (error) {
        newMessage = `${error.message}.`;
      }
      // An old answer must not replace a newer one
      if (isNeeded) {
        setRates(newRates);
        setErrorMessage(newMessage);
      }
    };
    // Start loading, and forget the answer on leaving
    loadRates();
    // React calls it when the URL changes or the screen is left
    return () => {
      isNeeded = false;
    };
  }, [ratesUrl]);

  return (
    <Paper
      component='aside'
      aria-label='Rates in use'
      // The green side panel, like in the Add Cost screen
      sx={{
        flex: '1 1 300px', p: 3.5, pb: 2, borderRadius: '20px',
        backgroundColor: siteColors.panel
      }}
    >
      <Typography variant='h3' component='h2'>Rates in use</Typography>
      <Typography sx={{ fontSize: 28, fontWeight: 600, mb: 1 }}>
        {`1 ${mainCurrency} equals`}
      </Typography>
      {/* The reason why there are no rates to show */}
      {errorMessage !== '' && (
        <Typography sx={{ color: 'error.main', pb: 1.5 }}>
          {errorMessage}
        </Typography>
      )}
      {/* One row for every currency except the main one */}
      <Box component='ul' sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {rates !== null && currencies.slice(1).map((currency) => (
          <Box
            component='li'
            key={currency}
            // The currency is on the left, its rate on the right
            sx={{
              display: 'flex', justifyContent: 'space-between', py: 1.5,
              borderBottom: `1px solid ${siteColors.panelLine}`,
              '&:last-child': { border: 0 }
            }}
          >
            <span>{currency}</span>
            <Box component='span' sx={{ fontWeight: 600 }}>
              {/* Two digits after the point are enough here */}
              {rates[currency].toFixed(2)}
            </Box>
          </Box>
        ))}
      </Box>
    </Paper>
  );
}

export default RatesPanel;
