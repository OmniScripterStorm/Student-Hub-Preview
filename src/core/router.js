/** Hash-based client router safe for GitHub Pages subpaths. */

export function parseRoute(hash = window.location.hash) {
  const clean = (hash || '#/home').replace(/^#\/?/, '');
  const parts = clean.split('/').filter(Boolean);
  return {
    view: parts[0] || 'home',
    params: parts.slice(1),
    raw: `#/${parts.join('/')}`,
  };
}

export function navigate(route) {
  window.location.hash = route.startsWith('#') ? route : `#/${route.replace(/^\//, '')}`;
}

export function onRouteChange(handler) {
  const listener = () => handler(parseRoute());
  window.addEventListener('hashchange', listener);
  listener();
  return () => window.removeEventListener('hashchange', listener);
}
