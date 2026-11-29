export type EvidenceState = "confirmed" | "not_observed" | "unknown" | "conflicting";
export type EvidenceKind = "concern" | "protective" | "neutral";
export type EvidenceSeverity = "low" | "moderate" | "high" | "critical";
export type EvidenceConfidence = "low" | "medium" | "high";
export type EvidenceFreshness = "fresh" | "stale" | "unknown";

export type EvidenceIndicator = {
  id: string;
  label: string;
  state: EvidenceState;
  kind: EvidenceKind;
  severity: EvidenceSeverity;
  confidence: EvidenceConfidence;
  freshness: EvidenceFreshness;
  source: string | null;
  checkedAt: string | null;
  explanation: string;
};

export type TechnicalAttentionLevel =
  | "no_alerts_observed"
  | "informational"
  | "review"
  | "priority_review"
  | "indeterminate";

export type TechnicalAssessment = {
  level: TechnicalAttentionLevel;
  confirmedConcerns: number;
  protectiveSignals: number;
  unknownSignals: number;
  conflictingSignals: number;
  staleSignals: number;
  reasons: string[];
  disclaimer: string;
};

const severityRank: Record<EvidenceSeverity, number> = {
  low: 1,
  moderate: 2,
  high: 3,
  critical: 4,
};

const confidenceRank: Record<EvidenceConfidence, number> = {
  low: 1,
  medium: 2,
  high: 3,
};

/**
 * Produces a technical review priority, never a fraud probability or verdict.
 * Missing and unknown evidence is deliberately not treated as reassuring.
 */
export function assessTechnicalEvidence(
  indicators: EvidenceIndicator[],
): TechnicalAssessment {
  const confirmedConcerns = indicators.filter(
    (item) => item.state === "confirmed" && item.kind === "concern",
  );
  const protectiveSignals = indicators.filter(
    (item) => item.state === "confirmed" && item.kind === "protective",
  );
  const unknownSignals = indicators.filter((item) => item.state === "unknown");
  const conflictingSignals = indicators.filter((item) => item.state === "conflicting");
  const staleSignals = indicators.filter((item) => item.freshness === "stale");

  let level: TechnicalAttentionLevel = "no_alerts_observed";

  for (const item of confirmedConcerns) {
    const severe = severityRank[item.severity] >= 3;
    const trusted = confidenceRank[item.confidence] >= 2;
    const stale = item.freshness === "stale";

    if (severe && trusted && !stale) {
      level = "priority_review";
      break;
    }
    if (level !== "priority_review" && (severe || trusted)) {
      level = "review";
    } else if (level === "no_alerts_observed") {
      level = "informational";
    }
  }

  if (
    confirmedConcerns.length === 0 &&
    (unknownSignals.length > 0 || conflictingSignals.length > 0)
  ) {
    level = "indeterminate";
  }

  const reasons: string[] = [];
  if (confirmedConcerns.length) {
    reasons.push(`${confirmedConcerns.length} signal(aux) de préoccupation confirmé(s) nécessite(nt) une interprétation.`);
  }
  if (unknownSignals.length) {
    reasons.push(`${unknownSignals.length} signal(aux) reste(nt) inconnu(s) ou indisponible(s).`);
  }
  if (conflictingSignals.length) {
    reasons.push(`${conflictingSignals.length} signal(aux) présente(nt) des informations contradictoires.`);
  }
  if (staleSignals.length) {
    reasons.push(`${staleSignals.length} signal(aux) utilise(nt) des données anciennes.`);
  }
  if (!reasons.length) {
    reasons.push("Aucun signal de préoccupation confirmé dans les éléments fournis.");
  }

  return {
    level,
    confirmedConcerns: confirmedConcerns.length,
    protectiveSignals: protectiveSignals.length,
    unknownSignals: unknownSignals.length,
    conflictingSignals: conflictingSignals.length,
    staleSignals: staleSignals.length,
    reasons,
    disclaimer:
      "Ce niveau indique une priorité de vérification technique. Il ne mesure pas une probabilité de fraude, ne certifie pas qu'un service est sûr et ne constitue jamais un jugement sur une personne.",
  };
}
