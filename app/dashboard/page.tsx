"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity, ArrowLeft, ArrowUpRight, Building2, CheckCircle2,
  CircleAlert, Globe2, LayoutDashboard, LockKeyhole, Mail,
  Phone, Search, ShieldCheck, ShieldEllipsis
} from "lucide-react";

type ModuleId = "phone" | "email" | "web" | "business";

const modules = [
  { id: "phone" as const, name: "Téléphone", label: "PHONE CHECK", description: "Contrôle du format et préparation à l'analyse des signalements publics.", icon: Phone, placeholder: "+225 07 00 00 00 00" },
  { id: "email" as const, name: "Adresse e-mail", label: "EMAIL CHECK", description: "Contrôle de syntaxe et préparation à l'analyse du domaine et de ses protections.", icon: Mail, placeholder: "contact@exemple.com" },
  { id: "web" as const, name: "Site web", label: "WEB CHECK", description: "Contrôle de l'URL avant l'analyse du certificat et des signaux publics.", icon: Globe2, placeholder: "https://exemple.com" },
  { id: "business" as const, name: "Entreprise", label: "BUSINESS CHECK", description: "Recherche guidée dans le registre officiel public des entreprises en Côte d'Ivoire.", icon: Building2, placeholder: "Nom commercial ou numéro RCCM" },
];

type PhoneResult = {
  input: string; normalized: string; internationalFormat: string; nationalFormat: string;
  checkedAt: string; country: string | null; countryCallingCode: string;
  nationalNumber: string; possible: boolean; valid: boolean; numberType: string;
  status: "valid" | "possible_but_unconfirmed" | "invalid"; source: string; limitations: string[];
};

type EmailResult = {
  email: string; domain: string; checkedAt: string; source: string;
  mx: { found: boolean; records: string[] };
  spf: { found: boolean; records: string[] };
  dmarc: { found: boolean; records: string[] };
  dkim: { status: string; reason: string; selectorsFound: { selector: string; records: string[] }[] };
  warnings: string[];
  limitations: string[];
};

type BusinessResult = { query: string; checkedAt: string; source: string; sourceUrl: string; limitations: string[]; };

type WebResult = {
  domain: string;
  checkedAt: string;
  source: string;
  records: { type: string; answers: string[] }[];
  emailSecurity: { spf: { found: boolean; records: string[] }; dmarc: { found: boolean; records: string[] } };
  registration: {
    status: "available" | "not_found" | "unavailable";
    name?: string;
    handle?: string | null;
    registrar?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
    expiresAt?: string | null;
    statuses?: string[];
    nameservers?: string[];
  };
  certificateTransparency: {
    status: "available" | "no_records" | "unavailable" | "too_large";
    entries: { id: string | null; commonName: string | null; names: string[]; issuer: string | null; validFrom: string | null; validUntil: string | null }[];
  };
  summary: { resolvesToAddress: boolean; hasMailServer: boolean };
  limitations: string[];
};

export default function DashboardPage() {
  const [active, setActive] = useState<ModuleId>("web");
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [webResult, setWebResult] = useState<WebResult | null>(null);
  const [emailResult, setEmailResult] = useState<EmailResult | null>(null);
  const [phoneResult, setPhoneResult] = useState<PhoneResult | null>(null);
  const [businessResult, setBusinessResult] = useState<BusinessResult | null>(null);
  const current = useMemo(() => modules.find((item) => item.id === active)!, [active]);

  function chooseModule(id: ModuleId) {
    setActive(id);
    setQuery("");
    setError("");
    setSubmitted(false);
    setWebResult(null);
    setEmailResult(null);
    setPhoneResult(null);
    setBusinessResult(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    setSubmitted(false);
    if (!value) {
      setError("Saisissez une information à examiner.");
      return;
    }
    let valid = true;
    if (active === "email") valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    if (active === "web") {
      try {
        const url = new URL(value);
        valid = url.protocol === "http:" || url.protocol === "https:";
      } catch { valid = false; }
    }
    if (active === "phone") valid = /^[+\d\s().-]{5,32}$/.test(value);
    if (active === "business") valid = value.length <= 320;
    if (!valid) {
      setError(active === "email" ? "Cette adresse e-mail ne semble pas valide." : active === "web" ? "Entrez une URL complète commençant par http:// ou https://." : active === "phone" ? "Le format du numéro contient des caractères non acceptés." : "Le nom est trop long.");
      return;
    }
    setError("");
    if (active === "phone") {
      setIsLoading(true);
      setPhoneResult(null);
      try {
        const response = await fetch("/api/check/phone", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: value }) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Le contrôle du numéro a échoué.");
        setPhoneResult(data as PhoneResult);
        setSubmitted(true);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Impossible de joindre PHONE CHECK.");
      } finally { setIsLoading(false); }
      return;
    }
    if (active === "email") {
      setIsLoading(true);
      setEmailResult(null);
      try {
        const response = await fetch("/api/check/email", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: value }) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "La vérification e-mail a échoué.");
        setEmailResult(data as EmailResult);
        setSubmitted(true);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Impossible de joindre le moteur EMAIL CHECK.");
      } finally { setIsLoading(false); }
      return;
    }
    if (active === "web") {
      setIsLoading(true);
      setWebResult(null);
      try {
        const response = await fetch("/api/check/web", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: value }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "La vérification a échoué.");
        setWebResult(data as WebResult);
        setSubmitted(true);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Impossible de joindre le moteur WEB CHECK.");
      } finally {
        setIsLoading(false);
      }
      return;
    }
    if (active === "business") {
      setBusinessResult({
        query: value,
        checkedAt: new Date().toISOString(),
        source: "Tribunal de commerce d’Abidjan · Registre du commerce",
        sourceUrl: "https://www.tribunalcommerceabidjan.ci/rc",
        limitations: [
          "Cette étape ouvre le registre officiel pour une recherche manuelle. NEXUS CHECK ne récupère ni ne certifie automatiquement une fiche d’entreprise.",
          "Une absence de résultat peut venir d’une variante de nom, d’une autre juridiction ou d’une mise à jour du registre.",
          "Avant tout paiement ou contrat, demandez un extrait récent et vérifiez les coordonnées par un canal indépendant."
        ]
      });
      setSubmitted(true);
      return;
    }
    setSubmitted(true);
  }

  return (
    <main className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-white/10 bg-slate-950/40 p-5 lg:min-h-screen lg:border-b-0 lg:border-r">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-300/30 bg-cyan-300/10 text-cyan-200"><ShieldCheck size={22} /></span>
          <span className="text-sm font-bold tracking-[0.2em] text-white">NEXUS<span className="text-cyan-300"> CHECK</span></span>
        </Link>
        <div className="mt-10">
          <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.2em] text-slate-600">ESPACE DE TRAVAIL</p>
          <a href="/dashboard" className="flex items-center gap-3 rounded-xl border border-cyan-300/15 bg-cyan-300/10 px-3 py-3 text-sm text-cyan-100"><LayoutDashboard size={17} /> Tableau de bord</a>
          <a href="/dashboard/footprint" className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 px-3 py-3 text-sm text-slate-300 transition hover:border-cyan-300/20 hover:bg-white/5"><Search size={17} /> Mon empreinte numérique</a>
        </div>
        <div className="mt-8">
          <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.2em] text-slate-600">MODULES</p>
          <nav className="space-y-1">
            {modules.map(({ id, name, icon: Icon }) => (
              <button key={id} onClick={() => chooseModule(id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${active === id ? "bg-white/8 text-white" : "text-slate-400 hover:bg-white/5 hover:text-slate-200"}`}>
                <Icon size={17} className={active === id ? "text-cyan-300" : "text-slate-500"} />{name}
              </button>
            ))}
          </nav>
        </div>
        <div className="mt-10 rounded-2xl border border-emerald-300/15 bg-emerald-300/5 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-200"><span className="h-2 w-2 rounded-full bg-emerald-300" /> Interface opérationnelle</div>
          <p className="mt-2 text-xs leading-5 text-slate-500">PHONE CHECK contrôle la structure et les préfixes. EMAIL CHECK et WEB CHECK interrogent des sources DNS publiques. BUSINESS CHECK guide vers le registre officiel ivoirien.</p>
        </div>
        <Link href="/" className="mt-8 inline-flex items-center gap-2 text-xs text-slate-500 transition hover:text-cyan-200"><ArrowLeft size={14} /> Retour à l&apos;accueil</Link>
      </aside>

      <section className="min-w-0 px-5 py-7 sm:px-8 lg:px-10 lg:py-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.2em] text-cyan-300">NEXUS INTELLIGENCE / CONSOLE</p>
            <h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">Tableau de bord</h1>
            <p className="mt-2 text-sm text-slate-400">Choisissez un module pour préparer une vérification.</p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-slate-400"><LockKeyhole size={14} className="text-cyan-300" /> Session locale de démonstration</div>
        </header>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {modules.map(({ id, name, label, icon: Icon }) => (
            <button key={id} onClick={() => chooseModule(id)} className={`panel rounded-2xl p-4 text-left transition hover:border-cyan-300/30 ${active === id ? "border-cyan-300/40 bg-cyan-300/[0.06]" : ""}`}>
              <div className="flex items-center justify-between"><span className="rounded-xl bg-cyan-300/10 p-2.5 text-cyan-200"><Icon size={19} /></span><ArrowUpRight size={15} className="text-slate-600" /></div>
              <p className="mt-4 text-sm font-semibold text-white">{name}</p>
              <p className="mt-1 text-[10px] tracking-[0.16em] text-slate-600">{label}</p>
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,.65fr)]">
          <section className="panel rounded-3xl p-5 sm:p-7">
            <div className="flex items-start gap-4">
              <span className="rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-3 text-cyan-200"><current.icon size={22} /></span>
              <div><p className="text-[10px] tracking-[0.2em] text-cyan-300">{current.label}</p><h2 className="mt-1 text-xl font-semibold text-white">Nouvelle vérification</h2><p className="mt-2 text-sm leading-6 text-slate-400">{current.description}</p></div>
            </div>
            <form onSubmit={handleSubmit} className="mt-8">
              <label htmlFor="nexus-query" className="mb-2 block text-xs font-medium text-slate-300">Information à examiner</label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input id="nexus-query" value={query} onChange={(event) => { setQuery(event.target.value); setError(""); setSubmitted(false); }} placeholder={current.placeholder} className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-300/50" />
                <button type="submit" disabled={isLoading} className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-wait disabled:opacity-60"><Search size={16} /> {isLoading ? "Vérification..." : active === "web" || active === "email" ? "Lancer l'analyse DNS" : active === "phone" ? "Vérifier le numéro" : "Contrôler le format"}</button>
              </div>
              {error && <p role="alert" className="mt-3 flex items-center gap-2 text-xs text-rose-300"><CircleAlert size={15} />{error}</p>}
            </form>
            {submitted && active === "phone" && phoneResult && (
              <div className="mt-6 space-y-4">
                <div className={`rounded-2xl border p-5 ${phoneResult.valid ? "border-emerald-300/20 bg-emerald-300/5" : "border-amber-300/20 bg-amber-300/5"}`}>
                  <p className={`text-sm font-semibold ${phoneResult.valid ? "text-emerald-200" : "text-amber-100"}`}>{phoneResult.valid ? "Numéro valide selon le plan de numérotation" : phoneResult.possible ? "Numéro possible, validité non confirmée" : "Numéro non conforme au plan connu"}</p>
                  <p className="mt-3 break-all text-lg font-semibold text-white">{phoneResult.internationalFormat}</p>
                  <p className="mt-1 text-xs text-slate-400">Format national : {phoneResult.nationalFormat}</p>
                  <p className="mt-2 text-[11px] text-slate-500">Contrôle du {new Date(phoneResult.checkedAt).toLocaleString("fr-FR")} · {phoneResult.source}</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/10 bg-slate-950/40 p-4"><p className="text-xs text-slate-400">Pays / indicatif</p><p className="mt-2 text-sm font-semibold text-white">{phoneResult.country || "Non déterminé"} · {phoneResult.countryCallingCode}</p></div>
                  <div className="rounded-xl border border-white/10 bg-slate-950/40 p-4"><p className="text-xs text-slate-400">Type de ligne théorique</p><p className="mt-2 text-sm font-semibold text-white">{phoneResult.numberType}</p></div>
                </div>
                <div className="rounded-xl border border-amber-300/15 bg-amber-300/5 p-4"><p className="text-xs font-semibold text-amber-100">Limites de PHONE CHECK</p>{phoneResult.limitations.map((item) => <p key={item} className="mt-2 text-xs leading-5 text-slate-400">• {item}</p>)}</div>
              </div>
            )}
            {submitted && active === "email" && emailResult && (
              <div className="mt-6 space-y-4">
                <div className="rounded-2xl border border-emerald-300/20 bg-emerald-300/5 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2"><p className="flex items-center gap-2 text-sm font-semibold text-emerald-200"><CheckCircle2 size={18} /> Analyse du domaine terminée</p><span className="text-[10px] text-slate-500">{new Date(emailResult.checkedAt).toLocaleString("fr-FR")}</span></div>
                  <p className="mt-2 break-all text-sm text-white">{emailResult.email}</p><p className="mt-1 text-[11px] text-slate-500">Domaine : {emailResult.domain} · Source : {emailResult.source}</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {([["Serveurs MX", emailResult.mx], ["Protection SPF", emailResult.spf], ["Politique DMARC", emailResult.dmarc]] as const).map(([label, record]) => <div key={label} className="rounded-xl border border-white/10 bg-slate-950/40 p-4"><p className="text-xs text-slate-400">{label}</p><p className="mt-2 text-sm font-semibold text-white">{record.found ? "Enregistrement trouvé" : "Non détecté"}</p>{record.records.map((value) => <p key={value} className="mt-2 break-all text-[11px] text-slate-500">{value}</p>)}</div>)}
                  <div className="rounded-xl border border-white/10 bg-slate-950/40 p-4"><p className="text-xs text-slate-400">Protection DKIM</p><p className="mt-2 text-sm font-semibold text-white">{emailResult.dkim.selectorsFound.length ? "Enregistrement(s) détecté(s)" : "Non détecté sur les sélecteurs testés"}</p><p className="mt-2 text-[11px] leading-4 text-slate-500">{emailResult.dkim.reason}</p>{emailResult.dkim.selectorsFound.map((entry) => <p key={entry.selector} className="mt-2 break-all text-[11px] text-cyan-200">Sélecteur {entry.selector}</p>)}</div>
                </div>
                {emailResult.warnings.length > 0 && <div className="rounded-xl border border-amber-300/20 bg-amber-300/5 p-4"><p className="text-xs font-semibold text-amber-100">Points à examiner</p>{emailResult.warnings.map((item) => <p key={item} className="mt-2 text-xs leading-5 text-slate-300">• {item}</p>)}</div>}
                <div className="rounded-xl border border-amber-300/15 bg-amber-300/5 p-4"><p className="text-xs font-semibold text-amber-100">Limites de cette analyse</p>{emailResult.limitations.map((item) => <p key={item} className="mt-2 text-xs leading-5 text-slate-400">• {item}</p>)}</div>
              </div>
            )}
            {submitted && active === "business" && businessResult && (
              <div className="mt-6 space-y-4">
                <div className="rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.05] p-5">
                  <p className="text-sm font-semibold text-cyan-100">Recherche officielle prête</p>
                  <p className="mt-3 break-all text-sm text-white">{businessResult.query}</p>
                  <p className="mt-2 text-[11px] text-slate-500">Préparée le {new Date(businessResult.checkedAt).toLocaleString("fr-FR")}</p>
                  <a href={businessResult.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-200">Ouvrir le registre officiel <ArrowUpRight size={15} /></a>
                  <p className="mt-3 text-xs text-slate-400">Source : {businessResult.source}</p>
                </div>
                <div className="rounded-xl border border-amber-300/15 bg-amber-300/5 p-4"><p className="text-xs font-semibold text-amber-100">À savoir</p>{businessResult.limitations.map((item) => <p key={item} className="mt-2 text-xs leading-5 text-slate-400">• {item}</p>)}</div>
              </div>
            )}
            {submitted && active === "web" && webResult && (
              <div className="mt-6 space-y-4">
                <div className="rounded-2xl border border-emerald-300/20 bg-emerald-300/5 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-2 text-sm font-semibold text-emerald-200"><CheckCircle2 size={18} /> Analyse DNS terminée</p>
                    <span className="text-[10px] text-slate-500">{new Date(webResult.checkedAt).toLocaleString("fr-FR")}</span>
                  </div>
                  <p className="mt-2 break-all text-sm text-white">{webResult.domain}</p>
                  <p className="mt-1 text-[11px] text-slate-500">Source : {webResult.source}</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/10 bg-slate-950/40 p-4"><p className="text-xs text-slate-400">Résolution A / AAAA</p><p className="mt-2 text-sm font-semibold text-white">{webResult.summary.resolvesToAddress ? "Enregistrement trouvé" : "Aucune adresse observée"}</p></div>
                  <div className="rounded-xl border border-white/10 bg-slate-950/40 p-4"><p className="text-xs text-slate-400">Serveur e-mail MX</p><p className="mt-2 text-sm font-semibold text-white">{webResult.summary.hasMailServer ? "Enregistrement trouvé" : "Aucun MX observé"}</p></div>
                  <div className="rounded-xl border border-white/10 bg-slate-950/40 p-4"><p className="text-xs text-slate-400">Protection SPF</p><p className="mt-2 text-sm font-semibold text-white">{webResult.emailSecurity.spf.found ? "Enregistrement trouvé" : "Non détectée"}</p>{webResult.emailSecurity.spf.records.map((record) => <p key={record} className="mt-2 break-all text-[11px] text-slate-500">{record}</p>)}</div>
                  <div className="rounded-xl border border-white/10 bg-slate-950/40 p-4"><p className="text-xs text-slate-400">Politique DMARC</p><p className="mt-2 text-sm font-semibold text-white">{webResult.emailSecurity.dmarc.found ? "Enregistrement trouvé" : "Non détectée"}</p>{webResult.emailSecurity.dmarc.records.map((record) => <p key={record} className="mt-2 break-all text-[11px] text-slate-500">{record}</p>)}</div>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-950/40 p-4">
                  <p className="text-xs font-semibold text-white">Informations d&apos;enregistrement (RDAP)</p>
                  {webResult.registration.status === "available" ? (
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div><p className="text-[10px] text-slate-500">Nom enregistré</p><p className="mt-1 break-all text-xs text-slate-200">{webResult.registration.name || webResult.domain}</p></div>
                      <div><p className="text-[10px] text-slate-500">Bureau d&apos;enregistrement</p><p className="mt-1 text-xs text-slate-200">{webResult.registration.registrar || "Non communiqué"}</p></div>
                      <div><p className="text-[10px] text-slate-500">Date de création</p><p className="mt-1 text-xs text-slate-200">{webResult.registration.createdAt ? new Date(webResult.registration.createdAt).toLocaleDateString("fr-FR") : "Non communiquée"}</p></div>
                      <div><p className="text-[10px] text-slate-500">Expiration déclarée</p><p className="mt-1 text-xs text-slate-200">{webResult.registration.expiresAt ? new Date(webResult.registration.expiresAt).toLocaleDateString("fr-FR") : "Non communiquée"}</p></div>
                      <div className="sm:col-span-2"><p className="text-[10px] text-slate-500">Serveurs DNS</p><p className="mt-1 break-all text-xs text-slate-300">{webResult.registration.nameservers?.join(", ") || "Non communiqués"}</p></div>
                    </div>
                  ) : <p className="mt-2 text-xs leading-5 text-slate-400">{webResult.registration.status === "not_found" ? "Aucune fiche RDAP n'a été trouvée pour ce domaine." : "Le service RDAP n'a pas fourni de réponse exploitable."}</p>}
                  <p className="mt-3 text-[10px] text-slate-600">Source : service RDAP public. Les dates et champs peuvent être masqués ou absents.</p>
                </div>
                <div className="rounded-xl border border-cyan-300/15 bg-cyan-300/[0.04] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-cyan-100">Certificats publiés (Certificate Transparency)</p>
                    <span className="text-[10px] text-slate-500">Source : crt.sh</span>
                  </div>
                  {webResult.certificateTransparency.status === "available" ? (
                    <div className="mt-3 space-y-3">
                      <p className="text-xs text-slate-400">{webResult.certificateTransparency.entries.length} certificat(s) récent(s) ou pertinent(s) affiché(s), après dédoublonnage.</p>
                      {webResult.certificateTransparency.entries.map((entry, index) => (
                        <div key={entry.id || index} className="rounded-lg border border-white/10 bg-slate-950/40 p-3">
                          <p className="break-all text-xs font-medium text-white">{entry.commonName || entry.names[0] || "Nom non communiqué"}</p>
                          <p className="mt-1 text-[10px] text-slate-500">Émetteur : {entry.issuer || "Non communiqué"}</p>
                          <p className="mt-1 text-[10px] text-slate-500">Validité déclarée : {entry.validFrom ? new Date(entry.validFrom).toLocaleDateString("fr-FR") : "?"} au {entry.validUntil ? new Date(entry.validUntil).toLocaleDateString("fr-FR") : "?"}</p>
                          {entry.names.length > 0 && <p className="mt-2 break-all text-[10px] leading-4 text-slate-400">{entry.names.slice(0, 5).join(" · ")}</p>}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-xs leading-5 text-slate-400">
                      {webResult.certificateTransparency.status === "no_records" ? "Aucun certificat correspondant n'a été retourné par le journal consulté." : webResult.certificateTransparency.status === "too_large" ? "La réponse du journal dépasse la limite de sécurité." : "Le journal de transparence est temporairement indisponible."}
                    </p>
                  )}
                  <p className="mt-3 text-[10px] leading-4 text-amber-200/70">Important : ces entrées attestent de publications dans des journaux CT. Elles ne prouvent pas qu&apos;un certificat est actuellement installé ou valide sur le serveur.</p>
                </div>
                <div className="rounded-xl border border-cyan-300/15 bg-cyan-300/[0.04] p-4">
                  <p className="text-xs font-semibold text-cyan-100">Enregistrements DNS observés</p>
                  {webResult.records.map((record) => <div key={record.type} className="mt-3"><p className="text-[10px] font-semibold tracking-wider text-slate-500">{record.type}</p>{record.answers.length ? record.answers.map((answer, index) => <p key={index} className="mt-1 break-all text-xs text-slate-300">{answer}</p>) : <p className="mt-1 text-xs text-slate-600">Aucune réponse</p>}</div>)}
                </div>
                <div className="rounded-xl border border-amber-300/15 bg-amber-300/5 p-4">
                  <p className="text-xs font-semibold text-amber-100">Limites de cette analyse</p>
                  {webResult.limitations.map((item) => <p key={item} className="mt-2 text-xs leading-5 text-slate-400">• {item}</p>)}
                </div>
              </div>
            )}
            <p className="mt-6 text-[11px] leading-5 text-slate-600">Conseil : n&apos;entrez pas de mot de passe, de code de validation, de donnée bancaire ou d&apos;information privée.</p>
          </section>

          <aside className="space-y-5">
            <div className="panel rounded-3xl p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-white"><ShieldEllipsis size={18} className="text-cyan-300" /> État des moteurs</div>
              <div className="mt-5 space-y-4">
                {[{name:"Téléphone",state:"Actif"},{name:"E-mail",state:"Actif"},{name:"Web",state:"Actif"},{name:"Entreprise",state:"Guidé"}].map((item) => <div key={item.name} className="flex items-center justify-between text-xs"><span className="text-slate-400">{item.name}</span><span className={`rounded-full border px-2 py-1 text-[10px] ${item.state === "Actif" ? "border-emerald-300/20 bg-emerald-300/5 text-emerald-200" : "border-amber-300/15 bg-amber-300/5 text-amber-200"}`}>{item.state}</span></div>)}
              </div>
            </div>
            <div className="rounded-3xl border border-cyan-300/15 bg-cyan-300/[0.04] p-5">
              <p className="text-xs font-semibold text-cyan-100">Une règle fondamentale</p>
              <p className="mt-2 text-sm leading-6 text-slate-400">Un résultat inconnu n&apos;est pas un résultat négatif. NEXUS CHECK affichera les sources, la date et les limites avant toute conclusion.</p>
            </div>
          </aside>
        </div>
        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-[11px] text-slate-600"><span>© {new Date().getFullYear()} NEXUS CHECK</span><span className="flex items-center gap-2"><Activity size={13} /> Phase 1 · Interface de vérification</span></footer>
      </section>
    </main>
  );
}
