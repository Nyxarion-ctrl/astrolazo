import { LANG } from '../config/lang.js';
const pick = (c) => (LANG[c] ? c : 'en');
export const LANGS = Object.keys(LANG);
export let lang = pick((new URLSearchParams(location.search).get('lang') || navigator.language || 'en').slice(0, 2).toLowerCase());
export const setLang = (c) => { lang = pick(c); };
export const t = (k, n) => (LANG[lang][k] ?? LANG.en[k] ?? k).replace('{n}', n);
