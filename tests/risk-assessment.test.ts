import { describe, expect, it } from "vitest";
import { assessTechnicalEvidence, type EvidenceIndicator } from "../lib/risk/assessment";

const indicator = (overrides: Partial<EvidenceIndicator> = {}): EvidenceIndicator => ({
  id: "sample",
  label: "Signal de test",
  state: "confirmed",
  kind: "concern",
  severity: "high",
  confidence: "high",
  freshness: "fresh",
  source: "Source publique de test",
  checkedAt: "2026-11-29T00:00:00.000Z",
  explanation: "Donnée de test uniquement.",
  ...overrides,
});

describe("technical evidence assessment", () => {
  it("marks a fresh, high-confidence severe concern for priority review", () => {
    expect(assessTechnicalEvidence([indicator()]).level).toBe("priority_review");
  });

  it("does not treat unknown evidence as a clean result", () => {
    const result = assessTechnicalEvidence([
      indicator({ state: "unknown", kind: "neutral" }),
    ]);
    expect(result.level).toBe("indeterminate");
    expect(result.unknownSignals).toBe(1);
  });

  it("does not let protective signals cancel confirmed concerns", () => {
    const result = assessTechnicalEvidence([
      indicator(),
      indicator({ id: "protective", kind: "protective", severity: "low" }),
    ]);
    expect(result.level).toBe("priority_review");
    expect(result.protectiveSignals).toBe(1);
  });

  it("downgrades stale concerns instead of presenting them as current", () => {
    const result = assessTechnicalEvidence([indicator({ freshness: "stale" })]);
    expect(result.level).toBe("review");
    expect(result.staleSignals).toBe(1);
  });

  it("returns no alerts observed without claiming the service is safe", () => {
    const result = assessTechnicalEvidence([
      indicator({ state: "not_observed", kind: "concern" }),
    ]);
    expect(result.level).toBe("no_alerts_observed");
    expect(result.disclaimer).toContain("ne certifie pas");
  });

  it("keeps contradictory evidence indeterminate when no concern is confirmed", () => {
    const result = assessTechnicalEvidence([
      indicator({ state: "conflicting", kind: "neutral" }),
    ]);
    expect(result.level).toBe("indeterminate");
    expect(result.conflictingSignals).toBe(1);
  });
});
