const s = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const I = {
  help: s('<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 115 .200c0 1.800-2.500 1.900-2.500 3.800M12 16.800v.100"/>'),
  gear: s('<path d="M5 7h8M17 7h2M5 12h2M11 12h8M5 17h6M15 17h4"/><circle class="f" cx="15" cy="7" r="2"/><circle class="f" cx="9" cy="12" r="2"/><circle class="f" cx="13" cy="17" r="2"/>'),
  pause: s('<path d="M8 5v14M16 5v14"/>'), play: s('<path d="M8 5l11 7-11 7z"/>'), x: s('<path d="M6 6l12 12M18 6L6 18"/>'),
  snd2: s('<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'),
  snd1: s('<path d="M4 10v4h3l5 4V6L7 10z"/><path d="M16 9a4 4 0 010 6"/>'), snd0: s('<path d="M4 10v4h3l5 4V6L7 10zM16 10l4 4M20 10l-4 4"/>'),
  ship: s('<path class="f" d="M12 2l3 9 6 7-6-1.500L13.500 21h-3L9 16.500 3 18l6-7z"/><path d="M12 7v5"/>'),
  cal: s('<circle class="f" cx="12" cy="12" r="4.200"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400"/>'),
  list: s('<path class="f" d="M5 17l5-11 9 7z"/><circle cx="5" cy="17" r="1.700"/><circle cx="10" cy="6" r="1.700"/><circle cx="19" cy="13" r="1.700"/>'),
  light: s('<path d="M12 2l2.200 7.800L22 12l-7.800 2.200L12 22l-2.200-7.800L2 12l7.800-2.200z"/>'), home: s('<path d="M4 11l8-7 8 7v9H4z"/>'), copy: s('<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>'),
  kills: s('<path class="f" d="M12 4l6 3 2 6-4 6H8l-4-5 2-7z"/><path d="M9 9l2 1M14 13l1 2"/>'), closes: s('<path class="f" d="M5 18L8 6l11 3-3 10z"/>'),
  big: s('<path class="f" d="M12 3l8.500 6-3.200 10H6.700L3.500 9z"/><path d="M12 9v6M9 12h6"/>'), score: s('<path class="f" d="M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.300L12 17l-5.600 3.200 1.200-6.300L3 9.600l6.300-.8z"/>'),
  chain: s('<path d="M4 17l5-9 6 5 5-8"/><circle class="f" cx="4" cy="17" r="2"/><circle class="f" cx="9" cy="8" r="2"/><circle class="f" cx="15" cy="13" r="2"/><circle class="f" cx="20" cy="5" r="2"/>'), time: s('<circle class="f" cx="12" cy="13" r="8"/><path d="M12 8v5l3 2M9 2h6"/>'),
  hunter: s('<path class="f" d="M20 12l-9 3-7 6 3-9-3-9 7 6z"/>'), cutter: s('<circle class="f" cx="12" cy="12" r="4"/><path d="M12 2c4 1 5 4 3 7M22 12c-1 4-4 5-7 3M12 22c-4-1-5-4-3-7M2 12c1-4 4-5 7-3"/>'),
};
