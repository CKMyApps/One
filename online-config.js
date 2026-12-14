
// ONE — Online Multiplayer Configuration
// CK My Apps

const ONE_ONLINE_SITE = '';
const ONE_API_ORIGIN = '';

function onlineDestination(href, lang, site = ONE_ONLINE_SITE) {
  if (!site) return null;

  try {
    const source = new URL(href);
    const target = new URL(site);

    if (
      source.hostname !== 'ckmyapps.github.io' ||
      target.protocol !== 'https:' ||
      target.origin === source.origin ||
      target.username ||
      target.password
    ) return null;

    target.search = '';
    target.hash = '';

    target.searchParams.set('online', '1');

    if (['en', 'el'].includes(lang)) {
      target.searchParams.set('lang', lang);
    }

    const code = source.searchParams.get('room');

    if (code && /^[A-F0-9]{12}$/i.test(code)) {
      target.searchParams.set('room', code.toUpperCase());
    }

    return target.href;

  } catch {
    return null;
  }
}
