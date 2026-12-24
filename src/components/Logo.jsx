/*
 * Logo.jsx
 * The logo of the site: a ring with one part in another color, like a
 * small pie chart. The browser tab shows the same drawing, from
 * public/favicon.svg.
 */

/*
 * Logo
 * Draws the logo in the size that is needed.
 * Parameters (props): size - the width and the height in pixels.
 * Returns: the JSX of the logo. Screen readers skip it, because the
 *          name of the site is always written next to it.
 */
function Logo({ size }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 32 32'
      // Only the lines are drawn, without a fill
      fill='none'
      strokeWidth='6'
      aria-hidden='true'
    >
      {/* The large part of the ring, and then the small one */}
      <path d='M16 5a11 11 0 1 1-10.4 14.6' stroke='#0F6E70' />
      <path d='M5 15.6A11 11 0 0 1 12.4 5.6' stroke='#D9A03F' />
    </svg>
  );
}

export default Logo;
