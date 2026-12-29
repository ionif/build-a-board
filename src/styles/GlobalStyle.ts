import { createGlobalStyle } from 'styled-components';

/** Theme colours (as CSS variables, so SVG attributes can use them too), reset and page setup. */
export const GlobalStyle = createGlobalStyle`
  :root {
    --bg-primary: #121316;
    --bg-secondary: #1a1c22;
    --bg-tertiary: #22252c;
    --bg-glass: rgba(26, 28, 34, 0.75);
    --border-color: #2c2f3a;
    --border-color-active: #244a73;
    --text-main: #f3f4f6;
    --text-muted: #9ca3af;
    --accent-color: #244a73;
    --accent-color-hover: #17304b;
    --accent-bg: rgba(36, 74, 115, 0.15);
    --success-color: #10b981;
    --error-color: #ef4444;
    --font-sans: 'Inter', system-ui, -apple-system, sans-serif;
    --font-mono: 'SFMono-Regular', Consolas, Monaco, monospace;
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html,
  body,
  #root {
    width: 100vw;
    height: 100vh;
    overflow: hidden; /* no page-level scrolling or rubber banding; panels scroll themselves */
    background-color: var(--bg-primary);
    color: var(--text-main);
    font-family: var(--font-sans);
  }

  body {
    -webkit-font-smoothing: antialiased;
  }
`;
