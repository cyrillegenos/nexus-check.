import { NextRequest, NextResponse } from "next/server";
import { emailSearchSchema } from "@/lib/validation/search";
import { normalizeDomain } from "@/lib/validation/domain";

export const runtime = "nodejs";

type DnsAnswer = { data?: string };
type DnsResponse = { Status?: number; Answer?: DnsAnswer[] };

async function lookupDns(name: string, type: "MX" | "TXT"): Promise<DnsResponse> {
  const endpoint = new URL("https://cloudflare-dns.com/dns-query");
  endpoint.searchParams.set("name", name);
  endpoint.searchParams.set("type", type);
  const response = await fetch(endpoint, {
    headers: { accept: "application/dns-json" },
    cache: "no-store",
    signal: AbortSignal.timeout(7000),
  });
  if (!response.ok) throw new Error("DNS indisponible");
  return (await response.json()) as DnsResponse;
}

const cleanTxt = (value: string) => value.replace(/^"+|"+$/g, "").trim();

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête JSON invalide." }, { status: 400 });
  }

  const parsed = emailSearchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Saisissez une adresse e-mail valide." }, { status: 400 });
  }

  const email = parsed.data.query.trim();
  const domainPart = email.slice(email.lastIndexOf("@") + 1);
  let domain: string;
  try {
    domain = normalizeDomain(domainPart);
  } catch {
    return NextResponse.json({ error: "Le domaine de cette adresse n'est pas accepté." }, { status: 400 });
  }

  try {
    const [mxResponse, txtResponse, dmarcResponse] = await Promise.all([
      lookupDns(domain, "MX"),
      lookupDns(domain, "TXT"),
      lookupDns(`_dmarc.${domain}`, "TXT"),
    ]);

    const mx = (mxResponse.Answer ?? []).map((answer) => answer.data ?? "").filter(Boolean).slice(0, 20);
    const txt = (txtResponse.Answer ?? []).map((answer) => cleanTxt(answer.data ?? "")).filter(Boolean);
    const spf = txt.filter((value) => value.toLowerCase().startsWith("v=spf1"));
    const dmarc = (dmarcResponse.Answer ?? [])
      .map((answer) => cleanTxt(answer.data ?? ""))
      .filter((value) => value.toLowerCase().startsWith("v=dmarc1"));

    return NextResponse.json({
      email,
      domain,
      checkedAt: new Date().toISOString(),
      source: "Cloudflare DNS over HTTPS",
      mx: { found: mx.length > 0, records: mx },
      spf: { found: spf.length > 0, records: spf },
      dmarc: { found: dmarc.length > 0, records: dmarc },
      dkim: { status: "not_checked", reason: "La vérification DKIM nécessite un sélecteur fourni par le service e-mail." },
      limitations: [
        "Cette vérification porte sur la configuration publique du domaine, pas sur l'existence de cette boîte e-mail.",
        "Aucun message n'est envoyé et aucun compte n'est contacté.",
        "L'absence d'un enregistrement ne prouve pas une fraude ni une adresse invalide.",
      ],
    });
  } catch {
    return NextResponse.json({ error: "Le service DNS n'a pas répondu. Réessayez plus tard." }, { status: 502 });
  }
}
