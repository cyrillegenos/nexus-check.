# PHONE CHECK

PHONE CHECK v1 effectue un contrôle de structure, sans recherche sur une personne.

## Endpoint

`POST /api/check/phone`

```json
{ "query": "+225 07 00 00 00 00" }
```

Le moteur retire les séparateurs, contrôle une longueur de 7 à 15 chiffres et, lorsque le numéro commence par `+`, associe le préfixe international à une table de pays et régions courants.

## Limites

- Le contrôle ne confirme ni l'attribution ni l'activité du numéro.
- Le préfixe donne une indication de pays/région, pas une localisation.
- Aucun opérateur, propriétaire, adresse personnelle ou compte n'est recherché.
- Aucun signalement public n'est agrégé dans cette première version.
- Un format accepté ne signifie pas qu'un numéro est joignable ou fiable.

Une prochaine version pourra ajouter une bibliothèque de numérotation avec métadonnées à jour, puis des sources de signalements publics modérées et traçables.
