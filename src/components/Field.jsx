/*
 * Field.jsx
 * One field of a form, with its label above it. All the forms of the
 * site use it, so their fields look the same.
 */
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

/*
 * Field
 * Draws a text field, or a list to choose from when there are options.
 * Parameters (props):
 *   id - a unique id that connects the label to the field.
 *   label - the text above the field.
 *   options - optional array of { value, label, isDisabled }.
 *   width - optional, the width of the field in pixels.
 *   inputProps - optional, more settings of the input, like min and max.
 *   All the other props go to the TextField component of MUI.
 * Returns: the JSX of the label and the field.
 */
function Field({ id, label, options, width, inputProps, ...otherProps }) {
  return (
    <Box sx={{ width: width ?? '100%' }}>
      {/* The label; a click on it moves to the field */}
      <Typography
        component='label'
        htmlFor={id}
        sx={{ display: 'block', fontSize: 14, fontWeight: 600, mb: 0.75 }}
      >
        {label}
      </Typography>
      {/* A native list is simple, and works well on a phone too */}
      <TextField
        id={id}
        fullWidth
        select={options !== undefined}
        slotProps={{ select: { native: true }, htmlInput: inputProps }}
        {...otherProps}
      >
        {/* A text field has no options, so nothing is drawn for it */}
        {options?.map((option) => (
          <option
            // Every option has a different value
            key={option.value}
            value={option.value}
            disabled={option.isDisabled}
          >
            {option.label}
          </option>
        ))}
      </TextField>
    </Box>
  );
}

export default Field;
