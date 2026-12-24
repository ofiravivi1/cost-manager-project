/*
 * PageTitle.jsx
 * The title at the top of a screen, with a short explanation below it.
 */
import Typography from '@mui/material/Typography';

/*
 * PageTitle
 * Draws the title of one screen.
 * Parameters (props): title - the name of the screen.
 *                     children - the explanation below the title.
 * Returns: the JSX of the title and the explanation.
 */
function PageTitle({ title, children }) {
  return (
    <div>
      <Typography variant='h1'>{title}</Typography>
      {/* Gray text, so it looks less important than the title */}
      <Typography sx={{ color: 'text.secondary', mt: 1 }}>
        {children}
      </Typography>
    </div>
  );
}

export default PageTitle;
