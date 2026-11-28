# PHONE CHECK

PHONE CHECK v2 contrôle les numéros à l'aide des métadonnées de numérotation de `libphonenumber-js/max`.

## Endpoint

`POST /api/check/phone`

```json
{ "query": "+225 07 00 00 00 00" }
```

Un numéro national sans indicatif est interprété par défaut selon le plan ivoirien (CI). Les numéros internationaux doivent inclure le préfixe `+`.

## Résultats

- Format international et format national normalisés.
- Pays et indicatif associés au plan de numérotation.
- Distinction entre numéro possible et numéro valide selon les métadonnées.
- Type de ligne théorique lorsqu'il est connu (mobile, fixe, etc.).

## Limites et confidentialité

- Une validation de plan ne confirme ni l'attribution, ni l'activité, ni la joignabilité du numéro.
- Le type de ligne est une classification théorique, pas l'identification de l'opérateur actuel.
- La portabilité rend les déductions d'opérateur à partir des préfixes peu fiables.
- Aucun propriétaire, emplacement, compte ou signalement privé n'est recherché.
- Aucun signalement communautaire n'est encore agrégé.

Une évolution vers des signaux de réputation publics devra reposer sur des sources autorisées, une modération anti-abus et des seuils empêchant les accusations à partir d'un seul signalement.
