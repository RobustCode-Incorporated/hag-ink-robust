# Spec 013 - Ordre des barbers aligné sur la feuille Comptabilité

Goal: le manager saisit chaque soir les recettes du jour en recopiant la feuille Google
« Comptabilité Hag & Ink » (colonnes Arnorld, Romeo, Guyston, martins, medy). Le système doit
présenter les barbers dans le même ordre pour éviter les erreurs d'attribution (constatées le 02/10
et le 14/11/2026 : montant d'un barber enregistré sur un autre).

Scope:
- Ordre = `staff.sort` : Arnold 1, Bilal (« Romeo » sur la feuille) 2, Guyston 3, Martins 4, Medy 5,
  Direction 90, Manager 91 (données, modifiable dans /gestion/equipe « Ordre »).
- Caisse « Client sans rendez-vous » : la liste Barber ne montre que les membres `bookable`, dans cet
  ordre, sans présélection (« — Choisir le barber — », champ requis).
- Tableau de bord : « CA par barber » et la liste du personnel suivent `sort` (plus le tri par CA).

Acceptance: la caisse affiche Arnold, Bilal, Guyston, Martins, Medy ; Direction/Manager n'y sont
plus proposés comme barber ; encaisser sans choisir de barber est bloqué par le navigateur.

Release notes (2026-12-02): deux notes ajoutées dans `src/config/release-notes.ts` (ordre de la caisse ;
reprise des recettes de la coupure fin novembre + dépenses juillet–novembre depuis la feuille) pour la
scène « Nouveautés » des rapports JOHN.

Barre de navigation (2026-12-02) : quand le nom du compte est identique au libellé de son rôle
(comptes « Direction » et « Manager »), la barre l'affiche une seule fois au lieu de « Direction / Direction ».
Acceptance : connecté en Direction ou Manager, le nom n'apparaît qu'une fois ; un barber voit toujours son nom + « Barber ».
