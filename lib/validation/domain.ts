export function normalizeDomain(input: string): string {
  const candidate = /^[a-z][a-z0-9+.-]*:\/\//i.test(input) ? input : `https://${input}`;
  const url = new URL(candidate);

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Protocole non accepté.");
  }
  if (url.username || url.password || url.port) {
    throw new Error("Identifiants et ports personnalisés non acceptés.");
  }

  const hostname = url.hostname.toLowerCase().replace(/\.$/, "");
  if (!hostname || hostname.length > 253 || hostname.includes(":")) {
    throw new Error("Nom de domaine invalide.");
  }
  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal")
  ) {
    throw new Error("Les domaines locaux ou internes ne sont pas acceptés.");
  }
  if (/^\d+(\.\d+){3}$/.test(hostname)) {
    throw new Error("Saisissez un nom de domaine, pas une adresse IP.");
  }

  const labels = hostname.split(".");
  if (
    labels.length < 2 ||
    labels.some((label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))
  ) {
    throw new Error("Nom de domaine invalide.");
  }

  return hostname;
}
