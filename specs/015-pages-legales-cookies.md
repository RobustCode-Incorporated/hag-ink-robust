# Spec 015 - Pages légales, confidentialité et consentement cookies

Goal: le site public www.hag-ink.com collecte des données (réservations, candidatures ambassadeurs,
mesure d'audience). Décision du 03/12/2026 : **ROBUST CODE SARL** exploite et gère la plateforme et est
**responsable du traitement** des données. Le site doit l'afficher clairement, informer les visiteurs et
recueillir leur choix sur les cookies, selon le Code du numérique de la RDC (ordonnance-loi n° 23/010 du
13 mars 2023) en s'alignant sur le RGPD.

Scope:
- 4 pages en FR/EN/ES/NL (le français fait foi) : `/mentions-legales`, `/confidentialite`, `/cookies`,
  `/conditions` (réservation et utilisation). Textes dans `messages/legal/*.json` avec `{placeholders}` ;
  identité de l'exploitant et hébergeurs dans `SALON.legal` (`src/config/salon.ts`). Un champ `null`
  (RCCM, Id. Nat., N° impôt, siège, responsable de publication) n'est pas affiché : jamais de valeur inventée.
- Bannière cookies : « Refuser » et « Accepter » de même poids ; choix gardé 6 mois dans le cookie
  `hi_consent` (`v1.all` / `v1.necessary`, version → nouvelle demande). Vercel Web Analytics (sans cookie)
  ne se charge qu'après « Accepter ». Lien « Gérer les cookies » dans le pied de page qui rouvre la bannière.
- Cases de consentement (réservation, candidature ambassadeur) : nomment ROBUST CODE SARL et renvoient
  à la politique de confidentialité.
- Logique pure dans `src/domain/consent.ts` et `src/domain/legal-text.ts` (tests `tests/legal.test.ts`).

Durées de conservation annoncées (à valider avec le propriétaire) : fiche client et rendez-vous 3 ans après
le dernier rendez-vous ; ventes et pièces comptables 10 ans (OHADA) ; candidature refusée 12 mois ;
ambassadeur durée du programme + 3 ans ; empreintes anti-abus quelques heures ; journaux 30 jours ; choix cookies 6 mois.

Hors code : compléter `SALON.legal.operator` (RCCM, Id. Nat., N° impôt, siège, gérant) ; convention entre
Hag & Ink et ROBUST CODE SARL sur la gestion des données ; purge automatique selon les durées (à faire).

Acceptance: première visite → bannière ; « Refuser » → aucune requête `/_vercel/insights` ; « Accepter » →
analytics actif ; « Gérer les cookies » rouvre la bannière ; les 4 pages répondent 200 dans les 4 langues avec
leur canonical ; aucune page n'affiche « null » ou « { » ; les cases de consentement ont un lien vers /confidentialite.
