// Dark mode is switched off: the app always renders light. Set NEXT_PUBLIC_DARK_MODE=1 at build time to
// bring back the system default and the toggle. Read at call time so tests can stub it.
export const darkModeEnabled = () => process.env.NEXT_PUBLIC_DARK_MODE === "1";
