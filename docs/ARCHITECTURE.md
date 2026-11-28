# Architecture technique

## Objectif

Construire une application web modulaire qui analyse des signaux publics et autorisés, puis restitue des résultats explicables. Les fonctions de recherche sont isolées par domaine pour limiter les effets de bord et faciliter les tests.

## Architecture cible

```text
Navigateur
  |
  v
Next.js App Router (interface + API Route Handlers)
  |
  +-- Validation des entrées (Zod)
  +-- Services métier
  |     +-- Phone Check
  |     +-- Email Check
  |     +-- Web Check
  |     +-- Business Check
  +-- Adaptateurs de sources autorisées
  +-- Moteur de risque explicable
  +-- Synthèse IA (optionnelle, après validation)
  |
  v
Stockage minimal (PostgreSQL/Supabase si nécessaire)
```

## Principes de conception

1. **Séparation des responsabilités** : interface, validation, services, sources et calcul du risque sont distincts.
2. **Validation côté serveur** : aucune entrée utilisateur n'est considérée fiable.
3. **Traçabilité** : chaque résultat conserve la source, l'horodatage, la méthode et le niveau de confiance.
4. **Incertitude explicite** : une donnée absente est indiquée comme inconnue, jamais inventée.
5. **Minimisation** : ne collecter et conserver que les données nécessaires à la fonctionnalité.
6. **Défense en profondeur** : limitation de débit, contrôle des accès, journalisation prudente et protections SSRF.

## Modules

- Phone Check : normalisation et métadonnées publiques non sensibles. Aucun service de recherche d'identité privée.
- Email Check : validation syntaxique, DNS/MX et configuration de domaine. Ne pas confirmer l'existence d'une boîte mail par des méthodes intrusives.
- Web Check : réputation via sources autorisées, TLS et RDAP. Les URL sont traitées comme entrées non fiables.
- Business Check : registres officiels et données professionnelles publiées.
- NEXUS AI : reformulation et synthèse des preuves disponibles. Le modèle ne crée pas de faits et ne remplace pas les sources.

## Modèle de résultat

Chaque indicateur devrait inclure :

- `status` : positive, negative, unknown ou unavailable
- `source` : nom et référence de la source
- `checkedAt` : date de vérification
- `confidence` : niveau de confiance justifié
- `explanation` : raison lisible par un humain

Le score global, s'il est ajouté, doit être accompagné d'une explication et ne doit pas être présenté comme une probabilité mathématique sans calibration.

## Stockage futur

Tables possibles : `users`, `searches`, `sources`, `risk_reports`, `audit_logs`. Les résultats détaillés ne seront persistés que si un besoin produit le justifie. Toute donnée liée à un compte devra être protégée par des règles d'accès côté base.

## Déploiement

- Développement : environnement local.
- Intégration continue : vérifications de lint, types et tests.
- Hébergement cible : Vercel.
- Secrets : variables d'environnement serveur uniquement.
