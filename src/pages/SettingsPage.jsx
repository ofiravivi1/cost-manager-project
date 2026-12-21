/*
 * SettingsPage.jsx
 * The Settings screen. The user sets here the URL the exchange rates are
 * fetched from. Before a new URL is saved, the rates are fetched from it
 * once, so only a URL that returns valid rates is saved. An empty field
 * goes back to the default URL of our deployed rates.json file.
 */
import { useEffect, useRef, useState } from 'react';
// The MUI components this screen is built from
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
// The rates module keeps the URL in localStorage and fetches the rates
import {
  defaultRatesUrl,
  fetchRates,
  getRatesUrl,
  saveRatesUrl
} from '../rates.js';

/*
 * isWebUrl
 * Checks whether a text is a full web address (http or https).
 * Parameters: urlText - the text the user typed.
 * Returns: true if the text is an http or https URL, otherwise false.
 */
function isWebUrl(urlText) {
  // The URL constructor throws an Error when the text is not a URL
  try {
    const url = new URL(urlText);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    // Text like 'abc' is not a URL at all
    return false;
  }
}

/*
 * SettingsPage
 * Draws the Settings screen with the exchange rates URL field.
 * Parameters: none.
 * Returns: the JSX of the screen.
 */
function SettingsPage() {
  // The text in the URL field; it starts with the URL in use now
  const [urlText, setUrlText] = useState(() => getRatesUrl());
  // The message under the field: { severity, text }, or null for none
  const [message, setMessage] = useState(null);
  // True while the rates are fetched from the new URL
  const [isChecking, setIsChecking] = useState(false);
  // False once the user leaves the screen (the screen is removed)
  const isOnScreenRef = useRef(true);

  // Mark the screen as shown, and as left when React removes it
  useEffect(() => {
    isOnScreenRef.current = true;
    return () => {
      isOnScreenRef.current = false;
    };
  }, []);

  /*
   * updateUrlText
   * Saves the new text of the URL field and hides the old message.
   * Parameters: newText - the text the user typed.
   * Returns: nothing.
   */
  const updateUrlText = (newText) => {
    setUrlText(newText);
    setMessage(null);
  };

  /*
   * restoreDefaultUrl
   * Removes the saved URL, so the default URL is used again.
   * Parameters: none.
   * Returns: nothing.
   */
  const restoreDefaultUrl = () => {
    // An empty string tells saveRatesUrl to remove the saved URL
    saveRatesUrl('');
    setUrlText(defaultRatesUrl);
    // Tell the user which URL is used now
    setMessage({
      severity: 'success',
      text: 'The default exchange rates URL is used again.'
    });
  };

  /*
   * handleSubmit
   * Checks the typed URL, fetches the rates from it and saves it only
   * when valid rates were received.
   * Parameters: event - the submit event of the form.
   * Returns: a Promise that resolves when the check is over.
   */
  const handleSubmit = async (event) => {
    // Stop the browser from reloading the page
    event.preventDefault();
    const cleanUrl = urlText.trim();

    // An empty field means "use the default URL"
    if (cleanUrl === '') {
      restoreDefaultUrl();
      return;
    }
    // Only a full web address can be fetched; our site runs on https,
    // so Chrome usually blocks http addresses and https is suggested
    if (!isWebUrl(cleanUrl)) {
      setMessage({
        severity: 'error',
        text: 'Please enter a full URL that starts with https://'
      });
      return;
    }

    // Fetch the rates once, so a broken URL is never saved
    setIsChecking(true);
    try {
      // fetchRates throws an Error when the rates are not valid
      await fetchRates(cleanUrl);
      // The user left the screen during the check: save nothing, so an
      // old check never replaces a URL the user chose later
      if (!isOnScreenRef.current) {
        return;
      }
      // We got here, so the rates are valid and the URL can be saved
      saveRatesUrl(cleanUrl);
      setUrlText(cleanUrl);
      setMessage({
        severity: 'success',
        text: 'The URL was saved. The exchange rates were loaded from it.'
      });
    } catch (error) {
      // The URL is not saved, and the old URL stays in use
      setMessage({
        severity: 'error',
        text: `${error.message}. The URL was not saved.`
      });
    } finally {
      // Unlock the field and the buttons in both cases
      setIsChecking(false);
    }
  };

  return (
    <Stack spacing={3}>
      {/* The title of the screen and a short explanation */}
      <div>
        {/* h1 for the page structure, h4 for the size */}
        <Typography variant='h4' component='h1'>
          Settings
        </Typography>
        {/* Gray text, so it looks less important than the title */}
        <Typography sx={{ color: 'text.secondary' }}>
          Choose the URL the exchange rates are fetched from. Leave the
          field empty to use the default URL.
        </Typography>
      </div>

      {/* noValidate: we check the URL ourselves in handleSubmit */}
      <Paper
        component='form'
        variant='outlined'
        onSubmit={handleSubmit}
        noValidate
        sx={{ p: 3 }}
      >
        <Stack spacing={2}>
          {/* The URL field; it is locked while the URL is checked */}
          <TextField
            label='Exchange rates URL'
            type='url'
            value={urlText}
            onChange={(event) => updateUrlText(event.target.value)}
            disabled={isChecking}
            // The default URL is shown under the field as a hint
            helperText={`Default: ${defaultRatesUrl}`}
            fullWidth
          />

          {/* The result of the last save, or what went wrong */}
          {message !== null && (
            <Alert severity={message.severity}>{message.text}</Alert>
          )}

          {/* Save checks the URL first; the second button resets it */}
          <Stack direction='row' spacing={2}>
            {/* The button text shows that the URL is being checked */}
            <Button type='submit' variant='contained' disabled={isChecking}>
              {isChecking ? 'Checking...' : 'Save'}
            </Button>
            {/* A normal button (not submit): it skips the URL check */}
            <Button
              variant='outlined'
              onClick={restoreDefaultUrl}
              disabled={isChecking}
            >
              Use Default URL
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Stack>
  );
}

export default SettingsPage;
