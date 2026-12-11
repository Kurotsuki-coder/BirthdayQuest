# Birthday Quest — modifications finales

## Nouveautés
- Après la lettre, Ngoma peut choisir de revenir dans le royaume ou de le quitter.
- Le retour active le mode exploration libre : les quatre jeux restent rejouables sans nouveaux tickets, sans nouvelle progression et sans relancer la récompense finale.
- Le choix de quitter lance une cinématique d'adieu en plusieurs scènes, extraites du GIF fourni. Elle se termine sur l'écran « THE END ».
- Les images de la cinématique sont dans `frontend/src/assets/farewell-*.jpg`.

## Installation
Frontend :
```bash
cd frontend
npm ci
npm start
```

Backend Laravel (si nécessaire) :
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan serve
```

Le fichier `.env` local n'est pas inclus. Configure les variables de ton environnement à partir de `.env.example`.
