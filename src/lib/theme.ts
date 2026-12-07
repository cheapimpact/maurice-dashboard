export const THEME_MODES = ["system", "light", "dark"] as const;
export type ThemeMode = (typeof THEME_MODES)[number];

/** usePersistentState key (stored as "dash:v1:theme"). */
export const THEME_KEY = "theme";

/** Inline script for <head>: applies the stored theme before first paint. */
export const themeScript = `try{var t=JSON.parse(localStorage.getItem("dash:v1:${THEME_KEY}"));if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
