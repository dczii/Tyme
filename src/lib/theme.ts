export type Theme = 'light' | 'dark';

// A device preference, so logout deliberately leaves it alone.
const STORAGE_KEY = 'tyme_theme';

// Browser chrome colors; keep equal to --canvas in globals.css.
export const THEME_COLORS: Record<Theme, string> = { dark: '#0c0806', light: '#f7f1ea' };

// Inlined in <head> before first paint. The landing page (/) is always dark, so the
// class is withheld there. Must agree with applyTheme below.
export const THEME_BOOT_SCRIPT = `try{if(location.pathname!=='/'&&localStorage.getItem('${STORAGE_KEY}')==='light')document.documentElement.classList.add('light')}catch(e){}`;

export function readStoredTheme(): Theme {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark'; // storage blocked
  }
}

export function storeTheme(theme: Theme): void {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage blocked: the choice lasts until reload.
  }
}

export function applyTheme(theme: Theme, pathname: string): void {
  const effective: Theme = pathname === '/' ? 'dark' : theme;
  document.documentElement.classList.toggle('light', effective === 'light');
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', THEME_COLORS[effective]);
}
