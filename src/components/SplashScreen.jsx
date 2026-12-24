/*
 * SplashScreen.jsx
 * The opening of the site. The logo comes into focus on the light
 * background and then melts softly into the first screen.
 */
import ButtonBase from '@mui/material/ButtonBase';
import Box from '@mui/material/Box';
import { keyframes } from '@mui/material/styles';
import { siteColors } from '../theme.js';
import Logo from './Logo.jsx';

// The logo: blurred, then clear, and then it fades away
const showLogo = keyframes`
  from { opacity: 0; filter: blur(14px); transform: scale(0.97); }
  50%, 70% { opacity: 0.85; filter: blur(0); transform: scale(1); }
  to { opacity: 0; filter: blur(0); transform: scale(1); }
`;

// The light background: it disappears and uncovers the first screen
const uncoverPage = keyframes`
  to { opacity: 0; }
`;

/*
 * SplashScreen
 * Draws the opening until its animation ends or it is clicked.
 * Parameters (props):
 *   onFinish - function called when the opening is over.
 * Returns: the JSX of the opening, which covers the whole window.
 */
function SplashScreen({ onFinish }) {
  return (
    // A click anywhere skips the opening
    <ButtonBase
      disableRipple
      aria-label='Cost Manager, skip the opening'
      onClick={onFinish}
      // The animation of the logo also gets here, so check whose it is
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) {
          onFinish();
        }
      }}
      sx={{
        position: 'fixed', inset: 0, zIndex: 'modal',
        backgroundColor: siteColors.ground,
        // The logo is shown for about 2 seconds before this one starts
        animation: `${uncoverPage} 1s ease-in-out 1.7s forwards`
      }}
    >
      <Box
        component='span'
        sx={{
          display: 'flex', flexWrap: 'wrap', alignItems: 'center',
          justifyContent: 'center', gap: 3, p: 3, fontWeight: 600,
          // The text is smaller on a narrow screen
          fontSize: { xs: 40, sm: 56 }, letterSpacing: '-0.02em',
          animation: `${showLogo} 2s ease-out forwards`,
          // Without movement for users who asked their computer for it
          '@media (prefers-reduced-motion: reduce)': { animation: 'none' }
        }}
      >
        {/* The logo and the name of the site */}
        <Logo size={92} />
        Cost Manager
      </Box>
    </ButtonBase>
  );
}

export default SplashScreen;
