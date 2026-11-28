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
    const rdap = await lookupRdap(domain);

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
      summary: {
        resolvesToAddress: hasAddress,
        hasMailServer: hasMx,
      },
      limitations: [
        "Les données RDAP proviennent du registre ou de son service RDAP et peuvent être masquées, incomplètes ou indisponibles.",
        "Cette analyse ne vérifie pas encore le certificat TLS, la réputation ni les contenus du site.",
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
