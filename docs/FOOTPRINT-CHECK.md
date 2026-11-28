# Audit d'empreinte numérique personnelle

## Objectif
Aider une personne à examiner les mentions publiques de ses propres coordonnées et à retrouver les points d'accès officiels pour gérer ses comptes.

## Fonctionnement actuel
- La page `/dashboard/footprint` prépare les requêtes dans le navigateur.
- Les liens de recherche exacte sont fournis pour Google, Bing et DuckDuckGo.
- La valeur saisie n'est pas envoyée à une route API NEXUS CHECK par ce module.
- L'utilisateur choisit explicitement d'ouvrir les moteurs. Le moteur externe reçoit alors la requête et peut appliquer ses règles de journalisation.
- Des liens de gestion de comptes et Have I Been Pwned sont proposés comme points de contrôle manuels.

## Limites
- Les résultats dépendent de l'indexation publique et ne recensent pas tous les sites où une coordonnée a été utilisée.
- Une mention dans une page ne prouve pas qu'un compte existe.
- Les plateformes ne publient généralement pas la liste des adresses associées à des comptes privés.
- Les liens de gestion ne permettent pas à NEXUS CHECK de vérifier une inscription ni de supprimer un compte.
- L'absence de résultat n'indique pas une absence d'exposition.

## Confidentialité et usage
- Réserver cette fonction à ses propres coordonnées ou à un audit autorisé.
- Ne jamais demander de mot de passe, de code à usage unique ou de cookie de session.
- Ne pas automatiser les formulaires « mot de passe oublié » pour énumérer des comptes.
- Ne pas contourner les protections, restrictions d'accès ou conditions des plateformes.
- Toute future intégration de bases de compromission doit utiliser une API autorisée, respecter ses conditions et ne jamais exposer publiquement les adresses recherchées.