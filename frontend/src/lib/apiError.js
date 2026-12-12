export const getApiErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again.",
) => {
  // The backend returned a response .

  const serverMessage = error.response?.data?.message;

  if (serverMessage) {
    return serverMessage;
  }

  // The request took too long.

  if (error.code === "ECONNABORTED") {
    return "The request timed out. Please try again.";
  }

  // The request was made but no response was received.
  if (!error.response) {
    return "Unable to connect to the server. Check your internet connection and try again.";
  }

  return fallback;
};
