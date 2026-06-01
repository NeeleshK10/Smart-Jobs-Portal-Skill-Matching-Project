// Tailwind v4 is loaded via the Vite plugin (no PostCSS needed).
// This empty config exists to stop Vite from walking up the directory
// tree and picking up an unrelated postcss.config.js from a parent
// folder (e.g. C:\Users\<you>\Downloads\postcss.config.js), which
// would fail with "Cannot find module 'tailwindcss'".
export default { plugins: {} };
