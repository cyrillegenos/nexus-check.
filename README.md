# NEXUS CHECK

**Plateforme de vérification numérique et d'aide à la cybersécurité.**

NEXUS CHECK aide à évaluer des signaux publics liés à un numéro de téléphone, une adresse e-mail, un site web ou une entreprise. La plateforme présente les sources, leur fraîcheur et le niveau de confiance, sans transformer une simple correspondance en accusation.

> **Principe fondamental :** vérifier des signaux, expliquer les limites, protéger les personnes.

## Modules prévus

- **Phone Check** : détection du pays à partir de l’indicatif international et métadonnées de numérotation.
- **Email Check** : syntaxe, domaine, DNS/MX, SPF, DKIM, DMARC et recherche guidée des mentions publiques de l’adresse.
- **Web Check** : HTTPS, certificat, informations RDAP et indicateurs publics de phishing ou de logiciel malveillant.
- **Business Check** : informations professionnelles publiées dans des registres ou sources officielles.
- **NEXUS AI** : synthèse explicable des éléments collectés, contradictions et recommandations.
- **Threat Intelligence** : tendances et signaux publics de fraude et de phishing.

## Audit d’empreinte numérique personnelle

La page « Mon empreinte numérique » prépare des recherches exactes dans plusieurs moteurs publics directement depuis le navigateur. Elle ne collecte pas les résultats à la place de l’utilisateur et ne prétend pas découvrir les comptes privés associés à une coordonnée. Les liens de gestion de comptes servent à vérifier et gérer uniquement les comptes de l’utilisateur. Les moteurs externes reçoivent la requête lorsque l’utilisateur ouvre un lien.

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

WEB CHECK et EMAIL CHECK interrogent déjà des sources DNS publiques. PHONE CHECK v2 utilise les métadonnées internationales pour distinguer numéros possibles et valides sans identifier de personne. BUSINESS CHECK propose une recherche guidée dans le registre officiel du Tribunal de commerce d’Abidjan ; la consultation et la confirmation restent manuelles. Les clés API resteront côté serveur.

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
- [PHONE CHECK](docs/PHONE-CHECK.md)
- [EMAIL CHECK](docs/EMAIL-CHECK.md)
- [BUSINESS CHECK](docs/BUSINESS-CHECK.md)
- [WEB CHECK](docs/WEB-CHECK.md)
- [Moteur d'évaluation des signaux](docs/RISK-ENGINE.md)
- [Sécurité et confidentialité](docs/SECURITY.md)
- [Feuille de route](docs/ROADMAP.md)

## État du projet

Déploiement public actif. La CI valide ESLint, TypeScript, tests et build. Les modules PHONE, EMAIL, WEB et BUSINESS disposent de premières fonctions de vérification ou de parcours guidés. Le moteur commun d'évaluation des signaux est initialisé ; son raccordement à chaque module reste la prochaine étape.

## Licence

Licence à définir avant toute réutilisation publique.
