// The callback host must be the one that set the host-only OAuth cookie.
export const productionOrigin = 'https://hevy-form.vercel.app';
export const callbackPath = '/api/auth/hevy/callback';
export const loginPath = '/api/auth/hevy/login';
export const destinations = new Map([
  ['home', '/app#home'], ['coach', '/app#coach'], ['exercises', '/app#exercises'],
  ['profile', '/app#profile'], ['body', '/app#body'], ['feedback', '/app/feedback'],
  ['recovery', '/app?bodyView=Recovery#body'], ['anatomy', '/app?bodyView=Anatomy#body'],
]);
export const attemptPrefix = '__Host-hevy_oauth_';
export const cookieFlags = 'HttpOnly; Secure; SameSite=Lax; Path=/';
export const loginFor = view => destinations.has(view) ? loginPath + '?view=' + view : loginPath;
