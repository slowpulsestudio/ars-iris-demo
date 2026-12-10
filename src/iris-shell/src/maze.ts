declare global {
  interface Window {
    mazeUniversalSnippetApiKey?: string;
  }
}

export function installMazeSnippet(apiKey: string | undefined) {
  if (!apiKey) {
    console.warn('Maze tracking is disabled: VITE_MAZE_API_KEY is not configured.');
    return;
  }

  try {
    if (!window.sessionStorage.getItem('maze-us')) {
      window.sessionStorage.setItem('maze-us', String(Date.now()));
    }
  } catch (error) {
    console.warn('Maze could not access session storage.', error);
  }

  const script = document.createElement('script');
  script.src = `https://snippet.maze.co/maze-universal-loader.js?apiKey=${encodeURIComponent(apiKey)}`;
  script.async = true;
  const source = Array.from(document.querySelectorAll<HTMLScriptElement>('script[type="module"][src]'))
    .find((element) => element.src === import.meta.url);
  if (source?.nonce) script.nonce = source.nonce;
  script.onerror = () => console.error('Maze tracking failed to load.');
  document.head.appendChild(script);
  window.mazeUniversalSnippetApiKey = apiKey;
}

installMazeSnippet(import.meta.env.VITE_MAZE_API_KEY);
