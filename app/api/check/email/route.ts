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
const commonDkimSelectors = ["default", "google", "selector1", "selector2", "k1", "s1", "s2", "mail"];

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
    const [mxResponse, txtResponse, dmarcResponse, dkimResponses] = await Promise.all([
      lookupDns(domain, "MX"),
      lookupDns(domain, "TXT"),
      lookupDns(`_dmarc.${domain}`, "TXT"),
      Promise.all(commonDkimSelectors.map(async (selector) => ({
        selector,
        response: await lookupDns(`${selector}._domainkey.${domain}`, "TXT").catch(() => ({ Status: 2, Answer: [] }))
      }))),
    ]);

    const mx = (mxResponse.Answer ?? []).map((answer) => answer.data ?? "").filter(Boolean).slice(0, 20);
    const txt = (txtResponse.Answer ?? []).map((answer) => cleanTxt(answer.data ?? "")).filter(Boolean);
    const spf = txt.filter((value) => value.toLowerCase().startsWith("v=spf1"));
    const dmarc = (dmarcResponse.Answer ?? [])
      .map((answer) => cleanTxt(answer.data ?? ""))
      .filter((value) => value.toLowerCase().startsWith("v=dmarc1"));
    const dkimFound = dkimResponses.flatMap(({ selector, response }) => {
      const records = (response.Answer ?? []).map((answer) => cleanTxt(answer.data ?? "")).filter((value) => value.toLowerCase().includes("v=dkim1") || value.toLowerCase().includes("p="));
      return records.length ? [{ selector, records }] : [];
    });
    const dmarcPolicy = dmarc[0]?.match(/(?:^|;)\s*p\s*=\s*(none|quarantine|reject)/i)?.[1]?.toLowerCase() ?? null;
    const hasNullMx = mx.some((record) => /^0\s+\.?$/i.test(record.trim()));
    const warnings: string[] = [];
    if (spf.length > 1) warnings.push("Plusieurs enregistrements SPF ont été détectés. Cela peut rendre la politique SPF invalide.");
    if (dmarc.length > 1) warnings.push("Plusieurs enregistrements DMARC ont été détectés. La configuration doit être examinée.");
    if (mx.length === 0) warnings.push("Aucun enregistrement MX n'a été observé.");
    if (hasNullMx) warnings.push("Le domaine publie un enregistrement Null MX et indique ne pas recevoir d'e-mails.");

    return NextResponse.json({
      email,
      domain,
      checkedAt: new Date().toISOString(),
      source: "Cloudflare DNS over HTTPS",
      mx: { found: mx.length > 0 && !hasNullMx, records: mx, nullMx: hasNullMx },
      spf: { found: spf.length > 0, records: spf, multipleRecords: spf.length > 1 },
      dmarc: { found: dmarc.length > 0, records: dmarc, policy: dmarcPolicy },
      dkim: {
        status: dkimFound.length ? "found" : "not_found_among_common_selectors",
        selectorsChecked: commonDkimSelectors,
        selectorsFound: dkimFound,
        reason: dkimFound.length
          ? "Un ou plusieurs enregistrements DKIM ont été trouvés parmi les sélecteurs courants testés."
          : "Aucun DKIM n'a été trouvé parmi les sélecteurs courants testés. Le domaine peut utiliser un autre sélecteur.",
      },
      warnings,
      limitations: [
        "Cette vérification porte sur la configuration publique du domaine, pas sur l'existence, la réception ou la réputation de cette boîte précise.",
        "DKIM est recherché uniquement sur une liste limitée de sélecteurs courants. Un sélecteur personnalisé peut ne pas être détecté.",
        "Aucun message n'est envoyé et aucun compte n'est contacté.",
        "L'absence d'un enregistrement ne prouve pas une fraude ni une adresse invalide.",
        "Les politiques DNS peuvent changer et certains fournisseurs filtrent ou retardent les réponses."
      ],
    });
  } catch {
    return NextResponse.json({ error: "Le service DNS n'a pas répondu. Réessayez plus tard." }, { status: 502 });
  }
}
