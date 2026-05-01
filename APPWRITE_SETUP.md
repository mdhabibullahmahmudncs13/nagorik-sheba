# Appwrite Backend Setup Guide — Nagorik Sheba

This document covers all required Appwrite configuration steps for the Nagorik Sheba mobile app.
Complete these steps before running the application.

---

## Task 2.1 — Create Appwrite Project and Database

### Step 1: Create an Appwrite Account / Instance

- **Cloud**: Sign up at [https://cloud.appwrite.io](https://cloud.appwrite.io)
- **Self-hosted**: Deploy via Docker following the [official guide](https://appwrite.io/docs/self-hosting)

### Step 2: Create a New Project

1. In the Appwrite Console, click **Create Project**
2. Enter project name: `Nagorik Sheba`
3. Copy the generated **Project ID** — you will need it for `.env`

### Step 3: Add a Platform

1. Inside the project, go to **Overview → Add Platform**
2. Select **React Native**
3. Enter your app's bundle ID / package name (e.g. `com.nagoriksheba.app`)
4. Save the platform

### Step 4: Create the Database

1. Go to **Databases → Create Database**
2. Name: `nagorik_sheba_db`
3. Copy the generated **Database ID**

### Step 5: Update Environment Variables

Open `nagorik-sheba/.env` and fill in the values:

```env
EXPO_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
EXPO_PUBLIC_APPWRITE_PROJECT_ID=<your_project_id>
EXPO_PUBLIC_APPWRITE_DATABASE_ID=<your_database_id>
```

For self-hosted instances, replace the endpoint with your server URL, e.g. `https://appwrite.example.com/v1`.

---

## Task 2.2 — Create Database Collections

Navigate to **Databases → nagorik_sheba_db → Create Collection** for each collection below.
After creating each collection, copy its **Collection ID** into `.env`.

---

### Collection: `users`

**Collection ID env var**: `EXPO_PUBLIC_APPWRITE_USERS_COLLECTION_ID`

| Attribute     | Type   | Required | Notes                          |
|---------------|--------|----------|--------------------------------|
| name          | String | Yes      | max 255                        |
| phone         | String | Yes      | max 20                         |
| nid           | String | Yes      | max 20                         |
| address       | String | Yes      | max 500                        |
| email         | String | No       | max 255                        |
| role          | Enum   | Yes      | Values: `citizen`, `admin`; default: `citizen` |

---

### Collection: `applications`

**Collection ID env var**: `EXPO_PUBLIC_APPWRITE_APPLICATIONS_COLLECTION_ID`

| Attribute       | Type     | Required | Notes                                                                 |
|-----------------|----------|----------|-----------------------------------------------------------------------|
| type            | Enum     | Yes      | Values: `character_certificate`, `national_certificate`, `income_certificate`, `unmarried_certificate`, `family_certificate`, `birth_registration`, `death_registration`, `correction_application`, `attestation`, `old_age_allowance`, `widows_allowance`, `poverty_allowance`, `education_assistance`, `legal_aid` |
| applicant_id    | String   | Yes      | max 36                                                                |
| applicant_name  | String   | Yes      | max 255                                                               |
| status          | Enum     | Yes      | Values: `Pending`, `Approved`, `Rejected`, `Ready_to_Collect`; default: `Pending` |
| submission_date | DateTime | Yes      |                                                                       |
| data            | String   | Yes      | JSON serialized; max 65535                                            |
| admin_comment   | String   | No       | max 1000                                                              |
| admin_id        | String   | No       | max 36                                                                |
| processed_date  | DateTime | No       |                                                                       |

---

### Collection: `notices`

**Collection ID env var**: `EXPO_PUBLIC_APPWRITE_NOTICES_COLLECTION_ID`

| Attribute    | Type     | Required | Notes                                              |
|--------------|----------|----------|----------------------------------------------------|
| title        | String   | Yes      | max 255                                            |
| body         | String   | Yes      | max 65535                                          |
| category     | Enum     | Yes      | Values: `General`, `Urgent`, `Government`, `Event` |
| published    | Boolean  | Yes      | default: `false`                                   |
| created_date | DateTime | Yes      |                                                    |
| author_id    | String   | Yes      | max 36                                             |
| author_name  | String   | Yes      | max 255                                            |

---

### Collection: `allowances`

**Collection ID env var**: `EXPO_PUBLIC_APPWRITE_ALLOWANCES_COLLECTION_ID`

| Attribute        | Type     | Required | Notes                                                                          |
|------------------|----------|----------|--------------------------------------------------------------------------------|
| category         | Enum     | Yes      | Values: `old_age_allowance`, `widows_allowance`, `poverty_allowance`, `education_assistance` |
| beneficiary_name | String   | Yes      | max 255                                                                        |
| nid              | String   | Yes      | max 20                                                                         |
| amount           | Integer  | No       |                                                                                |
| items            | String   | No       | max 500                                                                        |
| start_date       | DateTime | Yes      |                                                                                |
| status           | Enum     | Yes      | Values: `Active`, `Inactive`; default: `Active`                                |

---

### Collection: `problems`

**Collection ID env var**: `EXPO_PUBLIC_APPWRITE_PROBLEMS_COLLECTION_ID`

| Attribute     | Type     | Required | Notes                                                                    |
|---------------|----------|----------|--------------------------------------------------------------------------|
| category      | Enum     | Yes      | Values: `road_damage`, `water_supply`, `electricity`, `sanitation`, `street_light`, `garbage`, `other` |
| description   | String   | Yes      | max 2000                                                                 |
| location      | String   | Yes      | JSON serialized `{latitude, longitude, address?}`; max 500               |
| photos        | String[] | No       | Array of file IDs; max 3 items                                           |
| status        | Enum     | Yes      | Values: `Reported`, `In_Progress`, `Resolved`, `Closed`; default: `Reported` |
| priority      | Enum     | Yes      | Values: `Low`, `Medium`, `High`, `Urgent`; default: `Medium`             |
| reporter_id   | String   | Yes      | max 36                                                                   |
| reporter_name | String   | Yes      | max 255                                                                  |
| reported_date | DateTime | Yes      |                                                                          |
| resolved_date | DateTime | No       |                                                                          |
| admin_notes   | String   | No       | max 1000                                                                 |

---

### Collection: `appointments`

**Collection ID env var**: `EXPO_PUBLIC_APPWRITE_APPOINTMENTS_COLLECTION_ID`

| Attribute    | Type     | Required | Notes                                                          |
|--------------|----------|----------|----------------------------------------------------------------|
| doctor_id    | String   | Yes      | max 36                                                         |
| doctor_name  | String   | Yes      | max 255                                                        |
| patient_id   | String   | Yes      | max 36                                                         |
| patient_name | String   | Yes      | max 255                                                        |
| date         | DateTime | Yes      |                                                                |
| time         | String   | Yes      | e.g. `"10:00"` — max 10                                        |
| reason       | String   | Yes      | max 500                                                        |
| status       | Enum     | Yes      | Values: `Pending`, `Confirmed`, `Completed`, `Cancelled`; default: `Pending` |

---

### Collection: `heirs`

**Collection ID env var**: `EXPO_PUBLIC_APPWRITE_HEIRS_COLLECTION_ID`

| Attribute        | Type    | Required | Notes   |
|------------------|---------|----------|---------|
| family_id        | String  | Yes      | max 36  |
| nid              | String  | Yes      | max 20  |
| heir_name        | String  | Yes      | max 255 |
| relationship     | String  | Yes      | max 100 |
| succession_order | Integer | Yes      |         |
| parent_id        | String  | No       | max 36  |

---

### Collection: `doctors`

**Collection ID env var**: `EXPO_PUBLIC_APPWRITE_DOCTORS_COLLECTION_ID`

| Attribute       | Type     | Required | Notes                                    |
|-----------------|----------|----------|------------------------------------------|
| name            | String   | Yes      | max 255                                  |
| specialization  | String   | Yes      | max 255                                  |
| available_days  | String[] | Yes      | e.g. `["Saturday","Sunday","Monday"]`    |
| available_times | String   | Yes      | JSON serialized `TimeSlot[]`; max 1000   |
| contact         | String   | Yes      | max 50                                   |

---

## Task 2.3 — Create Indexes

For each collection, go to **Collection → Indexes → Create Index**.

---

### `users` Indexes

| Index Key | Type   | Attribute | Notes                  |
|-----------|--------|-----------|------------------------|
| phone     | Unique | phone     | Prevents duplicate phones |
| nid       | Unique | nid       | Prevents duplicate NIDs   |
| role      | Key    | role      | For role-based filtering  |

---

### `applications` Indexes

| Index Key       | Type | Attribute       | Notes                    |
|-----------------|------|-----------------|--------------------------|
| applicant_id    | Key  | applicant_id    | Fetch user's applications |
| status          | Key  | status          | Admin filtering by status |
| type            | Key  | type            | Filter by service type    |
| submission_date | Key  | submission_date | Sort by date (DESC)       |

---

### `notices` Indexes

| Index Key    | Type | Attribute    | Notes                        |
|--------------|------|--------------|------------------------------|
| published    | Key  | published    | Filter published notices only |
| category     | Key  | category     | Filter by notice category     |
| created_date | Key  | created_date | Sort newest first (DESC)      |

---

### `allowances` Indexes

| Index Key | Type | Attribute | Notes                       |
|-----------|------|-----------|-----------------------------|
| category  | Key  | category  | Filter by allowance type    |
| nid       | Key  | nid       | Search beneficiary by NID   |
| status    | Key  | status    | Filter active/inactive      |

---

### `problems` Indexes

| Index Key     | Type | Attribute     | Notes                        |
|---------------|------|---------------|------------------------------|
| reporter_id   | Key  | reporter_id   | Fetch user's reports         |
| status        | Key  | status        | Filter by problem status     |
| priority      | Key  | priority      | Sort/filter by priority      |
| reported_date | Key  | reported_date | Sort by date (DESC)          |

---

### `appointments` Indexes

| Index Key  | Type | Attribute  | Notes                          |
|------------|------|------------|--------------------------------|
| patient_id | Key  | patient_id | Fetch patient's appointments   |
| doctor_id  | Key  | doctor_id  | Fetch doctor's schedule        |
| date       | Key  | date       | Check availability by date     |
| status     | Key  | status     | Filter by appointment status   |

---

### `heirs` Indexes

| Index Key        | Type | Attribute        | Notes                        |
|------------------|------|------------------|------------------------------|
| family_id        | Key  | family_id        | Fetch all heirs in a family  |
| nid              | Key  | nid              | Look up heir by NID          |
| succession_order | Key  | succession_order | Sort by succession order     |

---

### `doctors` Indexes

| Index Key      | Type | Attribute      | Notes                         |
|----------------|------|----------------|-------------------------------|
| specialization | Key  | specialization | Filter doctors by specialty   |

---

## Task 2.4 — Configure Storage Buckets

Navigate to **Storage → Create Bucket** for each bucket below.
After creating each bucket, copy its **Bucket ID** into `.env`.

---

### Bucket: `documents`

**Bucket ID env var**: `EXPO_PUBLIC_APPWRITE_DOCUMENTS_BUCKET_ID`

| Setting           | Value                          |
|-------------------|--------------------------------|
| Name              | `documents`                    |
| Max File Size     | `10485760` (10 MB)             |
| Allowed MIME Types | `image/*`, `application/pdf`  |
| Encryption        | Enabled (recommended)          |
| Antivirus         | Enabled (if available)         |

**Permissions**:
- `read("user:{userId}")` — users read their own files
- `create("users")` — any authenticated user can upload
- `read("team:admin")`, `write("team:admin")` — admins have full access

---

### Bucket: `photos`

**Bucket ID env var**: `EXPO_PUBLIC_APPWRITE_PHOTOS_BUCKET_ID`

| Setting            | Value                                    |
|--------------------|------------------------------------------|
| Name               | `photos`                                 |
| Max File Size      | `5242880` (5 MB)                         |
| Allowed MIME Types | `image/jpeg`, `image/png`, `image/webp`  |
| Encryption         | Enabled (recommended)                    |

**Permissions**:
- `read("any")` — public read (area photos, problem photos)
- `create("users")` — any authenticated user can upload
- `write("team:admin")`, `delete("team:admin")` — admins can manage

---

### Bucket: `videos`

**Bucket ID env var**: `EXPO_PUBLIC_APPWRITE_VIDEOS_BUCKET_ID`

| Setting            | Value                        |
|--------------------|------------------------------|
| Name               | `videos`                     |
| Max File Size      | `52428800` (50 MB)           |
| Allowed MIME Types | `video/mp4`, `video/webm`    |
| Encryption         | Enabled (recommended)        |

**Permissions**:
- `read("any")` — public read (area introduction videos)
- `create("team:admin")`, `write("team:admin")`, `delete("team:admin")` — admin only

---

## Task 2.5 — Collection Permissions

Appwrite uses role-based permission strings. Configure these under each collection's **Settings → Permissions** tab.

> **Note on admin role**: Create a team named `admin` in Appwrite (**Auth → Teams → Create Team**). Add admin user accounts to this team. The permission string `team:admin` grants access to all members of that team.

---

### `users` Collection Permissions

| Operation | Permission String         | Description                          |
|-----------|---------------------------|--------------------------------------|
| Read      | `user:{userId}`           | Each user reads only their own document |
| Update    | `user:{userId}`           | Each user updates only their own document |
| Create    | `users`                   | Any authenticated user can create their profile |
| Read      | `team:admin`              | Admins can read all user documents   |
| Write     | `team:admin`              | Admins can update any user document  |
| Delete    | `team:admin`              | Admins can delete user documents     |

> In practice, set document-level permissions at creation time: when creating a user document, assign `read("user:{userId}")` and `update("user:{userId}")` to that specific document.

---

### `applications` Collection Permissions

| Operation | Permission String | Description                                      |
|-----------|-------------------|--------------------------------------------------|
| Create    | `users`           | Any authenticated user can submit an application |
| Read      | `team:admin`      | Admins can read all applications                 |
| Update    | `team:admin`      | Admins can update application status             |
| Delete    | `team:admin`      | Admins can delete applications                   |

> At document creation, also assign `read("user:{applicantId}")` so the applicant can view their own application. Users cannot update their own applications after submission.

---

### `notices` Collection Permissions

| Operation | Permission String | Description                                  |
|-----------|-------------------|----------------------------------------------|
| Read      | `any`             | Published notices are publicly readable      |
| Create    | `team:admin`      | Only admins can create notices               |
| Update    | `team:admin`      | Only admins can edit or publish notices      |
| Delete    | `team:admin`      | Only admins can delete notices               |

> For unpublished notices, restrict read to `team:admin` only. Use Appwrite queries (`Query.equal("published", true)`) on the client to filter published notices for citizens.

---

### `allowances` Collection Permissions

| Operation | Permission String | Description                              |
|-----------|-------------------|------------------------------------------|
| Read      | `any`             | Beneficiary lists are publicly readable  |
| Create    | `team:admin`      | Only admins can add beneficiaries        |
| Update    | `team:admin`      | Only admins can edit beneficiary records |
| Delete    | `team:admin`      | Only admins can remove beneficiaries     |

---

### `problems` Collection Permissions

| Operation | Permission String | Description                                   |
|-----------|-------------------|-----------------------------------------------|
| Create    | `users`           | Any authenticated user can report a problem   |
| Read      | `team:admin`      | Admins can read all problem reports           |
| Update    | `team:admin`      | Admins can update status, priority, notes     |
| Delete    | `team:admin`      | Admins can delete problem reports             |

> At document creation, assign `read("user:{reporterId}")` so the reporter can view their own reports. Users cannot update their own reports after submission.

---

### `appointments` Collection Permissions

| Operation | Permission String | Description                                     |
|-----------|-------------------|-------------------------------------------------|
| Create    | `users`           | Any authenticated user can book an appointment  |
| Read      | `team:admin`      | Admins can read all appointments                |
| Update    | `team:admin`      | Admins can confirm/cancel appointments          |
| Delete    | `team:admin`      | Admins can delete appointments                  |

> At document creation, assign `read("user:{patientId}")` so the patient can view their own appointments.

---

### `heirs` Collection Permissions

| Operation | Permission String | Description                          |
|-----------|-------------------|--------------------------------------|
| Read      | `any`             | Heir information is publicly readable |
| Create    | `team:admin`      | Only admins can add heir records     |
| Update    | `team:admin`      | Only admins can edit heir records    |
| Delete    | `team:admin`      | Only admins can delete heir records  |

---

### `doctors` Collection Permissions

| Operation | Permission String | Description                            |
|-----------|-------------------|----------------------------------------|
| Read      | `any`             | Doctor listings are publicly readable  |
| Create    | `team:admin`      | Only admins can add doctors            |
| Update    | `team:admin`      | Only admins can update doctor info     |
| Delete    | `team:admin`      | Only admins can remove doctors         |

---

## Final `.env` Checklist

After completing all steps above, your `nagorik-sheba/.env` should look like this (replace placeholders with real IDs):

```env
# Appwrite Configuration
EXPO_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
EXPO_PUBLIC_APPWRITE_PROJECT_ID=<project_id>
EXPO_PUBLIC_APPWRITE_DATABASE_ID=<database_id>

# Collection IDs
EXPO_PUBLIC_APPWRITE_USERS_COLLECTION_ID=<users_collection_id>
EXPO_PUBLIC_APPWRITE_APPLICATIONS_COLLECTION_ID=<applications_collection_id>
EXPO_PUBLIC_APPWRITE_NOTICES_COLLECTION_ID=<notices_collection_id>
EXPO_PUBLIC_APPWRITE_ALLOWANCES_COLLECTION_ID=<allowances_collection_id>
EXPO_PUBLIC_APPWRITE_PROBLEMS_COLLECTION_ID=<problems_collection_id>
EXPO_PUBLIC_APPWRITE_APPOINTMENTS_COLLECTION_ID=<appointments_collection_id>
EXPO_PUBLIC_APPWRITE_HEIRS_COLLECTION_ID=<heirs_collection_id>
EXPO_PUBLIC_APPWRITE_DOCTORS_COLLECTION_ID=<doctors_collection_id>

# Storage Bucket IDs
EXPO_PUBLIC_APPWRITE_DOCUMENTS_BUCKET_ID=<documents_bucket_id>
EXPO_PUBLIC_APPWRITE_PHOTOS_BUCKET_ID=<photos_bucket_id>
EXPO_PUBLIC_APPWRITE_VIDEOS_BUCKET_ID=<videos_bucket_id>
```

> **Security**: Never commit `.env` to version control. The `.gitignore` already excludes it.

---

## Requirements Coverage

| Task | Requirements |
|------|-------------|
| 2.1 Project & Database | 14.1 |
| 2.2 Collections | 14.1, 14.2, 14.3, 14.4, 14.5, 14.6, 14.7 |
| 2.3 Indexes | 14.11 |
| 2.4 Storage Buckets | 14.8, 14.9, 14.10 |
| 2.5 Permissions | 14.12 |
