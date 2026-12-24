/*
 * RatesLine.jsx
 * The line at the bottom of the Home screen: how much the chosen
 * currency is worth in the other ones, with a link to the settings.
 */
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import { convertAmount, currencies } from '../rates.js';

/*
 * RatesLine
 * Draws the value of the chosen currency in the other ones.
 * Parameters (props):
 *   currency - the currency that was chosen on the Home screen.
 *   rates - a valid exchange rates object.
 *   onOpenSettings - function that opens the Settings screen.
 * Returns: the JSX of the line.
 */
function RatesLine({ currency, rates, onOpenSettings }) {
  // The chosen currency is not compared to itself
  const otherCurrencies = currencies.filter((other) => other !== currency);

  return (
    <Box
      sx={{
        display: 'flex', flexWrap: 'wrap', alignItems: 'center',
        justifyContent: 'center', gap: 1.25, mt: 3.5, fontSize: 15
      }}
    >
      {/* The settings icon: two lines with a circle on each one */}
      <Box
        component='svg'
        viewBox='0 0 20 20'
        aria-hidden='true'
        sx={{
          width: 20, height: 20, fill: 'none', stroke: 'currentColor',
          strokeWidth: 1.75, strokeLinecap: 'round', color: 'primary.main'
        }}
      >
        {/* The two lines, and then the two circles */}
        <path d='M2.5 6.5h6M13.5 6.5h4M2.5 13.5h4M11.5 13.5h6' />
        <circle cx='11' cy='6.5' r='2.25' />
        <circle cx='9' cy='13.5' r='2.25' />
      </Box>
      {/* The currency the user chose at the top */}
      <Box component='span' sx={{ fontWeight: 600 }}>
        {`1 ${currency} equals`}
      </Box>
      {/* One white label for every other currency */}
      {otherCurrencies.map((other) => (
        <Box
          component='span'
          key={other}
          sx={{
            px: 1.5, py: 0.6, borderRadius: '14px',
            backgroundColor: 'white'
          }}
        >
          {/* How much one unit of the chosen currency is */}
          {`${convertAmount(1, currency, other, rates).toFixed(2)} ${other}`}
        </Box>
      ))}
      {/* The rates come from the URL in the settings */}
      <Link
        component='button'
        onClick={onOpenSettings}
        sx={{ fontSize: 15, fontWeight: 600, minHeight: 44 }}
      >
        Change in Settings
      </Link>
    </Box>
  );
}

export default RatesLine;
