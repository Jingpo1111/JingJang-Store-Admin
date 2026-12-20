// Central configuration for the Admin Dashboard API URL.
// Automatically detects local development vs deployed production;
// localStorage "jj_api_base" overrides both.
const isLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname);

export const API_BASE = window.localStorage.getItem('jj_api_base')
  || (isLocal ? 'http://localhost:3000' : 'https://api.jingjangstore.com');

export const LOGO = 'https://res.cloudinary.com/k9ybxprb/image/upload/f_auto,q_auto,c_limit,w_96/v1788942089/IMG_3840.png';
export const DELETE_PASSWORD = '15102006';
