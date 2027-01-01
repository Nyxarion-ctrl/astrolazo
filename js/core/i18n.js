import { LANG } from '../config/lang.js';
const code = (new URLSearchParams(location.search).get('lang') || navigator.language || 'en').slice(0, 2).toLowerCase();
export const lang = LANG[code] ? code : 'en';
export const t = (k, n) => (LANG[lang][k] ?? LANG.en[k] ?? k).replace('{n}', n);
