
# Birthday Quest — Ngoma's Edition

A birthday adventure built with Laravel (REST API) + Angular (frontend).

## Requirements
- PHP 8.2+
- Composer
- Node.js 20.19+ (or compatible with Angular 21)
- npm

## Project structure
- `backend/` Laravel API
- `frontend/` Angular standalone application

## 1. Backend setup
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan serve
```
The API is available at `http://127.0.0.1:8000/api`.

No database is required for the starter version. Progress is stored in the player's browser.

## 2. Frontend setup
In another terminal:
```bash
cd frontend
npm install
npm start
```
Open `http://localhost:4200`.

The Angular dev server proxies `/api` to Laravel using `proxy.conf.json`.

## 3. Production build
```bash
cd frontend
npm run build
```
The build output is generated in `frontend/dist/birthday-quest/browser` (Angular CLI may place it under `frontend/dist/birthday-quest` depending on the builder).

For a simple deployment:
1. Build Angular.
2. Copy the generated browser files into `backend/public/quest`.
3. Deploy Laravel to a PHP hosting provider.
4. Configure the domain to point to Laravel's `public/` directory.
5. Test `/api/health` and `/quest/`.

For separate hosting, deploy Angular to a static host and Laravel to a PHP host; set `apiBaseUrl` in `frontend/src/environments/environment.prod.ts` to your API URL and configure CORS in Laravel.

## Customize the birthday
- Name, attraction copy and messages: `frontend/src/app/data/quest-content.ts`
- Colors and visual styling: `frontend/src/styles.scss`
- API configuration: `frontend/src/environments/`
- Backend quest endpoint: `backend/routes/api.php`

## Notes
- This starter uses localStorage for progress and does not collect personal data.
- Add HTTPS before sharing publicly.
- Do not commit real secrets from `.env`.


## Transition cinématique personnalisée

Après avoir accepté l'invitation, une séquence de trois images s'affiche automatiquement :
la carte, le petit lapin, puis le gâteau. Chaque image possède son propre message et la barre
de progression avance pendant environ 12 secondes avant d'ouvrir la page d'accueil du royaume.
Les images sont stockées dans `frontend/src/assets/`.


## Royaume immersif – édition Ngoma

La carte principale est désormais une scène plein écran avec menu hamburger latéral, compteur de tickets,
progression, quatre attractions cliquables et notifications. Les entrées du menu donnent accès à la carte,
aux attractions, aux récompenses, au profil, aux paramètres sonores et aux informations du royaume.

Après les quatre attractions, le trésor d'anniversaire se déverrouille. Ngoma peut échanger ses tickets
contre la surprise finale : un grand visuel de gâteau, un message d'anniversaire et une petite note taquine.
Les tickets échangés sont enregistrés localement dans le navigateur.


## Accueil du royaume et premier mini-jeu

À la fin du chargement, une lettre royale de bienvenue s'ouvre automatiquement sur la carte.
Elle peut être fermée pour explorer le royaume. La première attraction est maintenant `The Magic Cups` :
trois gobelets se mélangent et la joueuse doit retrouver la balle magique. Chaque victoire affiche
le même message flirty et une animation de trois tickets dorés. Le premier jeu conserve son identifiant
de progression historique (`duck`) pour ne pas compter deux fois les anciennes sauvegardes locales.
