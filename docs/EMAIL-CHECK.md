# EMAIL CHECK

EMAIL CHECK vérifie les signaux DNS publics associés au domaine d'une adresse e-mail.

## Endpoint

`POST /api/check/email`

```json
{ "query": "contact@example.com" }
```

Le moteur interroge Cloudflare DNS over HTTPS pour MX, TXT/SPF, DMARC et une liste de sélecteurs DKIM courants (`default`, `google`, `selector1`, `selector2`, `k1`, `s1`, `s2`, `mail`).

## Interprétation

- **MX** : indique si le domaine publie des serveurs de réception.
- **Null MX** : signale explicitement qu'un domaine n'accepte pas de courrier entrant.
- **SPF** : affiche la politique publiée et signale plusieurs enregistrements SPF, configuration généralement invalide.
- **DMARC** : recherche la politique sous `_dmarc.<domaine>` et extrait la valeur `p=` lorsqu'elle est présente.
- **DKIM** : détecte les clés publiées sous les sélecteurs courants testés. Un sélecteur personnalisé peut ne pas être détecté.

## Limites et confidentialité

Cette analyse ne confirme pas l'existence d'une boîte individuelle, n'envoie aucun e-mail et ne contacte aucun compte. Elle ne révèle pas l'identité du propriétaire de l'adresse. L'absence d'un enregistrement ou d'un sélecteur testé ne prouve pas une fraude. Les réponses DNS peuvent être temporairement indisponibles.

Les requêtes sont limitées à des noms de domaine publics et passent par un résolveur DNS-over-HTTPS fixe. Aucun serveur fourni par l'utilisateur n'est contacté directement.
