# Local Backend Setup Guide — Nagorik Sheba

The app now runs with a local-first backend (no Appwrite required).
All data is stored on-device using AsyncStorage, and file metadata is handled by a local storage shim.

## Quick Start

1. Install dependencies

```bash
npm install
```

2. Optional environment file

```bash
cp .env.example .env
```

No backend credentials are required for local mode.

3. Run the app

```bash
npm start
npm run android
npm run ios
```

## Local Data Behavior

- Authentication, documents, and app data are persisted locally on the current device/emulator.
- Clearing app storage or uninstalling the app will reset local data.
- A seeded admin and citizen user are created automatically if no data exists.

## Seeded Credentials (Local)

- Admin: admin@nagoriksheba.gov.bd / Admin@123456
- Citizen: citizen@example.com / Citizen@123456

## Notes for Development

- API compatibility is preserved through `lib/appwrite.ts` so existing screen code continues to work.
- Query helpers (`Query.equal`, `Query.orderDesc`, etc.) are implemented locally.
- If you later move to a hosted backend, replace `lib/appwrite.ts` with your server integration.
