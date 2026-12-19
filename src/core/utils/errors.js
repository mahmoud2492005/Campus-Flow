/** Turns Axios errors into things the UI can render. */

export function errorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return (
    error?.response?.data?.message ||
    error?.friendlyMessage ||
    error?.message ||
    fallback
  );
}

export function fieldErrors(error) {
  return error?.response?.data?.errors || {};
}

export function errorStatus(error) {
  return error?.response?.status ?? error?.status ?? null;
}
