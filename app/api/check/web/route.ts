import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";

const requestSchema = z.object({
  query: z.string().trim().min(3).max(2048),
});

type DnsAnswer = { name?: string; type?: number; TTL?: number; data?: string };
type DnsResponse = { Status?: number; Answer?: DnsAnswer[] };

const recordTypes = [
  { type: "A", code: 1 },
  { type: "AAAA", code: 28 },
  { type: "MX", code: 15 },
  { type: "TXT", code: 16 },
] as const;

function normalizeDomain(input: string): string {
  const candidate = /^[a-z][a-z0-9+.-]*:\/\//i.test(input) ? input : `https://${input}`;
  const url = new URL(candidate);
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("Protocole non accepté.");
  if (url.username || url.password || url.port) throw new Error("Identifiants et ports personnalisés non acceptés.");
  const hostname = url.hostname.toLowerCase().replace(/\.$/, "");
  if (!hostname || hostname.length > 253 || hostname.includes(":")) throw new Error("Nom de domaine invalide.");
  if (hostname === "localhost" || hostname.endsWith(".localhost") || hostname.endsWith(".local") || hostname.endsWith(".internal")) {
    throw new Error("Les domaines locaux ou internes ne sont pas acceptés.");
  }
  if (/^\d+(\.\d+){3}$/.test(hostname)) throw new Error("Saisissez un nom de domaine, pas une adresse IP.");
  const labels = hostname.split(".");
  if (labels.length < 2 || labels.some((label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) {
    throw new Error("Nom de domaine invalide.");
  }
  return hostname;
}

async function lookupDns(name: string, type: string): Promise<DnsResponse> {
  const endpoint = new URL("https://cloudflare-dns.com/dns-query");
  endpoint.searchParams.set("name", name);
  endpoint.searchParams.set("type", type);
  const response = await fetch(endpoint, {
    headers: { accept: "application/dns-json" },
    cache: "no-store",
    signal: AbortSignal.timeout(7000),
  });
  if (!response.ok) throw new Error("Le service DNS public est temporairement indisponible.");
  return (await response.json()) as DnsResponse;
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Saisissez un nom de domaine ou une URL valide." }, { status: 400 });
    }

    let domain: string;
    try {
      domain = normalizeDomain(parsed.data.query);
    } catch (error) {
      return NextResponse.json({ error: error instanceof Error ? error.message : "Domaine invalide." }, { status: 400 });
    }

    const responses = await Promise.all(
      recordTypes.map(async ({ type }) => ({ type, result: await lookupDns(domain, type) })),
    );

    const records = responses.map(({ type, result }) => ({
      type,
      status: result.Status ?? null,
      answers: (result.Answer ?? []).map((answer) => answer.data ?? "").filter(Boolean).slice(0, 20),
    }));

    const txt = records.find((record) => record.type === "TXT")?.answers ?? [];
    const spf = txt.filter((value) => value.toLowerCase().startsWith('"v=spf1') || value.toLowerCase().startsWith("v=spf1"));
    const dmarcResponse = await lookupDns(`_dmarc.${domain}`, "TXT");
    const dmarc = (dmarcResponse.Answer ?? [])
      .map((answer) => answer.data ?? "")
      .filter((value) => value.toLowerCase().includes("v=dmarc1"));

    const hasAddress = records.some((record) => (record.type === "A" || record.type === "AAAA") && record.answers.length > 0);
    const hasMx = (records.find((record) => record.type === "MX")?.answers.length ?? 0) > 0;

    return NextResponse.json({
      domain,
      checkedAt: new Date().toISOString(),
      source: "Cloudflare DNS over HTTPS",
      records,
      emailSecurity: {
        spf: { found: spf.length > 0, records: spf },
        dmarc: { found: dmarc.length > 0, records: dmarc },
      },
      summary: {
        resolvesToAddress: hasAddress,
        hasMailServer: hasMx,
      },
      limitations: [
        "Cette analyse interroge les enregistrements DNS publics uniquement.",
        "Elle ne vérifie pas la réputation, les contenus du site, le certificat TLS ni l'identité de son propriétaire.",
        "L'absence d'un enregistrement observé ne constitue pas, à elle seule, une preuve de fraude.",
      ],
    });
  } catch (error) {
    const message = error instanceof Error && error.name === "TimeoutError"
      ? "Le service DNS n'a pas répondu à temps. Réessayez plus tard."
      : "Impossible d'effectuer la vérification DNS pour le moment.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
