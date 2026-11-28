import { NextRequest, NextResponse } from "next/server";
import { isSupportedCountry, parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/max";
import { phoneSearchSchema } from "@/lib/validation/search";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête JSON invalide." }, { status: 400 });
  }

  const parsed = phoneSearchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Saisissez un numéro de téléphone au format international ou national." }, { status: 400 });
  }

  const input = parsed.data.query.trim();
  const requestedCountry = parsed.data.country ?? "CI";
  const defaultCountry: CountryCode = isSupportedCountry(requestedCountry) ? requestedCountry : "CI";
  // An explicit international prefix takes precedence over the default country.
  const phone = parsePhoneNumberFromString(input, defaultCountry);

  if (!phone) {
    return NextResponse.json({
      error: "Le numéro n'a pas pu être interprété. Ajoutez l'indicatif international, par exemple +225."
    }, { status: 422 });
  }

  const possible = phone.isPossible();
  const valid = phone.isValid();
  const numberType = phone.getType() ?? "UNKNOWN";

  return NextResponse.json({
    input,
    normalized: phone.number,
    internationalFormat: phone.formatInternational(),
    nationalFormat: phone.formatNational(),
    checkedAt: new Date().toISOString(),
    country: phone.country ?? null,
    countryCallingCode: `+${phone.countryCallingCode}`,
    nationalNumber: phone.nationalNumber,
    possible,
    valid,
    numberType,
    status: valid ? "valid" : possible ? "possible_but_unconfirmed" : "invalid",
    source: "libphonenumber-js · métadonnées de numérotation",
    limitations: [
      "La validité indique la conformité aux plans de numérotation connus, pas que le numéro est attribué, actif ou joignable.",
      "Le type de ligne est une classification du plan de numérotation, pas l'identification de l'opérateur actuel.",
      "La portabilité des numéros peut rendre toute déduction d'opérateur à partir du préfixe inexacte.",
      "Les numéros nationaux sans indicatif sont interprétés avec le pays sélectionné par défaut (Côte d'Ivoire).",
      "Aucun propriétaire, emplacement, compte ou signalement privé n'est recherché."
    ]
  });
}
