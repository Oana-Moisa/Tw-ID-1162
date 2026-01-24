# Sistem Informatic pentru Organizarea Turneelor de Jocuri Video (T.Web)

Aplicație **SPA + REST API** pentru organizarea turneelor de jocuri video:
- **Front-end**: React (Vite)
- **Back-end**: Express REST API + JWT
- **Persistență**: SQLite + Sequelize
- **Integrare externă**: IGDB (Twitch App Access Token) pentru căutare jocuri și cover-uri

## Funcționalități
- Autentificare JWT + sesiune persistentă (token în `localStorage`)
- Roluri: `ORGANIZER`, `PLAYER`
- **Tournaments CRUD** (doar organizatorul poate crea/edita/șterge propriile turnee)
- **Enrollments**
  - Player: enroll/unenroll
  - Organizer: vede și poate elimina înscrieri doar din propriile turnee
- **Matches**
  - Organizer: creează/actualizează scoruri/șterge meciuri doar în propriile turnee
- **Standings** (3–1–0) + meciuri ne-jucate (NJ)
- Integrare IGDB în UI: la creare/editare turneu, organizatorul caută jocul și selectează din rezultate (cu cover)

## Endpoint-uri principale
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/tournaments` (public list)
- `GET /api/tournaments/mine` (ORGANIZER – doar turneele proprii)
- `POST /api/tournaments`, `PUT /api/tournaments/:id`, `DELETE /api/tournaments/:id` (ORGANIZER, owner)
- `GET /api/tournaments/:id/enrollments` (ORGANIZER, owner)
- `POST /api/tournaments/:id/enrollments`, `DELETE /api/tournaments/:id/enrollments` (PLAYER)
- `DELETE /api/tournaments/:id/enrollments/:enrollmentId` (ORGANIZER, owner)
- `GET /api/tournaments/:id/matches` (public)
- `POST /api/tournaments/:id/matches` (ORGANIZER, owner)
- `PUT /api/matches/:id`, `DELETE /api/matches/:id` (ORGANIZER, owner)
- `GET /api/tournaments/:id/standings` (public)
- `GET /api/igdb/games/search?q=...` (auth) – căutare jocuri (IGDB)

## Prerechizite
- Node.js 18+ (recomandat) și npm

## Clonare
```bash
git clone https://github.com/Oana-Moisa/Tw-ID-1162.git
cd proiect-turnee
```

## Instalare dependențe
```bash
cd server
npm install
cd ../client
npm install
```

## Configurare variabile de mediu (server)
În directorul `server/`:
```bash
cp .env.example .env
```

Setează valori pentru:
- `PORT` (implicit `3001`)
- `JWT_SECRET` (obligatoriu)
- `JWT_EXPIRES_IN` (obligatoriu)
- `TWITCH_CLIENT_ID`, `TWITCH_CLIENT_SECRET` (opțional; necesar pentru integrarea IGDB)

## Rulare locală

### 1) Server (API)
```bash
cd server
npm run dev
```
Server: http://localhost:3001

### 2) Client (UI)
În alt terminal:
```bash
cd client
npm run dev
```
Client: http://localhost:5173

## Teste (backend)
```bash
cd server
npm test
```
