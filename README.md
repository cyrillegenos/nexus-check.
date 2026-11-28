# NEXUS CHECK

**Plateforme de vérification numérique et d'aide à la cybersécurité.**

NEXUS CHECK aide à évaluer des signaux publics liés à un numéro de téléphone, une adresse e-mail, un site web ou une entreprise. La plateforme présente les sources, leur fraîcheur et le niveau de confiance, sans transformer une simple correspondance en accusation.

> **Principe fondamental :** vérifier des signaux, expliquer les limites, protéger les personnes.

## Modules prévus

- **Phone Check** : format, pays, opérateur lorsque cette donnée est disponible, signalements publics de spam ou d'arnaque.
- **Email Check** : syntaxe, domaine, enregistrements DNS/MX et configuration SPF, DKIM et DMARC lorsque vérifiable.
- **Web Check** : HTTPS, certificat, informations RDAP et indicateurs publics de phishing ou de logiciel malveillant.
- **Business Check** : informations professionnelles publiées dans des registres ou sources officielles.
- **NEXUS AI** : synthèse explicable des éléments collectés, contradictions et recommandations.
- **Threat Intelligence** : tendances et signaux publics de fraude et de phishing.

## Ce que NEXUS CHECK ne fait pas

- Identifier le propriétaire privé d'un numéro ou révéler son adresse personnelle.
- Accéder à des comptes, messages, bases privées ou données obtenues sans autorisation.
- Présenter une personne comme fraudeuse sur la base d'un signal isolé.
- Inventer des résultats lorsqu'une donnée est inconnue ou indisponible.

## Stack technique

- Next.js App Router, React et TypeScript
- Tailwind CSS
- Zod pour la validation des entrées
- Vitest pour les tests
- Déploiement prévu sur Vercel

Les intégrations externes et les fonctions d'analyse seront ajoutées progressivement. Les clés API resteront côté serveur.

## Démarrage local

Prérequis : Node.js 20.9 ou supérieur et npm.

```bash
npm install
npm run dev
```

Ouvre ensuite http://localhost:3000.

## Configuration

Copie `.env.example` vers `.env.local` si nécessaire. Ne place jamais de vraie clé API dans le dépôt Git.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Sécurité et confidentialité](docs/SECURITY.md)
- [Feuille de route](docs/ROADMAP.md)

## État du projet

Phase 0 : fondations du projet et interface initiale. Les vérifications réelles seront intégrées après définition et validation des sources de données autorisées.

## Licence

Licence à définir avant toute réutilisation publique.
