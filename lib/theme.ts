export const THEME_STORAGE_KEY = "daily-brief-theme";

/**
 * Runs before first paint to apply the saved theme (or the system preference
 * when nothing is saved) so the page never flashes the wrong palette.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var k=${JSON.stringify(THEME_STORAGE_KEY)};var s=localStorage.getItem(k);var d=s==="dark"?true:s==="light"?false:window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;
