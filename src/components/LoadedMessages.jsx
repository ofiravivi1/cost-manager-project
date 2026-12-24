/*
 * LoadedMessages.jsx
 * The messages that can appear when the report or a chart is loaded.
 */
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';

/*
 * LoadedMessages
 * Draws an error, a warning or a note about missing costs.
 * Parameters (props):
 *   errorMessage - what went wrong, or an empty string.
 *   ratesWarning - a warning about the exchange rates, or undefined.
 *   emptyText - the message about missing costs, or an empty string.
 * Returns: the JSX of the messages, or null when there are none.
 */
function LoadedMessages({ errorMessage, ratesWarning, emptyText }) {
  // Keep only the messages that have a text
  const messages = [
    { severity: 'error', text: errorMessage },
    { severity: 'warning', text: ratesWarning ?? '' },
    { severity: 'info', text: emptyText }
  ].filter((message) => message.text !== '');

  // Draw nothing when there is nothing to say
  if (messages.length === 0) {
    return null;
  }
  return (
    <Stack spacing={2} sx={{ my: 2 }}>
      {/* Every kind of message appears once, so it is the key */}
      {messages.map((message) => (
        <Alert key={message.severity} severity={message.severity}>
          {message.text}
        </Alert>
      ))}
    </Stack>
  );
}

export default LoadedMessages;
