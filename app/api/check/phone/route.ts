import { NextRequest, NextResponse } from "next/server";
import { phoneSearchSchema } from "@/lib/validation/search";

export const runtime = "nodejs";

const callingCodes: Record<string, string> = {
  "1": "Plan de numérotation nord-américain",
  "20": "Égypte", "27": "Afrique du Sud", "30": "Grèce", "31": "Pays-Bas",
  "32": "Belgique", "33": "France", "34": "Espagne", "39": "Italie",
  "44": "Royaume-Uni", "49": "Allemagne", "212": "Maroc", "213": "Algérie",
  "216": "Tunisie", "221": "Sénégal", "223": "Mali", "225": "Côte d’Ivoire",
  "226": "Burkina Faso", "227": "Niger", "228": "Togo", "229": "Bénin",
  "230": "Maurice", "231": "Liberia", "233": "Ghana", "234": "Nigeria",
  "237": "Cameroun", "241": "Gabon", "242": "Congo", "243": "RD Congo",
  "250": "Rwanda", "254": "Kenya", "255": "Tanzanie", "256": "Ouganda",
  "260": "Zambie", "261": "Madagascar", "262": "La Réunion / Mayotte",
  "351": "Portugal", "352": "Luxembourg", "353": "Irlande", "358": "Finlande",
  "380": "Ukraine", "420": "Tchéquie", " pul": "Inconnu",
  "852": "Hong Kong", "853": "Macao", "855": "Cambodge", "856": "Laos",
  "86": "Chine", "81": "Japon",
  "82": "Corée du Sud", "91": "Inde", "971": "Émirats arabes unis",
  "972": "Israël", "966": "Arabie saoudite",
  "61": "Australie", "64": "Nouvelle-Zélande", "7": "Russie / Kazakhstan",
};
const entries = Object.entries(callingCodes).filter(([code]) => /^\d+$/.test(code)).sort((a,b) => b[0].length-a[0].length);

export async function POST(request: NextRequest) {
  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Corps de requête JSON invalide." }, { status: 400 }); }

  const parsed = phoneSearchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Saisissez un numéro de téléphone au format international ou national." }, { status: 400 });

  const original = parsed.data.query.trim();
  const digits = original.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) {
    return NextResponse.json({ error: "Le numéro doit contenir entre 7 et 15 chiffres." }, { status: 400 });
  }
  const international = original.startsWith("+");
  const match = international ? entries.find(([code]) => digits.startsWith(code)) : undefined;
  return NextResponse.json({
    input: original,
    normalized: international ? `+${digits}` : digits,
    checkedAt: new Date().toISOString(),
    format: "accepted",
    international,
    countryCallingCode: match?.[0] ? `+${match[0]}` : null,
    countryOrRegion: match?.[1] ?? null,
    countryStatus: international ? (match ? "identified" : "unknown") : "not_provided",
    limitations: [
      "Ce contrôle valide uniquement une structure de numéro, pas son attribution ni son activité.",
      "Le pays ou la région est déduit du préfixe international, pas de la position de la personne.",
      "Aucun opérateur, propriétaire, adresse, compte ou signalement privé n'est recherché.",
      "Un format accepté ne prouve pas qu'un numéro est joignable ou fiable.",
    ],
  });
}
