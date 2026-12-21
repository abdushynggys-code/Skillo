const productionOrigin = "https://skillo-learn.vercel.app";
const legacyProductionHosts = new Set(["english-boost-delta.vercel.app"]);

export function siteOrigin() {
  return legacyProductionHosts.has(window.location.hostname) ? productionOrigin : window.location.origin;
}

export function redirectLegacyProductionDomain() {
  if (!legacyProductionHosts.has(window.location.hostname)) return false;
  const destination = new URL(window.location.href);
  const canonical = new URL(productionOrigin);
  destination.protocol = canonical.protocol;
  destination.host = canonical.host;
  window.location.replace(destination.toString());
  return true;
}
