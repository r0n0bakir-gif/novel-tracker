// WHY: all cover images are proxied through wsrv.nl to bypass CORS / hotlink
// restrictions on third-party image hosts.
export function proxyImg(url) {
  if (!url) return "";
  if (url.startsWith("data:") || url.startsWith("/")) return url;
  return `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=300&output=webp`;
}
