# Design system de MétéoSpot

Ce document décrit entièrement le design tel qu'il est implémenté aujourd'hui pour une utilisation sur mobile (mise à jour du 28 novembre 2026).


## Principes

L'interface tient dans une colonne unique centrée, d'une largeur maximale de 768 px, pensée d'abord pour le mobile. Le fond de page reprend un dégradé dérivé de la température du moment, du haut de l'écran vers un gris très clair en bas de page. Newsreader est utilisé pour les titres et les chiffres, Manrope pour le reste.

Aucune ressource externe n'est chargée : les polices et les icônes sont hébergées dans `assets/`.

## Couleurs

### Neutres

| Variable | Valeur | Usage |
|---|---|---|
| `--text-primary` | `#1A1A18` | titres, valeurs importantes |
| `--text-secondary` | `#5F5E5A` | texte courant, libellés |
| `--text-other` | `#9B9A92` | texte désactivé (bouton d'état inactif) |
| `--surface` | `#FFFFFF` | fond direct de la recherche, des cartes d'état et de la fenêtre légale ; repli de la carte des 4 jours ; 30 % du mélange de fond de la courbe horaire |
| `--neutral-base` | `#F8F9F9` | repli direct de la courbe horaire ; forcé (pas un repli) sur la courbe du squelette de chargement ; ~55 % du mélange de fond de la carte des 4 jours ; bas du dégradé de page (`--page-bg` et fond de `body`) |
| `--pastille` | `#F0F1F3` | définie, non utilisée pour l'instant dans le CSS |
| `--line` | `rgba(26, 26, 24, 0.12)` | séparateurs (sous les onglets, infos secondaires, pied de page, en-tête de la fenêtre légale), bordure du bouton d'état désactivé |
| `--line-soft` | `rgba(26, 26, 24, 0.08)` | séparateurs discrets (lignes des 4 jours) |
| `--button-border` | `rgba(26, 26, 24, 0.5)` | bordure des boutons d'état |
| `--sun` | `#FFC233` | soleil et halo de l'arc solaire de jour (`.sun`, `.halo`) |
| `--focus` | `#1F3A5F` | définie, réservée pour un futur état de focus visible |
| `--error` | `#B70B0B` | définie, réservée pour l'état d'erreur |
| `--error-soft` | `#F8E7E7` | définie, réservée pour l'état d'erreur |

### Fond de page et dégradé de température

Le fond n'est plus propre à la carte météo : il couvre toute la page, via `--page-bg` posé sur `body[data-temp-palette]`.

- Repli, compris par tous les navigateurs : dégradé simple de `--temp-bg` (haut) vers `--neutral-base` (bas, à 2000px).
- Version finale, si le navigateur connaît `color-mix()` : un palier intermédiaire à 1100px mélange `--temp-bg` à 55 % avec `--neutral-base` avant de rejoindre le neutre, pour un fondu plus doux.

La carte météo principale (`.weather-card`) n'a plus de fond ni de dégradé propre : elle est transparente et laisse voir le dégradé de la page, pour une continuité visuelle entre l'en-tête et le contenu.

Tant qu'aucune température n'a été reçue (écrans de bienvenue, de localisation désactivée, de chargement ou d'erreur, avant que `data-temp-palette` soit posé sur `body`), c'est un dégradé « ciel » neutre par défaut qui s'affiche, défini directement dans `:root` : `--page-bg: linear-gradient(180deg, #EBECEE 0px, #F2F3F4 360px, #F9F9FA 844px)`.

### Palette de température

La palette est appliquée par l'attribut `data-temp-palette` posé sur `body`. Chaque palier définit trois couleurs :

- `--temp-bg` : le haut du dégradé de fond de page ;
- `--temp-accent` : le soulignement de l'onglet actif ;
- `--temp-num` : le grand chiffre de température et le maximum du jour dans les prévisions.

| Palier | `--temp-bg` | `--temp-accent` | `--temp-num` |
|---|---|---|---|
| `tres-froid` | `#CEF2F7` | `#4FD1E8` | `#1E6E7A` |
| `froid` | `#CFE4FA` | `#1387CC` | `#0A5C8F` |
| `frais` | `#D9EEDE` | `#3AA898` | `#1A6B60` |
| `doux` | `#EEE2BE` | `#D9A62E` | `#8F6008` |
| `chaud` | `#F6E4CB` | `#F18432` | `#9C4F0C` |
| `tres-chaud` | `#F5D6B8` | `#E63946` | `#B5252F` |
| `extreme` | `#EAD7E0` | `#7A1D4D` | `#7A1D4D` |

Les seuils de température de chaque palier sont définis dans la fonction `getTempPalette` (`js/utils.js`, testée dans `tests/palette.test.js`). Les valeurs par défaut dans `:root` (affichées tant qu'aucun palier n'est posé) reprennent celles de « chaud ».

La courbe des 24 heures a sa propre échelle de couleurs, indépendante des variables ci-dessus : `--curve-tres-froid` (`#4FD1E8`), `--curve-froid` (`#1387CC`), `--curve-frais` (`#3AA898`), `--curve-doux` (`#D9A62E`), `--curve-chaud` (`#F18432`), `--curve-tres-chaud` (`#E63946`), `--curve-extreme` (`#7A1D4D`), ainsi que `--rain` (`#378ADD`) pour les barres de pluie.

### Couleurs écrites en dur

| Où | Valeur |
|---|---|
| Rayons de l'arc solaire de jour (`.progress-bow`) | `#FFC233` |
| Arc solaire de nuit (`.night-mode`) | `rgb(66, 31, 66)` (arc), `rgb(121, 73, 121)` (soleil), `rgb(219, 138, 219)` (halo) |
| Fond du squelette de chargement (`.sk`) | `rgba(26, 26, 24, 0.08)` |
| Survol du bouton d'état (`.state-button:hover:not(:disabled)`) | `rgba(26, 26, 24, 0.04)` |

Le soulignement de l'onglet actif et le séparateur des informations secondaires, auparavant écrits en dur, utilisent désormais les tokens `--temp-accent` et `--line`.

## Typographie

Les deux polices sont hébergées dans `assets/fonts/` (format woff2, `font-display: swap`) :

- Newsreader (`--font-family-titles`), en graisses 500 et 600 ;
- Manrope (`--font-family-secondary`), en graisses 400, 500 et 600, référencées par `--font-weight-regular`, `--font-weight-medium` et `--font-weight-semibold`.

### Tailles

L'échelle est générique (par taille, pas par usage), sur une base de 16px :

| Variable | Valeur | Usage principal |
|---|---|---|
| `--font-size-xs` | 0.75rem (12px) | légende de la courbe horaire (`.curve-caption`) uniquement |
| `--font-size-sm` | 0.875rem (14px) | onglets, slogan, libellés, pied de page |
| `--font-size-md` | 1rem (16px) | recherche, texte courant, boutons, valeur min. du jour |
| `--font-size-lg` | 1.125rem (18px) | valeurs secondaires, maximum du jour |
| `--font-size-xl` | 1.375rem (22px) | titre du pied de page, titre de la fenêtre légale |
| `--font-size-xxl` | 1.75rem (28px) | titre de l'application, nom de ville, titres de prévisions, titres de cartes d'état |
| `--font-size-hero` | 5rem (80px) | plafond de la température principale |

La température principale, l'icône météo principale et les valeurs secondaires restent fluides :
- température : `clamp(3.5rem, 19vw, var(--font-size-hero))` ;
- icône : `clamp(96px, 34vw, 132px)` ;
- valeurs secondaires (humidité/pluie/vent) : `clamp(var(--font-size-lg), 5.5vw, var(--font-size-xl))`.

Quelques textes en SVG restent écrits en dur plutôt que de reprendre les tokens ci-dessus. Dans l'arc solaire : 11px pour les libellés de lever/coucher et l'heure courante (`.solar-bow-text`, dont héritent `.sunrise-text`, `.sunset-text` et `.current-label`, qui n'ont pas de taille propre), 0.5rem pour le texte « zzz » de nuit. Dans la courbe des 24 heures (un composant différent) : 12px pour les heures, le texte de pluie et le libellé de nuit (`.curve-hour`, `.curve-rain-text`, `.curve-night-label`), 16px pour la température affichée sur la courbe (`.curve-temp`).

Les onglets et le nom du jour utilisent `text-transform: capitalize`. La description météo (`.main-weather`), elle, ne met en majuscule que sa première lettre, via `::first-letter { text-transform: uppercase; }` — ce n'est pas un `capitalize`.

`font-weight: 700` apparaît à deux endroits sans qu'aucun `@font-face` ne charge cette graisse : sur `.curve-temp--strong` (Newsreader, température courante sur la courbe) et sur `.curve-hour--now` (Manrope, hérité de `.curve-hour` pour l'heure courante). Le navigateur fabrique donc un faux gras dans les deux polices à ces deux endroits, pas seulement dans Newsreader.

## Espacements, rayons et ombres

| Variable | Valeur | Usage |
|---|---|---|
| `--spacing-page` | 16px | marges latérales de page |
| `--spacing-gap` | 12px | sous les onglets, entre un titre de section (`<h2>`) et la carte qui suit |
| `--spacing-block` | 28px | espace courant entre blocs |
| `--spacing-section` | 36px | entre météo actuelle, 24 heures et 4 jours |

| Variable | Valeur | Usage |
|---|---|---|
| `--radius-card` | 16px | courbe horaire, carte des 4 jours |
| `--radius-state` | 20px | cartes d'état |
| `--radius-control` | 14px | champ de recherche, boutons d'état |
| `--radius-app` | 14px | coins supérieurs de la fenêtre légale |

Les boutons d'état et le champ de recherche partagent le même rayon de contrôle (14px) : le bouton n'est plus en forme de pilule, et la recherche est moins arrondie qu'auparavant.

Les bordures ne font pas toutes 1px : `.state-button` a une bordure de 1.5px, et le soulignement de l'onglet actif fait 2px. Aucune carte n'a de bordure (seulement une ombre) ; le reste des bordures, là où il y en a (séparateurs), fait bien 1px.

Les espaces en-tête→recherche et recherche→onglets utilisent `--spacing-block` (28px), pas `--spacing-gap` : seul l'espace sous les onglets, et celui entre un titre de section et sa carte, utilisent `--spacing-gap`.

Les cartes et les contrôles portent une ombre douce :

| Variable | Valeur | Usage |
|---|---|---|
| `--shadow-card` | `0 1px 2px rgba(26,26,24,.05), 0 6px 20px rgba(26,26,24,.04)` | courbe horaire, carte des 4 jours, cartes d'état |
| `--shadow-control` | `0 1px 2px rgba(26,26,24,.06), 0 6px 20px rgba(26,26,24,.04)` | champ de recherche |

## Composants

**En-tête et recherche.** L'en-tête contient le titre (Newsreader 600, `--font-size-xxl`). Le champ de recherche reprend `--surface`, un texte saisi en `--text-primary` (seul le placeholder utilise `--text-secondary`), une loupe de 18 px ajoutée en `::before`, et porte `--shadow-control`.

**Onglets des villes.** Les onglets défilent horizontalement sur une seule ligne, avec une barre de défilement masquée visuellement mais toujours parcourable (à la souris, au doigt ou au clavier). Chaque onglet a `min-height: 30px` (au-delà du minimum WCAG 2.2 de 24px), un texte en `--font-size-sm`, et ne rétrécit pas (`flex-shrink: 0`). L'onglet actif est souligné de 2 px en `--temp-accent`.

**Carte météo principale.** Transparente, sans fond propre : elle laisse voir le dégradé de la page. Elle comprend le nom de la ville, la température (en `--temp-num`), le texte secondaire (ressenti et description) et l'icône animée, puis humidité / pluie / vent sous un séparateur `--line`. Le ressenti n'a pas de tiret ajouté par le CSS : `.main-temperature-felt::before` est explicitement neutralisé (`content: none`).

**Arc solaire.** SVG injecté par JavaScript. De jour, l'arc est en pointillés `--text-secondary` à 28 % d'opacité, avec un soleil et un halo en `--sun`, et des rayons de progression en `#FFC233`. De nuit (`.night-mode`), les teintes deviennent violettes et les textes de lever/coucher ainsi que les rayons de progression sont masqués (`display: none`). Le CSS ne masque en revanche pas explicitement `.current-label` (l'heure courante) : à vérifier dans le rendu réel si elle reste affichée la nuit en plus du « zzz », ce point ne peut pas être tranché avec le CSS seul.

**Prévisions horaires.** La courbe des 24 heures vit dans une carte (`.hourly-curve`, `--radius-card`, `--shadow-card`) dont le fond mélange `--temp-bg` à 70 % et `--surface` à 30 % via `color-mix()` (repli : `--neutral-base` uni pour les navigateurs qui ne le supportent pas).

**Prévisions sur 4 jours.** Chaque jour occupe une ligne, en grille `40px / minmax(104px,2.8fr) / minmax(0,1.3fr) / minmax(0,2.1fr)` (icône+nom, icône+températures, pluie, vent), dans une carte (`.next-days-card`, repli `--surface`) dont le fond mélange, via `color-mix()`, `--temp-bg` et `--neutral-base` écrits respectivement à 50 % et 60 % dans le CSS (soit 110 %, normalisé par le navigateur à environ 45 % / 55 %). Les jours sont séparés par un simple filet `--line-soft`, sans carte individuelle par jour. Les icônes de jour font 28 px, celles de pluie et de vent 22 px (24 px et 20 px respectivement sous 349 px de large).

**Cartes d'état.** Fond `--surface`, `--radius-state` (20px), `--shadow-card`. Le titre est en Newsreader 600 (`--font-size-xxl`), le texte en Manrope 500 (`--font-size-md`). Le bouton n'est plus coloré selon le rôle de la carte : bordure `--button-border` uniforme, désactivé en `--line` / `--text-other`.

| État | Rôle ARIA |
|---|---|
| Bienvenue | `status` |
| Localisation désactivée | `status` |
| Chargement (squelette) | `status` |
| Météo indisponible | `alert` |

Sur la carte Météo Indisponible, le bloc « dernières données connues » est en `--font-size-lg`, `--text-secondary`, centré.

**Squelette de chargement.** Remplace l'ancien overlay plein écran. Des blocs `.sk` (fond `rgba(26,26,24,.08)`, coins arrondis 8px, pulsation `sk-pulse` 1,6s, coupée sous `prefers-reduced-motion: reduce`) reproduisent la silhouette de chaque zone : ville, température, icône (ronde), texte secondaire, valeurs secondaires, titres de section et zone de courbe. Le bloc de courbe du squelette (`.loading-skeleton .hourly-curve`) est forcé en `--neutral-base` pour éviter un résidu de la couleur de palier.

**Pied de page et fenêtre légale.** Séparateur `--line`, titre en `--font-size-xl`, logo OpenWeather de 30 px de haut, bouton d'ouverture des informations légales (`min-height: 44px`). La plupart des textes sont en `--font-size-sm`, à l'exception du nom de contact (`.contact-mail`) et du bouton légal (`.legal-link`), en `--font-size-md`. La fenêtre légale est un `<dialog id="legal-dialog">` posé en feuille du bas (92dvh maximum, animation `sheet-up` de 0,25s), avec un bouton de fermeture de 40 × 40 px et un en-tête séparé par `--line`.

## Icônes

Le projet compte 12 icônes animées, utilisées dans la carte météo principale. Ce sont des SVG autonomes (`viewBox="0 0 64 64"`), pilotés par des variables CSS définies dans chaque fichier (`--wi-ink`, `--wi-soft`, `--wi-sun`, `--wi-water`, `--wi-moon`, `--wi-shade`, avec des valeurs de repli). Chacune contient sa propre règle `prefers-reduced-motion: reduce` qui coupe les animations ; cette règle doit se trouver dans le SVG lui-même, puisqu'il est chargé via `<img>` et que le CSS de la page ne s'y applique pas.

Les 17 icônes statiques servent aux prévisions, aux états, à la recherche, à la goutte, au vent et à la géolocalisation. Dans les prévisions sur 4 jours, elles font 28 px (jour) et 22 px (pluie, vent) ; la loupe de recherche fait 18 px. Les icônes ne changent pas de couleur selon la température : le CSS n'y touche pas.

Une icône qui porte une information a un `alt` descriptif, une icône décorative a `alt=""`. Elles ont été dessinées par itérations avec Claude, dans un style inspiré de Skycons.

## Disposition

La mise en page garde une colonne unique centrée jusqu'à 768px de large. Le seul point de rupture encore actif dans `style.css` est `max-width: 349px`, qui réduit légèrement la taille des icônes et du texte des prévisions sur 4 jours. Au-dessus, les éléments clés (icône météo, température principale, valeurs secondaires) s'adaptent en continu via `clamp()` plutôt que par un second palier fixe.

Une disposition tablette et desktop a été conçue (deux colonnes sur desktop, séparateur vertical, carte météo pleine hauteur, prévisions horaires et 4 jours empilées à droite) mais reste au stade de maquette.

## Accessibilité

Le niveau visé est WCAG 2.2 AA, sans revendication de conformité RGAA. Ce qui est en place aujourd'hui :

- tous les éléments interactifs sont atteignables au clavier, avec le focus par défaut du navigateur ;
- les onglets font au moins 30 px de haut et le bouton de fermeture de la fenêtre légale 40 × 40 px, au-delà du minimum de 24 px exigé par WCAG 2.2 ;
- la barre de recherche est nommée par un `aria-label` (pas de `<label>` visible) ;
- le texte courant fait au moins `--font-size-sm` (14px) et vise un contraste d'au moins 4,5:1. La légende de la courbe et les annotations sont plus petites : heures, pluie et libellé de nuit de la courbe (12px), libellés de l'arc solaire (11px), et texte « zzz » (8px) ;
- les cartes d'état portent `role="status"` ou `role="alert"`, les boutons n'en portent pas ;
- les icônes animées coupent leurs animations sous `prefers-reduced-motion: reduce`, de même que la pulsation du squelette de chargement ;
- l'arc solaire a un nom accessible fourni par `role="img"` et un `aria-label` mis à jour par JavaScript.
