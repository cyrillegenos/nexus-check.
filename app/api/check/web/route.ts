import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { normalizeDomain } from "@/lib/validation/domain";

export const runtime = "nodejs";

const requestSchema = z.object({
  query: z.string().trim().min(3).max(2048),
});

type DnsAnswer = { name?: string; type?: number; TTL?: number; data?: string };
type DnsResponse = { Status?: number; Answer?: DnsAnswer[] };
type RdapResponse = {
  ldhName?: string;
  handle?: string;
  status?: string[];
  events?: { eventAction?: string; eventDate?: string }[];
  nameservers?: { ldhName?: string }[];
  entities?: { roles?: string[]; vcardArray?: unknown[] }[];
};

async function lookupRdap(domain: string) {
  const endpoint = `https://rdap.org/domain/${encodeURIComponent(domain)}`;
  const response = await fetch(endpoint, {
    headers: { accept: "application/rdap+json, application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });

  if (response.status === 404) return { status: "not_found" as const };
  if (!response.ok) return { status: "unavailable" as const };

  const raw = await response.text();
  if (raw.length > 1_000_000) return { status: "unavailable" as const };
  const data = JSON.parse(raw) as RdapResponse;
  const eventDate = (action: string) =>
    data.events?.find((event) => event.eventAction?.toLowerCase() === action)?.eventDate ?? null;
  const registrar = data.entities?.find((entity) => entity.roles?.includes("registrar"));
  let registrarName: string | null = null;
  const vcard = registrar?.vcardArray?.[1];
  if (Array.isArray(vcard)) {
    const fn = vcard.find((entry) => Array.isArray(entry) && entry[0] === "fn");
    if (Array.isArray(fn) && typeof fn[3] === "string") registrarName = fn[3];
  }

  return {
    status: "available" as const,
    name: data.ldhName ?? domain,
    handle: data.handle ?? null,
    registrar: registrarName,
    createdAt: eventDate("registration"),
    updatedAt: eventDate("last changed"),
    expiresAt: eventDate("expiration"),
    statuses: (data.status ?? []).slice(0, 12),
    nameservers: (data.nameservers ?? []).map((item) => item.ldhName).filter(Boolean).slice(0, 12),
  };
}

type CtEntry = {
  id?: string;
  issuer_name?: string;
  common_name?: string;
  name_value?: string;
  not_before?: string;
  not_after?: string;
};

async function lookupCertificateTransparency(domain: string) {
  const endpoint = new URL("https://crt.sh/");
  endpoint.searchParams.set("q", domain);
  endpoint.searchParams.set("output", "json");
  const response = await fetch(endpoint, {
    headers: { accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(9000),
  });

  if (!response.ok) return { status: "unavailable" as const, entries: [] };
  const reader = response.body?.getReader();
  if (!reader) return { status: "unavailable" as const, entries: [] };

  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > 1_000_000) {
        await reader.cancel();
        return { status: "too_large" as const, entries: [] };
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const raw = new TextDecoder().decode(
    chunks.reduce((all, chunk) => {
      const merged = new Uint8Array(all.length + chunk.length);
      merged.set(all);
      merged.set(chunk, all.length);
      return merged;
    }, new Uint8Array()),
  );
  const parsed = JSON.parse(raw) as CtEntry[];
  if (!Array.isArray(parsed)) return { status: "unavailable" as const, entries: [] };

  const unique = new Map<string, CtEntry>();
  for (const item of parsed) {
    const key = [item.id, item.common_name, item.not_before, item.not_after].join("|");
    if (!unique.has(key)) unique.set(key, item);
  }

  const entries = [...unique.values()].slice(0, 12).map((item) => ({
    id: item.id ?? null,
    commonName: item.common_name ?? null,
    names: (item.name_value ?? "").split("\\n").map((name) => name.trim()).filter(Boolean).slice(0, 10),
    issuer: item.issuer_name ?? null,
    validFrom: item.not_before ?? null,
    validUntil: item.not_after ?? null,
  }));
  return { status: entries.length ? "available" as const : "no_records" as const, entries };
}

const recordTypes = [
  { type: "A", code: 1 },
  { type: "AAAA", code: 28 },
  { type: "MX", code: 15 },
  { type: "TXT", code: 16 },
  { type: "NS", code: 2 },
  { type: "CAA", code: 257 },
] as const;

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
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Corps de requête JSON invalide." }, { status: 400 });
    }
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
    const spf = txt.filter((value) => value.replace(/^"+|"+$/g, "").trim().toLowerCase().startsWith("v=spf1"));
    const dmarcResponse = await lookupDns(`_dmarc.${domain}`, "TXT");
    const dmarc = (dmarcResponse.Answer ?? [])
      .map((answer) => answer.data ?? "")
      .filter((value) => value.replace(/^"+|"+$/g, "").trim().toLowerCase().startsWith("v=dmarc1"));
    const [rdap, certificateTransparency] = await Promise.all([
      lookupRdap(domain),
      lookupCertificateTransparency(domain).catch(() => ({ status: "unavailable" as const, entries: [] })),
    ]);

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
      registration: rdap,
      certificateTransparency,
      summary: {
        resolvesToAddress: hasAddress,
        hasMailServer: hasMx,
      },
      limitations: [
        "Les données RDAP proviennent du registre ou de son service RDAP et peuvent être masquées, incomplètes ou indisponibles.",
        "Les certificats CT sont des certificats publiquement journalisés, pas une mesure du certificat TLS actuellement présenté par le site.",
        "Cette analyse ne vérifie pas encore la connexion TLS en direct, la réputation ni les contenus du site.",
        "Les informations d'enregistrement ne prouvent pas l'identité réelle de l'exploitant du site.",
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
