# Feuille de route

## Phase 0 : fondations
- [x] Définir le périmètre responsable du produit
- [x] Initialiser Next.js, TypeScript et Tailwind
- [x] Créer l'identité visuelle Dark Tech
- [x] Documenter architecture, sécurité et feuille de route
- [x] Vérifier installation, build et déploiement initial

## Phase 1 : interface
- [x] Page d'accueil responsive
- [x] Navigation et tableau de bord
- [x] Formulaire dynamique adapté aux modules
- [x] États de chargement, erreur et résultat (états inconnus à harmoniser dans le moteur commun)
- [ ] Accessibilité clavier et mobile

## Phase 2 : moteurs de vérification
- [x] Phone Check : format et métadonnées publiques non sensibles
- [x] Email Check : syntaxe, DNS/MX, SPF, DKIM sur sélecteurs courants, DMARC
- [x] Web Check : DNS, RDAP et Certificate Transparency (TLS direct et réputation restent à faire)
- [x] Business Check : accès guidé au registre officiel, consultation manuelle
- [x] Tests unitaires de validation et du moteur de signaux (tests d'intégration à compléter)

## Phase 3 : empreinte numérique personnelle
- [x] Recherche guidée de mentions publiques exactes pour une adresse ou un numéro
- [x] Liens vers moteurs de recherche avec requêtes préparées côté navigateur
- [x] Répertoire de points de contrôle officiels pour les comptes appartenant à l’utilisateur
- [ ] Intégration de sources publiques de compromission avec accès/API autorisés
- [ ] Historique privé des vérifications et suivi des demandes de suppression

## Phase 4 : moteur de risque
- [x] Schéma commun des indicateurs
- [x] Champs de provenance, fraîcheur et confiance définis (raccordement aux résultats à compléter)
- [x] Priorité de revue explicable et règles documentées (sans probabilité de fraude)
- [x] Gestion des résultats contradictoires et inconnus

## Phase 5 : NEXUS AI
- [ ] Synthèse des seuls éléments vérifiés
- [ ] Citations internes des sources
- [ ] Recommandations de sécurité prudentes
- [ ] Garde-fous contre les conclusions inventées

## Phase 6 : fiabilisation et lancement
- [ ] Limitation de débit et protections anti-abus
- [ ] Revue sécurité et confidentialité
- [ ] Politique de confidentialité et conditions d'utilisation
- [ ] Tests sur mobile et navigateurs
- [ ] Déploiement public contrôlé

## Hors périmètre

Identification de propriétaires privés, localisation personnelle, accès à des comptes ou bases privées, surveillance et profilage de personnes.
