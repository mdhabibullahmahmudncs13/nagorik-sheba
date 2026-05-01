# Nagorik Sheba (নাগরিক সেবা)

A React Native mobile application for Union Parishad digital services in Bangladesh. Built with Expo SDK 54, TypeScript, and Appwrite backend.

## Features

- **Authentication** — Register, login, logout with role-based access (citizen / admin)
- **Certificates** — Apply for character, income, family, and other certificates
- **Birth & Death Registration** — Submit and track registration applications
- **Attestation** — Upload documents for attestation
- **Allowances** — View beneficiary lists for old age, widow's, poverty, and education allowances
- **Heir Information** — Search family tree and succession records
- **Problem Reporting** — Report local infrastructure issues with GPS location and photos
- **Healthcare** — Browse health tips, book doctor appointments
- **Legal Aid** — Access legal FAQ, request consultations, emergency contacts
- **Notice Board** — View official notices and announcements
- **Area Introduction** — Map, photos, and videos of the local area
- **Admin Panel** — Manage applications, notices, users, and allowances

## Tech Stack

- **Framework**: React Native + Expo SDK 54
- **Language**: TypeScript (strict mode)
- **Navigation**: Expo Router (file-based)
- **Backend**: Appwrite (cloud or self-hosted)
- **Forms**: react-hook-form + Zod validation
- **State**: React Context (AuthContext, AppContext)
- **Storage**: Appwrite Storage (documents, photos, videos)
- **Testing**: Jest + fast-check (property-based testing)

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- Appwrite account (cloud.appwrite.io or self-hosted)

### Installation

```bash
git clone <repo-url>
cd nagorik-sheba
npm install
```

### Environment Setup

```bash
cp .env.example .env
```

Edit `.env` with your Appwrite credentials. See `APPWRITE_SETUP.md` for detailed backend setup instructions.

### Running the App

```bash
npm start          # Start Expo dev server
npm run android    # Run on Android
npm run ios        # Run on iOS
```

### Running Tests

```bash
npm test           # Run all tests
npm run typecheck  # TypeScript type check
npm run lint       # ESLint
npm run format     # Prettier format
```

## Project Structure

```
nagorik-sheba/
├── app/                    # Expo Router screens
│   ├── (auth)/             # Login, Register
│   ├── (tabs)/             # Citizen tabs (Home, Applications, Notices, Profile)
│   ├── (admin-tabs)/       # Admin tabs (Dashboard, Applications, Notices, Users, Allowances)
│   ├── services/           # Service screens
│   └── application-detail/ # Dynamic application detail
├── components/             # Reusable UI components
├── contexts/               # AuthContext, AppContext
├── hooks/                  # useAsync, useNetworkStatus, usePagination, useFadeIn
├── lib/                    # Core utilities
│   ├── appwrite.ts         # Appwrite client config
│   ├── auth.ts             # Authentication functions
│   ├── database.ts         # Database operations
│   ├── storage.ts          # File upload/download
│   ├── cache.ts            # AsyncStorage caching
│   ├── errors.ts           # Error handling
│   ├── types.ts            # TypeScript interfaces
│   └── validations.ts      # Zod schemas
├── constants/              # Colors, typography, spacing
└── __tests__/              # Property-based tests
```

## Backend Setup

See `APPWRITE_SETUP.md` for complete instructions on setting up:
- Appwrite project and database
- 8 collections with attributes and indexes
- 3 storage buckets
- Collection permissions

## Default Credentials (Development)

After running the seed script or setting up manually:

- **Admin**: admin@nagoriksheba.gov.bd / Admin@123456
- **Citizen**: citizen@example.com / Citizen@123456

## License

Government of Bangladesh — Union Parishad Digital Services
