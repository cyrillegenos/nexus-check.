# Sécurité et confidentialité

La confiance est une exigence produit, pas une option.

## Limites fonctionnelles

NEXUS CHECK ne doit pas servir à doxxer, harceler, surveiller ou profiler une personne privée. Les recherches de téléphone et d'e-mail restent limitées aux métadonnées et signalements publics légitimes. Aucune adresse personnelle, localisation privée, compte ou correspondance d'identité ne doit être révélée.

## Contrôles obligatoires

- Valider toutes les entrées côté serveur avec des schémas stricts.
- Limiter la taille, le format et la fréquence des requêtes.
- Ne jamais exposer de clé API dans le navigateur, le dépôt ou les journaux.
- Éviter de conserver les entrées de recherche lorsque ce n'est pas nécessaire.
- Ne pas enregistrer de données personnelles sensibles dans les logs.
- Protéger les routes privées par authentification et autorisation côté serveur.
- Ajouter des règles RLS si une base Supabase est introduite.
- Documenter la provenance et la date de chaque signal.

## Protection SSRF pour Web Check

Une future fonction d'analyse d'URL devra notamment :

- Autoriser uniquement HTTP/HTTPS.
- Bloquer localhost, les plages privées, link-local, multicast et adresses réservées.
- Résoudre et contrôler les adresses DNS avant chaque connexion.
- Revalider les redirections et limiter leur nombre.
- Bloquer les ports non nécessaires.
- Imposer des délais, limites de taille et types de contenu.
- Ne jamais transmettre les cookies ou identifiants du visiteur à l'URL analysée.
- Exécuter les récupérations dans un environnement isolé si possible.

## Résultats et réputation

- Un signalement communautaire n'est pas une preuve.
- Un résultat inconnu ne doit pas être transformé en résultat négatif.
- Les erreurs de source doivent être visibles.
- Les résultats doivent être datés et accompagnés d'un niveau de confiance.
- Prévoir un mécanisme de correction ou de contestation des informations erronées.

## Gestion des secrets

Utiliser des variables d'environnement serveur. Le fichier `.env.example` ne contient que des noms et valeurs fictives. En cas de fuite, révoquer et renouveler immédiatement le secret concerné.

## Avant mise en production

- Revue des dépendances et mises à jour.
- Tests de validation et de contrôle d'accès.
- Tests SSRF et anti-abus.
- Politique de confidentialité et conditions d'utilisation.
- Vérification des licences et conditions d'utilisation des sources de données.


## Audit d'empreinte numérique
Le module de recherche d'empreinte prépare les requêtes côté navigateur et n'envoie pas la coordonnée à une API NEXUS CHECK. L'ouverture d'un lien transmet toutefois la requête au moteur externe choisi. L'interface exige une confirmation de propriété ou d'autorisation. Aucun endpoint de récupération de compte n'est automatisé et aucun compte privé n'est énuméré. Les utilisateurs ne doivent jamais saisir de mot de passe, code OTP ou cookie.
