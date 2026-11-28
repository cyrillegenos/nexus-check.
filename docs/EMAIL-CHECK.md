# EMAIL CHECK

EMAIL CHECK vérifie des signaux DNS publics liés au domaine d'une adresse e-mail.

## Endpoint

`POST /api/check/email`

Corps JSON :

```json
{ "query": "contact@example.com" }
```

Le moteur valide l'adresse, extrait son domaine puis interroge Cloudflare DNS over HTTPS pour les enregistrements MX, TXT/SPF et DMARC.

## Interprétation

- **MX** : indique si le domaine publie des serveurs de réception de courrier.
- **SPF** : affiche les politiques SPF publiées dans les TXT du domaine.
- **DMARC** : recherche une politique sous `_dmarc.<domaine>`.
- **DKIM** : non vérifié dans cette version. Une vérification fiable nécessite le sélecteur DKIM utilisé par le service d'envoi.

## Limites et confidentialité

Cette analyse ne confirme pas l'existence d'une boîte individuelle, n'envoie aucun e-mail et ne contacte aucun compte. Elle ne révèle pas l'identité du propriétaire de l'adresse. Les enregistrements absents ou non observés ne prouvent pas une fraude. Les réponses DNS peuvent être temporairement indisponibles.

Les requêtes sont limitées à des noms de domaine publics et passent par un résolveur DNS-over-HTTPS fixe. Aucun serveur fourni par l'utilisateur n'est contacté directement.
