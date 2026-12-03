# Spec 014 - Référencement Google (SEO) et moteurs IA (GEO)

Goal: www.hag-ink.com apparaissait dans Google avec « Aucune information n'est disponible pour cette
page » : `robots.txt` renvoyait `Disallow: /` parce que `SALON.noIndex` (garde de la migration, spec 006)
était resté à `true` après la bascule du 14/11/2026. Le site doit être lu et cité par Google, Bing et les
assistants IA (ChatGPT, Claude, Perplexity, Gemini, Copilot), en 4 langues.

Scope:
- `SALON.noIndex = false` ; `robots.txt` autorise `/` pour tous, nomme les robots IA (GPTBot,
  OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended…) et bloque seulement les zones privées
  (`/api/`, `/gestion`, `/rdv/`, `/experience/`, `/ambassadeurs/portail`). `noIndex = true` remet le
  blocage total (copies de test).
- `sitemap.xml` : accueil, `/reserver`, `/ambassadeurs` × 4 langues, avec hreflang.
- Canonical + hreflang (+ `x-default`) propres à chaque page (avant : `/reserver` héritait du canonical `/`).
- Meta robots `max-image-preview:large`, Open Graph par langue (`fr_FR`, `en_US`, `es_ES`, `nl_BE`).
- JSON-LD `@graph` : `WebSite` + `BarberShop`/`TattooParlor` (téléphone, adresse, carte, horaires groupés,
  catalogue des prestations depuis la base, note Google, réseaux, `ReserveAction` vers /reserver).
- `/llms.txt` (llmstxt.org) : fiche en anglais générée depuis la config + la base (horaires, prix, pages).
- IndexNow : clé publique `public/<clé>.txt` pour notifier Bing/Yandex à chaque mise à jour.
- Note Google mise à jour : 4,8/5, 4 avis (03/12/2026).
- Constructeurs purs dans `src/domain/seo.ts` (tests `tests/seo.test.ts`), adaptateur config dans `src/lib/seo.ts`.

Hors code (propriétaire / Robust) : Search Console (propriété domaine hag-ink.com, sitemap, demande
d'indexation), Bing Webmaster Tools (import depuis Search Console), fiche Google Business avec
www.hag-ink.com comme site, coordonnées GPS à confirmer (`SALON.geo`, jamais inventées).

Acceptance: `curl /robots.txt` ne contient plus `Disallow: /` seul et pointe vers le sitemap ; `/sitemap.xml`
liste 12 URL ; `/reserver` a son propre canonical ; l'accueil contient un JSON-LD valide (Rich Results Test) ;
`/llms.txt` répond 200 en `text/plain` ; le test d'URL en direct de Search Console indique « Exploration autorisée ».
