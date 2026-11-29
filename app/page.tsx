import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Globe2,
  Mail,
  Phone,
  ShieldCheck,
  ShieldAlert,
  Activity,
  LockKeyhole,
} from "lucide-react";

const modules = [
  {
    title: "Téléphone",
    subtitle: "Format, opérateur disponible et signalements publics",
    icon: Phone,
    tag: "PHONE CHECK",
  },
  {
    title: "Adresse e-mail",
    subtitle: "Domaine, DNS et configuration de sécurité",
    icon: Mail,
    tag: "EMAIL CHECK",
  },
  {
    title: "Site web",
    subtitle: "Certificat, réputation et signaux de phishing",
    icon: Globe2,
    tag: "WEB CHECK",
  },
  {
    title: "Entreprise",
    subtitle: "Informations professionnelles issues de sources publiques",
    icon: Building2,
    tag: "BUSINESS CHECK",
  },
];

export default function Home() {
  return (
    <main className="grid-glow min-h-screen overflow-hidden">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-6 sm:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label="NEXUS CHECK accueil">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-300/30 bg-cyan-300/10 text-cyan-200">
            <ShieldCheck size={22} />
          </span>
          <span className="text-sm font-bold tracking-[0.22em] text-white">NEXUS<span className="text-cyan-300"> CHECK</span></span>
        </Link>
        <div className="hidden items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/5 px-3 py-1.5 text-xs text-emerald-200 sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
          PLATEFORME EN CONSTRUCTION
        </div>
        <div className="flex items-center gap-4">
          <a href="#modules" className="text-sm text-slate-300 transition hover:text-cyan-200">Explorer <ArrowUpRight className="ml-1 inline" size={15} /></a>
          <a href="/dashboard" className="rounded-xl bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200">Tableau de bord</a>
        </div>
      </header>

      <section className="mx-auto grid w-full max-w-7xl gap-12 px-5 pb-20 pt-14 sm:px-8 lg:grid-cols-[1.15fr_.85fr] lg:items-center lg:pt-24">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/5 px-3 py-1.5 text-xs tracking-wider text-cyan-200">
            <Activity size={14} /> INTELLIGENCE NUMÉRIQUE
          </div>
          <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-6xl">
            Vérifiez les signaux.
            <span className="block text-cyan-300">Gardez le contrôle.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-slate-400 sm:text-lg">
            Une plateforme pour examiner des informations publiques, repérer les signaux de risque et comprendre ce qui se cache derrière un résultat.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <a href="/dashboard" className="rounded-xl bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200">
              Ouvrir le tableau de bord <ArrowUpRight className="ml-2 inline" size={16} />
            </a>
            <a href="#approche" className="rounded-xl border border-slate-600/70 px-5 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-300/50 hover:text-cyan-100">
              Notre approche
            </a>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs text-slate-500">
            <span className="flex items-center gap-2"><LockKeyhole size={14} /> Données protégées</span>
            <span className="flex items-center gap-2"><ShieldCheck size={14} /> Sources traçables</span>
            <span className="flex items-center gap-2"><Activity size={14} /> Résultats explicables</span>
          </div>
        </div>

        <div className="panel relative rounded-3xl p-5 sm:p-7">
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-5">
              <div>
                <p className="text-xs tracking-[0.18em] text-slate-500">NEXUS INTELLIGENCE</p>
                <h2 className="mt-1 text-lg font-semibold text-white">Centre de vérification</h2>
              </div>
              <span className="rounded-lg border border-cyan-300/20 bg-cyan-300/10 p-2 text-cyan-200"><ShieldCheck size={20} /></span>
            </div>
            <div className="mt-6 rounded-2xl border border-dashed border-cyan-300/25 bg-slate-950/30 p-5">
              <p className="text-xs text-slate-500">APERÇU DU MOTEUR D&apos;ANALYSE</p>
              <div className="mt-5 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-300/10 text-cyan-200"><Activity size={25} /></div>
                <div>
                  <p className="font-medium text-slate-100">Analyse multicritère</p>
                  <p className="mt-1 text-xs text-slate-500">Sources · Fiabilité · Fraîcheur · Confiance</p>
                </div>
              </div>
              <div className="mt-6 space-y-3">
                {["Vérification des sources", "Évaluation des indicateurs", "Synthèse explicable"].map((item, index) => (
                  <div key={item} className="flex items-center gap-3 text-sm text-slate-300">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full border border-cyan-300/20 text-xs text-cyan-200">0{index + 1}</span>
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-300/15 bg-amber-300/5 p-4 text-xs leading-5 text-amber-100/80">
              <ShieldAlert className="mt-0.5 shrink-0 text-amber-200" size={17} />
              Les résultats seront accompagnés de leurs sources et limites. Un signal isolé ne constitue pas une preuve.
            </div>
          </div>
        </div>
      </section>

      <section id="modules" className="mx-auto w-full max-w-7xl px-5 pb-20 sm:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs tracking-[0.2em] text-cyan-300">OUTILS DE VÉRIFICATION</p>
            <h2 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">Un point d&apos;entrée. Plusieurs angles d&apos;analyse.</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-slate-500">Les modules sont présentés ici comme aperçu. Les moteurs de vérification seront activés progressivement.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {modules.map(({ title, subtitle, icon: Icon, tag }) => (
            <article key={tag} className="panel group rounded-2xl p-5 transition hover:-translate-y-1 hover:border-cyan-300/30">
              <div className="flex items-start justify-between">
                <span className="rounded-xl border border-cyan-300/20 bg-cyan-300/10 p-3 text-cyan-200"><Icon size={21} /></span>
                <span className="text-[10px] tracking-[0.16em] text-slate-600">{tag}</span>
              </div>
              <h3 className="mt-5 text-lg font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{subtitle}</p>
              <div className="mt-5 flex items-center gap-2 text-xs font-medium text-cyan-200/80">Bientôt disponible <ArrowUpRight size={14} className="transition group-hover:translate-x-1 group-hover:-translate-y-1" /></div>
            </article>
          ))}
        </div>
      </section>

      <section id="approche" className="mx-auto w-full max-w-7xl px-5 pb-20 sm:px-8">
        <div className="panel grid gap-8 rounded-3xl p-6 sm:p-9 md:grid-cols-[.8fr_1.2fr] md:items-center">
          <div>
            <p className="text-xs tracking-[0.2em] text-cyan-300">NOTRE ENGAGEMENT</p>
            <h2 className="mt-3 text-2xl font-semibold text-white">La transparence avant le verdict.</h2>
          </div>
          <p className="text-sm leading-7 text-slate-400 sm:text-base">
            NEXUS CHECK privilégie les sources autorisées, la minimisation des données et les conclusions nuancées. Chaque indicateur devra pouvoir être expliqué, daté et remis dans son contexte. Les informations privées ne sont pas une fonctionnalité.
          </p>
        </div>
      </section>

      <footer className="border-t border-white/10 px-5 py-7 text-center text-xs text-slate-600">
        © {new Date().getFullYear()} NEXUS CHECK. Vérifier avec discernement.
      </footer>
    </main>
  );
}
