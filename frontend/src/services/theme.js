// The theme is an attribute on <html>. index.css changes the colours for "dark".
// The choice is remembered in a small cookie. index.html reads it before the page is drawn.
export const currentTheme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme
  document.cookie = `theme=${theme}; path=/; max-age=31536000; SameSite=Lax`
}
