// Only an explicit toggle is saved (new key, so values the old code saved on every
// visit don't count). Everyone else gets light, whatever the OS preference.
export const THEME_STORAGE_KEY = 'portfolio-pro-theme-choice';

export const getInitialTheme = () => {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  return stored === 'dark' ? 'dark' : 'light';
};
