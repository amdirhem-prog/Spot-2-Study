# Spot 2 Study — Product Requirements Document (PRD)

**Source documents:** Analyst's *Spot 2 Study Level 2 Specification* (Chamia Cross-Caffey, MINS 350 Cairo Project), referred to below as **Specification 2**, which replaces the Level 1 Specification and the Level 1 User Stories List; and the instructor-provided **Prototype 2 starter** (`prototype2-starter.zip`).
**Status:** Prototype 2 planning. The application has not been built yet.

---

## 1. Project Overview

Spot 2 Study is a study location finder that helps college students discover places that match their study needs. The application focuses on **Chico**, including locations on the **Chico State campus** and nearby **coffee shops, libraries, and parks**.

Students can **search, browse, and compare** locations based on:

- Distance
- Noise level
- Operating hours
- Wi-Fi
- Seating

They can also view locations on a map, read ratings and reviews, save favorites, and share locations with others.

### What changed in Specification 2

- The **home screen shows study spot recommendations based on the time of day**.
- **Compare** is part of **Search**. Students compare **two or three** locations and choose which details to view.
- **Filters and search results stay the same** across **Search, Browse, and Map**.
- Students can explore without an account, but **registration is required to save favorites and submit reviews**.
- Each study location **must include operating hours, noise level, and Wi-Fi information**. **Photos are optional.**
- Location details come from **external sources when available**. **Noise information is entered manually at first** and later updated through student feedback.
- Students can **edit or delete their own reviews**.
- A **logical data model with six entities** is defined (Section 5).

---

## 2. Target Users

### Primary audience: college students

| Persona | Description | Needs |
| ------- | ----------- | ----- |
| **Maya Rodriguez, Individual Studier** | 20-year-old college student who works at a clothing store and prefers quiet off-campus settings. | Nearby locations; dependable Wi-Fi and outlets; useful noise information; a way to save favorite places. Time-based recommendations and filters that stay applied across views help her find suitable locations more easily. |
| **Ethan Carter, Group Studier** | 22-year-old college student involved in group projects. | A place where classmates can talk; enough seating; operating hours and reviews; an easy way to share a chosen location. He can compare two or three locations, view ratings and location details, and share a chosen location with classmates. |

### Other potential users
- Students looking for a different environment.
- Students who need a quick place to study between classes.
- Remote workers were mentioned as possible users, but **college students remain the main audience**.

### User roles (from the data model)
| Role | Can do |
| ---- | ------ |
| **Visitor** (not signed in) | Search, browse, compare, and view locations, ratings, and reviews. |
| **Registered user** (student, signed in) | Everything a visitor can do, plus save favorites, submit reviews, and edit or delete their own reviews. |
| **Administrator** | Update location information and manage location status changes, including closure notices and reasons. |

### Usage contexts
- **Platform:** a browser-based application usable on **phones and laptops**.
  - On a phone: checking options while walking between classes.
  - On a laptop: comparing many places before leaving.
- **Environments:** Chico State campus, student housing, nearby coffee shops, libraries, parks, and other study spaces in Chico.
- **Situations:** studying alone, meeting a group, or planning where to go after class.

---

## 3. Goals

From the Specification 2 summary and strategy:

1. **Show study spot recommendations based on the time of day** on the home screen.
2. **Make location comparison simple:** compare two or three locations under Search and choose which details to view.
3. **Keep filters and search results consistent** across Search, Browse, and Map.
4. **Let students explore without an account**, while requiring registration to save favorites and submit reviews.
5. **Give every location reliable core information:** operating hours, noise level, and Wi-Fi availability.
6. **Show ratings and reviews from students**, and let students manage their own reviews.

---

## 4. Functional Requirements

Each functional requirement maps to one of the **13 updated user stories** in Specification 2. Development tasks are in [`TASK-LIST.md`](./TASK-LIST.md).

| ID | Requirement | Feature (Spec 2) | User story |
| -- | ----------- | ---------------- | ---------- |
| FR-01 | **Search** for study locations near campus, with filters for noise level, distance, operating hours, and Wi-Fi. | Search for study locations | US-01: As a college student, I want to search for study locations near my campus so that I can find convenient places to complete my schoolwork. |
| FR-02 | **Browse** on-campus and off-campus study locations, with the two easy to tell apart. | Browse on campus locations | US-02: As a college student, I want to browse study locations on campus so that I can find places to work without leaving school. |
| FR-03 | **Map view** of study locations in relation to the student's current location. | View locations on map | US-03: As a student unfamiliar with the area, I want to view study locations on a map so that I can understand where they are in relation to my current location. |
| FR-04 | **Time-based recommendations** shown on the home screen when the application opens. | View time based recommendations | US-04: As a college student, I want to see recommended study locations based on the time of day when I open the application so that I can explore suitable options without having to search first. |
| FR-05 | **Filter by noise level.** | Filter by noise level | US-05: As a student who prefers quiet environments, I want to filter study locations by noise level so that I can find places where I can concentrate. |
| FR-06 | **Compare two or three locations under Search**, and choose which details to compare. | Compare locations under Search | US-06: As a college student, I want to compare two or three study locations and select which details to compare so that I can choose the environment that best fits my needs. |
| FR-07 | **Location details:** operating hours, noise level, Wi-Fi availability, amenities (seating, outlets), general environment (description), categories, optional photo, and status (open or closed). | View location details | US-07: As a college student, I want to view a study location's hours, noise level, Wi-Fi availability, amenities, and general environment so that I can decide whether it meets my study needs. |
| FR-08 | **View ratings and reviews** from other students. | View location ratings | US-08: As a college student, I want to view ratings from other students so that I can evaluate how suitable a location is for studying. |
| FR-09 | **Submit a review:** a 1–5 star rating, optional comments, and feedback about seating and Wi-Fi. Requires sign-in. | Submit study location review | US-09: As a student who has studied at a location, I want to submit a rating from 1-5 stars with optional comments and feedback about seating and Wi-Fi so that other students can learn about the environment before visiting. |
| FR-10 | **Save favorites** and view saved favorites. Requires sign-in. | Save location to favorites | US-10: As a college student, I want to save study locations to my favorites so that I can easily return to places I enjoyed studying. |
| FR-11 | **Share** a study location through a link or messaging application. | Share a spot with others | US-11: As a student working with classmates, I want to share a study location through a link or messaging application so that others can easily find our meeting place. |
| FR-12 | **Keep filters and search results** the same when switching between Search, Browse, and Map. | Keep filters and search results across views | US-12: As a college student, I want my selected filters and search results to remain the same when switching between Search, Browse, and Map so that I can explore locations without repeating my search. |
| FR-13 | **Edit or delete own reviews.** Requires sign-in. | Edit or delete own reviews | US-13: As a student who has submitted a review, I want to edit or delete my own review so that I can correct or remove information I previously shared. |

### Account requirement
As confirmed in Interview 2, users need a **basic account** to save favorites and submit reviews. Specification 2 includes this in the data model but not as a separate feature in the Feature Chart. Registration and sign-in are therefore supporting work for FR-09, FR-10, and FR-13, not a separate feature.

### Business rules (from Specification 2)
- Users must have a **unique username** and provide **either an email address or a phone number**.
- Visitors can search, browse, compare, and view locations **without an account**.
- Users must be **registered and signed in** to save favorites or submit reviews.
- Each review is connected to **one registered user and one study location**.
- Ratings use a **five-star scale**. Written comments are **optional**.
- Users can **edit or delete their own reviews**.
- Users **cannot save the same location more than once**.
- Each study location **must include operating hours, noise level, and Wi-Fi availability**.
- Locations **may belong to multiple categories**.
- Noise information is **initially entered manually** and later updated using student feedback.
- **Administrators** manage changes to location information and record closure notices and reasons.

### Out of scope for Prototype 2
These are not in the Specification 2 Feature Chart or user stories and are **not** built:

- Directions to a location
- Busy and quiet period information, or real-time crowd or noise monitoring
- Uploading photos (locations may have an optional photo, but students cannot upload photos)
- Organizing favorites into custom lists
- Suggesting new locations
- Reporting incorrect or outdated information
- Updating noise levels automatically from student feedback (Specification 2 says this comes "later")

---

## 5. Data Model

Specification 2 defines **six entities**. Table and column names follow the Data Schema Document. See [`WORKSPACE-RULES.md`](./WORKSPACE-RULES.md) for how they map to Supabase tables.

### Entities and attributes

**1. User:** stores account information for students and administrators.

| Attribute | Type | Notes |
| --------- | ---- | ----- |
| `user_id` | UUID | PK |
| `username` | String | Unique |
| `email` | String | Unique, optional |
| `phone_number` | String | Unique, optional |
| `role` | String | Student or administrator |
| `created_at` | Timestamp | |

Rule: a unique username, and either an email address or a phone number.

**2. StudyLocation:** stores study spot information.

| Attribute | Type | Notes |
| --------- | ---- | ----- |
| `location_id` | UUID | PK |
| `name` | String | |
| `address` | String | |
| `operating_hours` | String | Required |
| `noise_level` | String | Required |
| `wifi_available` | Boolean | Required |
| `amenities` | Text | |
| `description` | Text | Optional |
| `photo_url` | String | Optional |
| `status` | String | Open or closed |
| `closure_reason` | Text | Optional |
| `external_place_id` | String | Optional. Links the location to a mapping service. |

**3. Review:** stores student ratings and feedback.

| Attribute | Type | Notes |
| --------- | ---- | ----- |
| `review_id` | UUID | PK |
| `user_id` | UUID | FK → User |
| `location_id` | UUID | FK → StudyLocation |
| `star_rating` | Integer | 1–5 |
| `comments` | Text | Optional |
| `visit_datetime` | Timestamp | |
| `seating_feedback` | String | |
| `wifi_feedback` | String | |
| `created_at` | Timestamp | |

Rule: each review belongs to one registered user and one study location. Students may edit or delete their own reviews.

**4. Favorite:** records study locations saved by users.

| Attribute | Type | Notes |
| --------- | ---- | ----- |
| `favorite_id` | UUID | PK |
| `user_id` | UUID | FK → User |
| `location_id` | UUID | FK → StudyLocation |
| `saved_at` | Timestamp | |

Rule: a user cannot save the same location more than once.

**5. Category:** stores location categories such as library, coffee shop, park, and on-campus.

| Attribute | Type | Notes |
| --------- | ---- | ----- |
| `category_id` | UUID | PK |
| `category_name` | String | Unique |
| `description` | Text | Optional |
| `created_at` | Timestamp | |

**6. LocationCategory:** connects study locations to one or more categories.

| Attribute | Type | Notes |
| --------- | ---- | ----- |
| `location_category_id` | UUID | PK |
| `location_id` | UUID | FK → StudyLocation |
| `category_id` | UUID | FK → Category |
| `assigned_at` | Timestamp | |

Rule: the combination of `location_id` and `category_id` must be unique.

### Relationships

| Relationship | Cardinality | How it is stored |
| ------------ | ----------- | ---------------- |
| User writes Reviews | 1 : N | `Review.user_id` |
| StudyLocation receives Reviews | 1 : N | `Review.location_id` |
| Users save StudyLocations | M : N | `Favorite` (`user_id`, `location_id`) |
| StudyLocations belong to Categories | M : N | `LocationCategory` (`location_id`, `category_id`) |

---

## 6. Proposed Technical Architecture

### Technology stack

| Layer | Technology | Repository folder |
| ----- | ---------- | ----------------- |
| Client | **React** with **Vite** | `/client` |
| API | **Express** with **Node.js** | `/api` |
| Database | **Supabase** (PostgreSQL) | `/db` (schema, seed, and policy SQL files) |
| API contract | **OpenAPI** 3 | `api/openapi.yaml` |
| API tests | cURL smoke test and sample requests | `/tests` |
| Documentation | Markdown | `/docs` |

### Prototype 2 starter requirements
The instructor's Prototype 2 starter sets these requirements for the API:

- **Local only:** the API runs locally (`http://localhost:3001`). Prototype 2 has no deployment.
- **Supabase service role:** the API connects to Supabase with the service-role key, on the server only.
- **API key:** every request includes an `x-api-key` header that matches `API_KEY` in `api/.env`. This is a shared key for local development. It is separate from student accounts (Section 4), which are still needed for favorites and reviews.
- **OpenAPI:** the API contract is kept in `api/openapi.yaml`.
- **Smoke test:** `tests/smoke.sh` calls the API with cURL and exits non-zero on failure. `tests/requests.http` holds sample requests.
- **No direct database calls from the client:** the React client fetches data only from the API.
- **Replace the sample resource:** the starter's sample `assignments` table and routes are replaced with the Spot 2 Study entities.

### High-level structure

```
┌──────────────────────────────────┐
│  Browser (phone or laptop)       │
│  React client (Vite)             │
│  - Home: recommendations         │
│  - Search (with Compare)         │
│  - Browse, Map (shared filters)  │
│  - Location details, reviews     │
│  - Favorites, share              │
│  - Register / sign in            │
└────────────────┬─────────────────┘
                 │ HTTP / JSON
┌────────────────▼─────────────────┐      ┌──────────────────────┐
│  Express API (Node.js, local)    │─────▶│ External mapping     │
│  - Locations, search/filter      │      │ service (when        │
│  - Recommendations               │      │ available)           │
│  - Reviews (create/edit/delete)  │      └──────────────────────┘
│  - Favorites                     │
│  - x-api-key check               │
│  - Access rules (visitor/user/   │
│    administrator)                │
└────────────────┬─────────────────┘
                 │ Supabase client
┌────────────────▼─────────────────┐
│  Supabase (PostgreSQL)           │
│  users, study_locations, reviews,│
│  favorites, categories,          │
│  location_categories             │
└──────────────────────────────────┘
```

- The **client** runs in the browser. It shows the home screen recommendations, Search (including Compare), Browse, Map, location details, reviews, and favorites. Search, Browse, and Map share one set of filters and search results. If the student allows location access, the client uses the browser's location for distance and the map. Otherwise, the student can still explore.
- The **API** is the only layer that talks to Supabase. Every request carries the starter's `x-api-key` header. Discovery endpoints (locations, search, recommendations, ratings and reviews) are open to visitors. Favorites and review create, edit, and delete endpoints require a signed-in user, and a user can only change their own reviews. The API contract is documented in `api/openapi.yaml`.
- **Supabase** stores the six entities from Section 5. The schema, seed data, and optional row-level security policies are kept as SQL files in `/db` (`01_schema.sql`, `02_seed.sql`, `03_policies.sql`). Registration and sign-in support a unique username plus an email address or phone number.
- **External mapping service:** location details come from external sources when available. `external_place_id` links a location to that service. Which service to use is an open question.
- Secrets such as Supabase keys and the API key are kept in `api/.env`, which is ignored by Git. `api/.env.example` lists the variables with placeholder values only.

---

## 7. Constraints and Operating Assumptions

- **Geographic scope:** Chico only.
- **Platform:** browser-based, usable on phones and laptops.
- **Prototype 2 runs locally:** the API runs on `localhost` with no deployment, as the Prototype 2 starter requires.
- **Connectivity:** an internet connection is required to load locations, map information, reviews, and recommendations.
- **Accounts:** students can browse without an account. Saving favorites and submitting reviews require registration.
- **Consistent views:** selected filters and search results stay the same when switching between Search, Browse, and Map.
- **Location information:** may come from external mapping services. Some details require manual entry and student feedback.
- **Noise information:** entered manually at first.
- **Administration:** administrators manage location changes and closure notices.
- **No real-time monitoring:** the application does not rely on real-time crowd or noise monitoring.
- **Technology:** React with Vite (client), Express with Node.js (API), and Supabase (database).
- **Scope control:** only the 13 updated user stories in Specification 2 are in scope.

---

## 8. Open Questions

Specification 2 answered the Level 1 question about how students are identified: they use a basic account with a unique username and an email address or phone number. It also answered where noise information comes from: it is entered manually at first. These questions remain:

1. **Noise level values:** which noise level categories will be used (for example, quiet, moderate, loud)?
2. **Recommendation rules:** beyond the time of day, how should recommendations be chosen and ordered, and how many should the home screen show?
3. **Operating hours format:** `operating_hours` is a string. What format should it use, so the app can tell whether a location is open at a given time?
4. **Map coordinates:** the Data Schema Document has no latitude or longitude. Should coordinates come from the external mapping service through `external_place_id` or the address, and which mapping service should be used?
5. **Review feedback:** User Story 9 calls the comments and feedback optional, but the Data Schema Document doesn't mark `seating_feedback`, `wifi_feedback`, or `visit_datetime` as optional. Which are required, and what values are allowed for the feedback fields?
6. **Administrator tools:** administrators manage location information and closures, but no user story covers this. Does Prototype 2 need administrator screens, or will administrators edit data directly in Supabase?
7. **Seating and outlets:** these are stored in the `amenities` text field. Should they appear only in details and comparisons, or also as filters?
