// helper function to calculate time take for player to answer question 
// used to display on player's results page
export const calculateTimeTaken = (startIso, endIso) => {
  if (!startIso || !endIso) {
    return null; // Cannot calculate if either timestamp is missing
  }
  try {
    const startTime = new Date(startIso).getTime();
    const endTime = new Date(endIso).getTime();
    if (isNaN(startTime) || isNaN(endTime)) return null; // Invalid date format
    const diffSeconds = (endTime - startTime) / 1000;
    return diffSeconds >= 0 ? diffSeconds.toFixed(1) : null; // Only return non-negative times, formatted
  } catch (error) {
    return error; // Error during date parsing
  }
};
