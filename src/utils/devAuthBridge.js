import { AUTH_TOKEN_KEY, AUTH_TOKEN_TYPE_KEY, AUTH_USER_KEY } from '../config/api';

export function applyDevAuthBridge() {
  if (!import.meta.env.DEV) {
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const devToken = params.get('dev_token');
  const devUser = params.get('dev_user');
  const tokenType = params.get('token_type');

  if (!devToken || !devUser || !tokenType) {
    return;
  }

  let decodedUser;

  try {
    decodedUser = JSON.parse(decodeURIComponent(devUser));
  } catch {
    console.error('Dev auth bridge: failed to decode dev_user');
    return;
  }

  localStorage.setItem(AUTH_TOKEN_KEY, devToken);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(decodedUser));
  localStorage.setItem(AUTH_TOKEN_TYPE_KEY, tokenType);

  window.history.replaceState({}, '', '/dashboard');
}
