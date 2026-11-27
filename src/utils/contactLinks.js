export function buildWhatsAppLink(baseUrl, message) {
  if (!baseUrl) return '';
  const url = new URL(baseUrl);
  url.searchParams.set('text', message);
  return url.toString();
}
