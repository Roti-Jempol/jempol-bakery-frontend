const DEFAULT_LOOKER_EMBED_URL =
  'https://lookerstudio.google.com/embed/reporting/851eed76-b929-4534-ab1a-23cb5c8e0f3a/page/GK4EG';

export function normalizeLookerEmbedUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';

  try {
    const parsed = new URL(trimmed);
    const isLookerHost =
      parsed.hostname === 'datastudio.google.com' ||
      parsed.hostname === 'lookerstudio.google.com';

    if (!isLookerHost) return trimmed;

    parsed.hostname = 'lookerstudio.google.com';
    let pathname = parsed.pathname.replace(/^\/u\/\d+(?=\/)/, '');
    if (pathname.startsWith('/reporting/')) {
      pathname = `/embed${pathname}`;
    }
    parsed.pathname = pathname;
    return parsed.toString();
  } catch {
    return trimmed;
  }
}

export function getLookerEmbedUrl(url) {
  const rawUrl =
    url !== undefined
      ? url
      : import.meta.env.VITE_LOOKER_EMBED_URL || DEFAULT_LOOKER_EMBED_URL;
  return normalizeLookerEmbedUrl(rawUrl);
}
