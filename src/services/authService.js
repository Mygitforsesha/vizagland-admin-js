import { APP_URLS } from '../config/appConfig';
import { AUTH_TOKEN_KEY, AUTH_TOKEN_TYPE_KEY, AUTH_USER_KEY } from '../config/api';

export const ADMIN_ALLOWED_ROLES = ['admin'];

export function getStoredToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function getStoredUser() {
  const storedUser = localStorage.getItem(AUTH_USER_KEY);

  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser);
  } catch {
    return null;
  }
}

export function clearStoredSession() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
  localStorage.removeItem(AUTH_TOKEN_TYPE_KEY);
}

export function validateAuthSession(allowedRoles = ADMIN_ALLOWED_ROLES) {
  const token = getStoredToken();
  const user = getStoredUser();

  if (!token || !user?.user_role) {
    return { isValid: false, token: null, user: null };
  }

  if (!allowedRoles.includes(user.user_role)) {
    return { isValid: false, token: null, user: null };
  }

  return { isValid: true, token, user };
}

let isLoggingOut = false;

export function isLogoutInProgress() {
  return isLoggingOut;
}

export function redirectToPublicHome() {
  window.location.replace(APP_URLS.PUBLIC);
}

export function logout() {
  isLoggingOut = true;
  clearStoredSession();
  redirectToPublicHome();
}

export function handleUnauthorizedAccess() {
  if (isLoggingOut) {
    return;
  }

  clearStoredSession();
  redirectToPublicHome();
}
