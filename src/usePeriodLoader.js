/*
 * usePeriodLoader.js
 * A React hook that the report and the two charts share. It keeps the
 * choices of the form (month, year and currency) and loads what they
 * asked for, first for the current month and then on every submit.
 */
import { useEffect, useState } from 'react';
import { getCurrentPeriod } from './period.js';
import { currencies } from './rates.js';

/*
 * getFirstChoices
 * Builds the choices the form starts with: now, in the main currency.
 * Parameters: none.
 * Returns: an object with month, year (as text, like in the field) and
 *          currency.
 */
function getFirstChoices() {
  const { month, year } = getCurrentPeriod();
  return { month: month, year: String(year), currency: currencies[0] };
}

/*
 * usePeriodLoader
 * Keeps the state of one form and loads the periods the user asks for.
 * Parameters: loadPeriod - async function that gets currency, year and
 *             month in one object and returns what the screen shows.
 *             It must be defined outside of the component.
 * Returns: an object with choices, updateChoice, submit, loaded (null
 *          when there is nothing to show), errorMessage and isLoading.
 */
export function usePeriodLoader(loadPeriod) {
  const [choices, setChoices] = useState(getFirstChoices);
  // The choices that were asked for last
  const [request, setRequest] = useState(getFirstChoices);
  // What is shown now, and the message when something went wrong
  const [loaded, setLoaded] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  // The screen starts by loading the current month
  const [isLoading, setIsLoading] = useState(true);

  // The effect runs when the screen opens and after every new request
  useEffect(() => {
    // False once this request is not needed anymore
    let isNeeded = true;

    /*
     * load
     * Loads the requested period and shows it, or shows what went wrong.
     * Parameters: none.
     * Returns: a Promise that resolves when the loading is over.
     */
    const load = async () => {
      let newLoaded = null;
      let newMessage = '';
      try {
        // The year is text in the form, so convert it to a number
        newLoaded = await loadPeriod({
          ...request, year: Number(request.year)
        });
      } catch (error) {
        newMessage = error.message;
      }
      // The user may have left the screen in the meantime
      if (isNeeded) {
        setLoaded(newLoaded);
        setErrorMessage(newMessage);
        setIsLoading(false);
      }
    };

    // Start loading, and forget the answer on leaving
    load();
    return () => {
      isNeeded = false;
    };
  }, [loadPeriod, request]);

  /*
   * updateChoice
   * Replaces one choice and keeps the others.
   * Parameters: choiceName - the name of the choice, like 'year'.
   *             choice - the new choice.
   * Returns: nothing.
   */
  const updateChoice = (choiceName, choice) => {
    setChoices((oldChoices) => ({ ...oldChoices, [choiceName]: choice }));
  };

  /*
   * submit
   * Loads the current choices, when the button of the form is clicked.
   * Parameters: none.
   * Returns: nothing.
   */
  const submit = () => {
    setIsLoading(true);
    // A new object, so the same choices can be loaded again
    setRequest({ ...choices });
  };

  return {
    choices, updateChoice, submit, loaded, errorMessage, isLoading
  };
}
