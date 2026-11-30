// Вільно — one line-icon set for tabs, buttons and lists. Decorative: every use has a text label.
V.ico = (() => {
  const P = {
    brief: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M7 5h10M9 2.5h6"/>',
    day: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4"/><path class="cut" d="M4 10.500h16"/>',
    handed: '<path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5z"/>',
    approve: '<circle cx="12" cy="12" r="9"/><path class="cut" d="m8 12.3 2.8 2.7L16 9.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    me: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-4 4-6 7.5-6s6.500 2 7.500 6"/>',
    people: '<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 20c.7-3.700 3.300-5.500 6.500-5.500s5.800 1.800 6.500 5.500M16 5.200a3.500 3.500 0 0 1 0 6.600M18.500 15c1.700.8 2.700 2.500 3 5"/>',
    agent: '<path d="M11 3.500 13 9l5.500 2-5.500 2-2 5.500L9 13l-5.500-2L9 9zM18.500 15.500l.9 2.100 2.100.9-2.100.9-.9 2.100-.9-2.100-2.100-.9 2.100-.9z"/>',
    later: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.200l3.500 2"/>',
    drop: '<path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13"/>',
    auto: '<path d="M4 11a8 8 0 0 1 14-4.500L20 9M20 4v5h-5M20 13a8 8 0 0 1-14 4.500L4 15M4 20v-5h5"/>',
    check: '<path d="m5 12.500 4.500 4.500L19 7"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    back: '<path d="m14.500 5-7 7 7 7"/>',
    next: '<path d="m9.500 5 7 7-7 7"/>',
    tune: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>',
    help: '<path d="M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.200-1.500 2.400M12 18h.01"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4"/>',
    moon: '<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z"/>',
    undo: '<path d="M9 5 4 10l5 5M4 10h10a5.500 5.500 0 0 1 0 11h-3"/>',
    cup: '<path d="M5 8h12v7a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 10h1.500a2.500 2.500 0 0 1 0 5H17M9 2.500v2M13 2.500v2"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    stop: '<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/>',
    doc: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
    eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
    send: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    arrow: '<path d="M5 12h13M12.500 6l6 6-6 6"/>',
    warn: '<path d="M12 4 2.500 20h19zM12 10v4.500M12 17.200h.01"/>',
  };
  return (n, s = 22) => `<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
})();
