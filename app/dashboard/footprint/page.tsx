"use client";

import { useMemo, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowUpRight, Fingerprint, Globe2, ShieldCheck } from "lucide-react";

type SearchLink = { name: string; url: string; note: string };

const accountServices = [
  { name: "Google", url: "https://myaccount.google.com/security", note: "Sécurité et appareils connectés" },
  { name: "Microsoft", url: "https://account.microsoft.com/security", note: "Activité et sécurité du compte" },
  { name: "Apple", url: "https://account.apple.com/", note: "Appareils et connexion au compte" },
  { name: "Meta (Facebook / Instagram)", url: "https://accountscenter.facebook.com/", note: "Espace Comptes et paramètres" },
  { name: "LinkedIn", url: "https://www.linkedin.com/mypreferences/d/", note: "Préférences et visibilité" },
  { name: "X", url: "https://x.com/settings/account", note: "Paramètres du compte" },
];

export default function FootprintPage() {
  const [value, setValue] = useState("");
  const [consent, setConsent] = useState(false);
  const [searched, setSearched] = useState(false);
  const cleaned = value.trim();
  const kind = cleaned.includes("@") ? "email" : "phone";
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned);
  const validPhone = /^[+\d\s().-]{6,32}$/.test(cleaned);

  const searchLinks = useMemo<SearchLink[]>(() => {
    if (!searched || !cleaned) return [];
    const query = '"' + cleaned + '"';
    return [
      { name: "Google", url: "https://www.google.com/search?q=" + encodeURIComponent(query), note: "Index public du Web" },
      { name: "Bing", url: "https://www.bing.com/search?q=" + encodeURIComponent(query), note: "Index public du Web" },
      { name: "DuckDuckGo", url: "https://duckduckgo.com/?q=" + encodeURIComponent(query), note: "Recherche Web" },
    ];
  }, [cleaned, searched]);

  function prepareSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (cleaned && consent && (validEmail || validPhone)) setSearched(true);
  }

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
        <a href="/dashboard" className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-cyan-200"><ArrowLeft size={14} /> Retour au tableau de bord</a>
        <header className="mt-8 max-w-3xl">
          <div className="flex items-center gap-3">
            <span className="rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-3 text-cyan-200"><Fingerprint size={25} /></span>
            <div><p className="text-[10px] tracking-[0.22em] text-cyan-300">NEXUS INTELLIGENCE</p><h1 className="mt-1 text-2xl font-semibold text-white sm:text-3xl">Mon empreinte numérique</h1></div>
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-400">Recherchez les mentions publiques de votre propre adresse e-mail ou de votre numéro, puis vérifiez vos comptes directement auprès des services concernés.</p>
        </header>

        <section className="panel mt-8 rounded-3xl p-5 sm:p-7">
          <form onSubmit={prepareSearch}>
            <label htmlFor="footprint-value" className="mb-2 block text-xs font-medium text-slate-300">Votre adresse e-mail ou votre numéro</label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input id="footprint-value" value={value} onChange={(event) => { setValue(event.target.value); setSearched(false); }} placeholder="vous@exemple.com ou +225..." className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-300/50" />
              <button type="submit" disabled={!cleaned || !consent || !(validEmail || validPhone)} className="rounded-xl bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-40">Préparer les recherches</button>
            </div>
            <label className="mt-4 flex items-start gap-3 text-xs leading-5 text-slate-400">
              <input type="checkbox" checked={consent} onChange={(event) => { setConsent(event.target.checked); setSearched(false); }} className="mt-1 accent-cyan-300" />
              Je confirme être propriétaire de cette coordonnée ou être autorisé à effectuer cet audit.
            </label>
          </form>
          <div className="mt-5 rounded-xl border border-amber-300/15 bg-amber-300/5 p-4">
            <p className="text-xs font-semibold text-amber-100">Confidentialité avant ouverture</p>
            <p className="mt-2 text-xs leading-5 text-slate-400">Les recherches sont préparées dans votre navigateur. NEXUS CHECK ne transmet pas cette valeur à son serveur pour cette étape. Si vous ouvrez un moteur externe, celui-ci recevra votre requête et pourra appliquer ses propres règles de journalisation. N’effectuez pas de recherche sur les coordonnées d’une autre personne sans autorisation.</p>
          </div>
          {searched && (
            <div className="mt-6">
              <h2 className="text-sm font-semibold text-white">Recherches publiques préparées · {kind === "email" ? "E-mail" : "Téléphone"}</h2>
              <p className="mt-2 text-xs leading-5 text-slate-400">Ces liens ouvrent des recherches exactes. Examinez chaque résultat manuellement : une mention n’est pas une preuve qu’un compte existe ou qu’une fuite est confirmée.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {searchLinks.map((item) => <a key={item.name} href={item.url} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-cyan-300/15 bg-cyan-300/[0.04] p-4 transition hover:border-cyan-300/40"><span className="flex items-center justify-between text-sm font-semibold text-cyan-100">{item.name}<ArrowUpRight size={15} /></span><span className="mt-2 block text-[11px] text-slate-500">{item.note}</span></a>)}
              </div>
            </div>
          )}
        </section>

        <section className="mt-7">
          <div className="flex items-center gap-2"><ShieldCheck size={18} className="text-cyan-300" /><h2 className="text-lg font-semibold text-white">Vérifier et gérer vos comptes</h2></div>
          <p className="mt-2 text-xs leading-5 text-slate-400">Ces accès ne recherchent pas automatiquement si votre adresse est inscrite. Connectez-vous uniquement à vos propres comptes pour examiner les appareils, coordonnées et options de suppression.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {accountServices.map((service) => <a key={service.name} href={service.url} target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-white/10 bg-slate-950/40 p-4 hover:border-cyan-300/25"><span className="flex items-center justify-between text-sm font-semibold text-white">{service.name}<ArrowUpRight size={14} className="text-cyan-300" /></span><span className="mt-2 block text-xs text-slate-500">{service.note}</span></a>)}
          </div>
        </section>

        <section className="mt-7 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-white"><Globe2 size={17} className="text-cyan-300" /> Vérifier une exposition connue</div>
          <p className="mt-2 text-xs leading-5 text-slate-400">Pour une adresse e-mail qui vous appartient, consultez Have I Been Pwned. Ce service indique les violations de données connues auxquelles l’adresse apparaît associée, selon sa couverture et ses conditions.</p>
          <a href="https://haveibeenpwned.com/" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-cyan-200 hover:text-cyan-100">Ouvrir Have I Been Pwned <ArrowUpRight size={14} /></a>
          <p className="mt-2 text-[10px] leading-4 text-slate-600">Ce service externe a ses propres règles. NEXUS CHECK ne reçoit pas son résultat et ne confirme pas une compromission à sa place.</p>
        </section>
      </div>
    </main>
  );
}
