# Moteur d'évaluation des signaux techniques

## Objectif
Le moteur transforme des indicateurs documentés en une priorité de revue technique. Il ne produit ni probabilité de fraude ni verdict sur une personne ou une entreprise.

## Modèle commun
Chaque indicateur contient :
- un état : confirmé, non observé, inconnu ou contradictoire ;
- une nature : préoccupation, protection ou neutre ;
- une sévérité et un niveau de confiance ;
- une fraîcheur : récente, ancienne ou inconnue ;
- une source, une date de contrôle et une explication.

## Niveaux
- `no_alerts_observed` : aucun signal de préoccupation confirmé parmi les éléments fournis. Cela ne signifie pas « sûr ».
- `informational` : signal de préoccupation confirmé, mais de faible portée.
- `review` : une revue humaine est recommandée.
- `priority_review` : signal sévère, suffisamment fiable et récent, à examiner en priorité.
- `indeterminate` : données inconnues ou contradictoires empêchant une appréciation raisonnable.

## Règles de prudence
- Une donnée inconnue ou indisponible n'est jamais convertie en résultat négatif.
- Un signal protecteur ne neutralise pas automatiquement un signal préoccupant.
- Une donnée ancienne ne doit pas être présentée comme actuelle.
- Les sources et dates doivent accompagner les indicateurs.
- Le niveau est une priorité de vérification technique, pas une mesure de dangerosité ou de culpabilité.

## Implémentation
La logique est dans `lib/risk/assessment.ts`. Les tests Vitest couvrent les états inconnus, contradictoires, les données anciennes et les signaux protecteurs.
