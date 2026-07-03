import { ApiError } from '../services/api';

export function formatApiErrors(error){
  if (error.errors) {
    const messages = Object.values(error.errors).flat();
    if (messages.length > 0) {
      return messages.join(' ');
    }
  }

  return error.message;
}

export function getFieldErrors(error) {
  if (!error.errors) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(error.errors).map(([field, messages]) => [field, messages[0] ?? '']),
  );
}
