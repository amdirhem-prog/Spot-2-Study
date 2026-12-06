# Spot 2 Study — Development Task List (Prototype 2)

This task list breaks the **13 updated user stories** from the Analyst's *Spot 2 Study Level 2 Specification* (**Specification 2**) into development tasks. It follows [`PRD.md`](./PRD.md), which summarizes Specification 2 and the instructor's Prototype 2 starter requirements. Each task lists a description, the user story it belongs to, and testable acceptance criteria.

Rules for this list:

- Only the 13 user stories in Specification 2 are included. Features not in the Specification 2 Feature Chart are not built (see [Out of Scope](#out-of-scope-for-prototype-2)).
- The database uses the **six entities** from the Specification 2 Data Schema Document: User, StudyLocation, Review, Favorite, Category, and LocationCategory.
- Unresolved items are listed under [Open Questions](#open-questions-for-the-analyst). They are not turned into tasks until the Analyst answers.

**Task ID format:** `T-<story>.<n>`. For example, `T-05.2` is the second task for User Story 5. `T-00.x` tasks are shared foundation work that several stories depend on.

**Applies to every API task:** each new or changed endpoint is documented in `api/openapi.yaml` and checked by `tests/smoke.sh` (see T-00.6), and requires the `x-api-key` header from the Prototype 2 starter.

**Applies to every UI task:**
- The screen must be usable at both phone and laptop browser widths, because the specification calls for a browser-based application usable on phones and laptops.
- Visitors who are not signed in can use every discovery feature (search, browse, map, recommendations, compare, details, ratings, and reviews). Only saving favorites and submitting, editing, or deleting reviews require sign-in.

---

## Changes from the Level 1 Task List

| Area | Level 1 | Specification 2 |
| ---- | ------- | --------------- |
| User stories | 11 approved | **13**: adds US-12 (keep filters across views) and US-13 (edit or delete own reviews) |
| US-04 Recommendations | Shown on open | Based on the **time of day**, on the home screen |
| US-06 Compare | Two or more locations, fixed details | **Two or three** locations, **under Search**, student **selects which details** to compare |
| US-07 Details | Hours, amenities, environment | Adds **noise level, Wi-Fi availability, categories, optional photo, and status (open/closed)** |
| US-09 Reviews | Rating and written text | **1–5 stars**, **optional comments**, **seating and Wi-Fi feedback**, requires sign-in |
| Accounts | Open question | **Required** to save favorites and submit reviews: unique username plus email or phone |
| Campus / off-campus | A field on each location | Shown with **categories** (library, coffee shop, park, on-campus) |
| Data model | `locations`, `reviews`, `favorites` | **Six entities** from the Data Schema Document |
| Project setup | Not defined | Follows the instructor's **Prototype 2 starter**: local API with `x-api-key`, SQL in `/db`, OpenAPI in `api/openapi.yaml`, smoke test in `/tests` |
| Filters | Wi-Fi, outlets, seating, open now, distance, noise | **Noise level, distance, operating hours, and Wi-Fi**. Seating and outlets are shown as amenities (see Open Question 7). |

---

## User Story Index

| ID    | User story (summary) | Feature (Spec 2) |
| ----- | -------------------- | ---------------- |
| US-01 | Search for study locations near my campus | Search for study locations |
| US-02 | Browse study locations on campus | Browse on campus locations |
| US-03 | View study locations on a map relative to my current location | View locations on map |
| US-04 | See recommended study locations based on the time of day when I open the application | View time based recommendations |
| US-05 | Filter study locations by noise level | Filter by noise level |
| US-06 | Compare two or three study locations and select which details to compare | Compare locations under Search |
| US-07 | View a location's hours, noise level, Wi-Fi availability, amenities, and general environment | View location details |
| US-08 | View ratings from other students | View location ratings |
| US-09 | Submit a 1–5 star rating with optional comments and seating and Wi-Fi feedback | Submit study location review |
| US-10 | Save study locations to my favorites | Save location to favorites |
| US-11 | Share a study location through a link or messaging application | Share a spot with others |
| US-12 | Keep my filters and search results when switching between Search, Browse, and Map | Keep filters and search results across views |
| US-13 | Edit or delete my own review | Edit or delete own reviews |

---

## Foundation (shared by several stories)

### T-00.1 — Set up the API from the Prototype 2 starter
- **Description:** Add the instructor's Prototype 2 starter API to `/api`: `package.json`, `src/index.js` (Express app with the `x-api-key` check and `GET /api/health`), `src/lib/supabase.js` (service-role Supabase client), and `.env.example`. Merge the starter's setup steps into the existing `api/README.md` and its ignore rules into the existing `.gitignore` without removing current content. The sample `assignments` routes are replaced by Spot 2 Study routes in later tasks.
- **User story:** Supports US-01 through US-13
- **Acceptance criteria:**
  - [ ] After `cp .env.example .env`, filling in the Supabase values, and `npm install`, `npm run dev` starts the API on `http://localhost:3001`.
  - [ ] `GET /api/health` with a valid `x-api-key` header returns `200` and `{ "ok": true }`.
  - [ ] A request without the `x-api-key` header, or with a wrong key, returns `401`.
  - [ ] `api/.env.example` holds placeholder values only, and `.env` is ignored by Git.
  - [ ] The existing `.gitignore` entries (`node_modules/`, `.env`, `.DS_Store`, `dist/`, `build/`) are kept.
  - [ ] No `assignments` table, route, or test remains once the Spot 2 Study routes are added.

### T-00.2 — Database schema for the six entities
- **Description:** Write `db/01_schema.sql`, replacing the starter's template, to create one table for each of the six entities in the Data Schema Document: `users`, `study_locations`, `reviews`, `favorites`, `categories`, and `location_categories`. Use the attribute names, types, primary keys, and foreign keys from the Data Schema Document.
- **User story:** Supports US-01 through US-13
- **Acceptance criteria:**
  - [ ] Running `db/01_schema.sql` on an empty Supabase database creates all six tables without errors.
  - [ ] Each table has the columns, primary key, and foreign keys listed in the Data Schema Document.
  - [ ] Inserting a user with a duplicate `username` fails. Inserting a user with neither `email` nor `phone_number` fails. Duplicate `email` or `phone_number` values fail.
  - [ ] Inserting a study location without `operating_hours`, `noise_level`, or `wifi_available` fails. `description`, `photo_url`, `closure_reason`, and `external_place_id` can be left empty.
  - [ ] Inserting a review with a `star_rating` outside 1–5 fails. A review with no `comments` succeeds.
  - [ ] Inserting a second favorite with the same `user_id` and `location_id` fails.
  - [ ] Inserting a second `location_categories` row with the same `location_id` and `category_id` fails. Inserting a duplicate `category_name` fails.
  - [ ] Deleting a review does not delete its user or study location.
  - [ ] Primary keys are UUIDs, as the Data Schema Document specifies.

### T-00.3 — Seed data for categories and Chico study locations
- **Description:** Write `db/02_seed.sql`, replacing the starter's sample data, with the categories named in Specification 2 (library, coffee shop, park, on-campus) and a set of Chico study locations: spots on the Chico State campus and nearby coffee shops, libraries, and parks. Link each location to one or more categories. Noise levels are entered manually, as Specification 2 states.
- **User story:** Supports US-01 through US-08
- **Acceptance criteria:**
  - [ ] Running the seed file creates the library, coffee shop, park, and on-campus categories.
  - [ ] The seed includes both on-campus locations and off-campus locations.
  - [ ] Every seeded location has a name, address, operating hours, noise level, Wi-Fi availability, amenities, and status.
  - [ ] At least one seeded location belongs to more than one category.
  - [ ] Running `db/02_seed.sql` after `db/01_schema.sql` completes without errors.

### T-00.4 — Registration and sign-in
- **Description:** Let a student create a basic account and sign in, as confirmed in Interview 2. An account has a unique username and either an email address or a phone number. New accounts get the student role. Specification 2 includes the account requirement in the data model, not as a separate feature, so this task exists only to support favorites and reviews. Passwords and sessions are handled by Supabase Auth through the API; each Auth account is linked to its `users` row by the same UUID, and passwords are never stored in the `users` table.
- **User story:** Supports US-09, US-10, and US-13
- **Acceptance criteria:**
  - [ ] A student can register with a unique username and an email address, or with a unique username and a phone number.
  - [ ] Registering with a username that is already taken shows an error, and no account is created.
  - [ ] Registering with neither an email address nor a phone number shows an error, and no account is created.
  - [ ] A registered student can sign in and sign out.
  - [ ] A newly registered account has the student role.
  - [ ] A visitor who never signs in can still use all discovery features.

### T-00.5 — API access rules
- **Description:** Add access rules to the Express API. Discovery endpoints are open to visitors. Favorites endpoints and review create, edit, and delete endpoints require a signed-in user. The signed-in user's id comes from their session, never from the request body.
- **User story:** Supports US-09, US-10, and US-13
- **Acceptance criteria:**
  - [ ] Search, browse, map, recommendation, location detail, and ratings endpoints return data without a signed-in user (the starter's `x-api-key` header is still required).
  - [ ] Favorites and review create, edit, and delete requests without a signed-in user return an unauthorized response, and nothing changes in the database.
  - [ ] A `user_id` sent in a request body is ignored. The signed-in user's id is used instead.

### T-00.6 — OpenAPI contract and smoke test
- **Description:** Replace the starter's sample `assignments` content in `api/openapi.yaml`, `tests/smoke.sh`, and `tests/requests.http` with the Spot 2 Study endpoints. Keep `db/03_policies.sql` as the place for row-level security policies. It can stay a stub while the API uses the service-role key.
- **User story:** Supports US-01 through US-13
- **Acceptance criteria:**
  - [ ] `api/openapi.yaml` describes every Spot 2 Study endpoint, with its parameters, request body, and response codes, and is valid OpenAPI 3.
  - [ ] With the API running and seeded, `BASE_URL=http://localhost:3001 AUTH=<API_KEY> bash tests/smoke.sh` passes, and it exits non-zero if any check fails.
  - [ ] `tests/smoke.sh` checks `GET /api/health` and at least one request to each endpoint group: locations, recommendations, reviews, and favorites.
  - [ ] `tests/requests.http` has a sample request for each endpoint.

---

## US-01 — Search for study locations near campus

> As a college student, I want to search for study locations near my campus so that I can find convenient places to complete my schoolwork.

### T-01.1 — Search and filter API endpoint
- **Description:** Add an Express endpoint that returns study locations matching a search term. It accepts optional filters for distance, operating hours (open at the current time), and Wi-Fi availability. Noise level is added in T-05.1. When the client sends the student's coordinates, each result includes its distance. Results can be ordered nearest first and limited to a selected maximum distance. Each result includes its categories and status.
- **User story:** US-01
- **Acceptance criteria:**
  - [ ] A request with a search term returns only locations that match the term.
  - [ ] A request combining a search term with one or more filters returns only locations that match the term **and** every filter.
  - [ ] A request with the Wi-Fi filter returns only locations where `wifi_available` is true.
  - [ ] A request with the "open now" filter excludes locations whose operating hours do not include the current time, and locations whose status is closed.
  - [ ] When coordinates are sent, each result includes a distance and results are ordered nearest first. When coordinates are not sent, results are still returned, without distance.
  - [ ] When coordinates and a maximum distance are sent, only locations within that distance are returned. For example, with locations 0.5 and 10 miles away, a 1-mile maximum returns only the 0.5-mile location.
  - [ ] When a maximum distance is sent without coordinates, the endpoint returns a validation error and doesn't silently ignore the filter.
  - [ ] A zero, negative, or non-numeric maximum distance returns a validation error.
  - [ ] A request that matches nothing returns an empty list with a success status.

### T-01.2 — Search view with filters
- **Description:** Add a Search view to the React client: a search input plus filter controls for distance, operating hours (open now), and Wi-Fi. Results appear as a list. Compare (US-06) is part of this view.
- **User story:** US-01
- **Acceptance criteria:**
  - [ ] Typing a term and submitting shows matching locations.
  - [ ] Changing a filter updates the results without clearing the search term.
  - [ ] Choosing a maximum distance shows only locations within that distance. Clearing it shows all matching locations again.
  - [ ] If the student hasn't granted location permission, the distance control is disabled with a short explanation, and the other filters keep working.
  - [ ] Each result shows its name, categories, status, and distance when available.
  - [ ] If nothing matches, the view shows a "no results" message.
  - [ ] Selecting a result opens that location's detail view (T-07.2).

---

## US-02 — Browse study locations on campus

> As a college student, I want to browse study locations on campus so that I can find places to work without leaving school.

### T-02.1 — List locations API endpoint
- **Description:** Add an Express endpoint that returns study locations with their categories. It accepts an optional on-campus filter, which uses the on-campus category. Locations without the on-campus category are off-campus.
- **User story:** US-02
- **Acceptance criteria:**
  - [ ] A request with no filter returns both on-campus and off-campus locations.
  - [ ] A request with the on-campus filter returns only locations in the on-campus category.
  - [ ] Each result includes its categories.

### T-02.2 — Browse view with on-campus and off-campus distinction
- **Description:** Add a Browse view that lists study locations, lets the student show only on-campus locations, and makes on-campus and off-campus locations easy to tell apart.
- **User story:** US-02
- **Acceptance criteria:**
  - [ ] Opening Browse lists study locations without the student typing a search.
  - [ ] Turning on the on-campus option shows only on-campus locations. Turning it off shows all locations again.
  - [ ] Each listed location has a visible on-campus or off-campus label.
  - [ ] Browse works when the student has not granted location permission.

---

## US-03 — View study locations on a map

> As a student unfamiliar with the area, I want to view study locations on a map so that I can understand where they are in relation to my current location.

### T-03.1 — Map view with location markers
- **Description:** Add a Map view in the React client that shows a marker for each study location. Locations are placed using the external mapping service, through `external_place_id` when available or the address (see Open Question 4). On-campus and off-campus markers look different.
- **User story:** US-03
- **Acceptance criteria:**
  - [ ] The map shows one marker for each study location in the current results.
  - [ ] On-campus markers look visibly different from off-campus markers.
  - [ ] Selecting a marker shows the location's name and a link to its detail view.

### T-03.2 — Show the student's current location on the map
- **Description:** Request the browser's location permission and show the student's current position on the map relative to the study locations.
- **User story:** US-03
- **Acceptance criteria:**
  - [ ] If the student allows location access, a distinct "you are here" marker appears at their position.
  - [ ] If the student denies location access, the map still shows all study location markers and a message says the current location is unavailable.

---

## US-04 — Time-based recommendations on open

> As a college student, I want to see recommended study locations based on the time of day when I open the application so that I can explore suitable options without having to search first.

### T-04.1 — Time-based recommendations API endpoint
- **Description:** Add an Express endpoint that returns several recommended study locations based on the current time of day, using stored operating hours and status. It does not use real-time crowd or noise monitoring.
- **User story:** US-04
- **Acceptance criteria:**
  - [ ] The endpoint returns more than one location when the database contains more than one location that is open at the current time.
  - [ ] Locations whose operating hours do not include the current time are not recommended.
  - [ ] Locations whose status is closed are not recommended.
  - [ ] Requests made at two times of day with different sets of open locations return different recommendations.
  - [ ] The endpoint does not depend on any real-time crowd or noise data source.

### T-04.2 — Recommendations on the home screen
- **Description:** Show the time-based recommendations on the home screen, which students see as soon as the application opens.
- **User story:** US-04
- **Acceptance criteria:**
  - [ ] Opening the application shows several recommended locations without the student typing a search or setting a filter.
  - [ ] Each recommendation shows its name, categories, and operating hours.
  - [ ] Selecting a recommendation opens its detail view.
  - [ ] When no locations are open at the current time, the home screen shows a message instead of an empty area.

---

## US-05 — Filter by noise level

> As a student who prefers quiet environments, I want to filter study locations by noise level so that I can find places where I can concentrate.

### T-05.1 — Noise level filter in the API
- **Description:** Add a noise level filter to the search and list endpoints (T-01.1, T-02.1).
- **User story:** US-05
- **Acceptance criteria:**
  - [ ] A request with a noise level filter returns only locations with that noise level.
  - [ ] The noise level filter can be combined with a search term and the other filters.
  - [ ] A request with a noise level value that isn't one of the agreed values (Open Question 1) returns a validation error.

### T-05.2 — Noise level filter control
- **Description:** Add a noise level control to the shared filters used by Search, Browse, and Map.
- **User story:** US-05
- **Acceptance criteria:**
  - [ ] Choosing a noise level updates the results so only matching locations are shown.
  - [ ] Clearing the noise level filter shows the unfiltered results again.

---

## US-06 — Compare two or three locations under Search

> As a college student, I want to compare two or three study locations and select which details to compare so that I can choose the environment that best fits my needs.

### T-06.1 — Distance calculation
- **Description:** Calculate the distance from the student's current location to each study location. This requires location permission. Students who don't share their location can still use the app.
- **User story:** US-06 (also used by US-01)
- **Acceptance criteria:**
  - [ ] For a known pair of coordinates, the calculated distance matches the expected value within a documented tolerance.
  - [ ] Distance is shown in one consistent unit.
  - [ ] If location permission is not granted, distance shows as unavailable and no error is thrown.

### T-06.2 — Select two or three locations from Search
- **Description:** In the Search view, let the student pick locations from the results to compare. Compare holds two or three locations.
- **User story:** US-06
- **Acceptance criteria:**
  - [ ] The student can add a location to the comparison from the Search results.
  - [ ] The student can remove a location from the comparison.
  - [ ] The comparison can't be opened with fewer than two locations.
  - [ ] Adding a fourth location is blocked, and a message says the limit is three.

### T-06.3 — Choose details and compare side by side
- **Description:** Show the selected locations side by side. The student chooses which details to compare from the location details in US-07 (operating hours, noise level, Wi-Fi availability, amenities, and status) and distance.
- **User story:** US-06
- **Acceptance criteria:**
  - [ ] Each selected location appears in its own column or row.
  - [ ] The student can turn each detail on or off, and the comparison shows only the chosen details.
  - [ ] Every chosen detail is shown for every selected location.
  - [ ] If distance is chosen and location permission isn't granted, distance shows as unavailable.
  - [ ] The comparison is readable on both phone and laptop widths.

---

## US-07 — View location details

> As a college student, I want to view a study location's hours, noise level, Wi-Fi availability, amenities, and general environment so that I can decide whether it meets my study needs.

### T-07.1 — Location detail API endpoint
- **Description:** Add an Express endpoint that returns one study location by `location_id`, with its operating hours, noise level, Wi-Fi availability, amenities, description (general environment), categories, photo URL, status, and closure reason.
- **User story:** US-07
- **Acceptance criteria:**
  - [ ] A request for an existing id returns all the fields listed in the description, including its categories.
  - [ ] Optional fields that are empty (`description`, `photo_url`, `closure_reason`) are returned as empty, not as errors.
  - [ ] A request for an id that does not exist returns a not-found response.

### T-07.2 — Location detail view
- **Description:** Add a detail view in the React client that shows the location information from T-07.1.
- **User story:** US-07
- **Acceptance criteria:**
  - [ ] The detail view shows the location's operating hours, noise level, Wi-Fi availability, amenities, description, categories, and status (open or closed).
  - [ ] When the location has a photo, the photo is shown. When it has none, no broken image or empty photo area appears.
  - [ ] When the status is closed, the view shows that it is closed and the closure reason if one is recorded.
  - [ ] Each location's detail view has its own URL, which US-11 uses for sharing.

---

## US-08 — View ratings from other students

> As a college student, I want to view ratings from other students so that I can evaluate how suitable a location is for studying.

### T-08.1 — Ratings and reviews API endpoint
- **Description:** Add an Express endpoint that returns a location's reviews, average star rating, and number of ratings. Each review includes the reviewer's username, star rating, comments, visit date and time, seating feedback, and Wi-Fi feedback.
- **User story:** US-08
- **Acceptance criteria:**
  - [ ] For a location with reviews, the response includes each review's fields from the description, the average rating, and the count.
  - [ ] For a location with no reviews, the response returns an empty list and no average.
  - [ ] The response never includes reviewers' email addresses or phone numbers.

### T-08.2 — Ratings and reviews on the detail view
- **Description:** Show the average rating, the number of ratings, and each review on the location detail view.
- **User story:** US-08
- **Acceptance criteria:**
  - [ ] The detail view shows the average star rating and the number of ratings.
  - [ ] Each review shows its star rating, comments (when present), visit date and time, seating feedback, and Wi-Fi feedback.
  - [ ] A location with no ratings shows a "no ratings yet" message.

---

## US-09 — Submit a study location review

> As a student who has studied at a location, I want to submit a rating from 1-5 stars with optional comments and feedback about seating and Wi-Fi so that other students can learn about the environment before visiting.

### T-09.1 — Submit review API endpoint
- **Description:** Add an Express endpoint that lets a signed-in user submit a review for a location: a 1–5 star rating, optional comments, visit date and time, seating feedback, and Wi-Fi feedback. Which feedback fields are required follows the answer to Open Question 5.
- **User story:** US-09
- **Acceptance criteria:**
  - [ ] A valid submission from a signed-in user is saved, linked to that user and the location, and is returned by the T-08.1 endpoint.
  - [ ] A submission with no comments is accepted.
  - [ ] A star rating that is missing, not a whole number, or outside 1–5 returns a validation error, and nothing is saved.
  - [ ] A submission without sign-in returns an unauthorized response, and nothing is saved.
  - [ ] A submission for a location that does not exist returns a not-found response.

### T-09.2 — Review form
- **Description:** Add a review form on the location detail view with a 1–5 star rating, an optional comments field, visit date and time, seating feedback, and Wi-Fi feedback.
- **User story:** US-09
- **Acceptance criteria:**
  - [ ] A signed-in student who submits a valid review sees it on the detail view without a manual page refresh.
  - [ ] Submitting without a star rating shows a validation message, and the review is not posted.
  - [ ] Submitting without comments works.
  - [ ] A visitor who isn't signed in sees a prompt to sign in or register instead of the form.

---

## US-10 — Save locations to favorites

> As a college student, I want to save study locations to my favorites so that I can easily return to places I enjoyed studying.

### T-10.1 — Favorites API
- **Description:** Add Express endpoints for a signed-in user to save a favorite, remove a favorite, and list their favorites.
- **User story:** US-10
- **Acceptance criteria:**
  - [ ] Saving a location adds it to the signed-in user's favorites list, with the time it was saved.
  - [ ] Removing a favorite removes it from the list.
  - [ ] Saving the same location twice does not create a duplicate.
  - [ ] One user's favorites never appear in another user's list.
  - [ ] Requests without sign-in return an unauthorized response.

### T-10.2 — Save and unsave control
- **Description:** Add a control on the results lists and the detail view that saves a location to favorites or removes it.
- **User story:** US-10
- **Acceptance criteria:**
  - [ ] For a signed-in student, selecting the control on an unsaved location saves it, and the control shows a saved state.
  - [ ] Selecting the control on a saved location removes it, and the control shows an unsaved state.
  - [ ] For a visitor who isn't signed in, selecting the control shows a prompt to sign in or register, and nothing is saved.

### T-10.3 — View saved favorites
- **Description:** Add a favorites section that lists the signed-in student's saved locations, matching "View saved favorites" in the Feature Chart. Custom lists are out of scope.
- **User story:** US-10
- **Acceptance criteria:**
  - [ ] The favorites section lists every location the student has saved, in a single list.
  - [ ] Selecting a favorite opens its detail view.
  - [ ] When nothing is saved, the section shows an empty-state message.

---

## US-11 — Share a study location

> As a student working with classmates, I want to share a study location through a link or messaging application so that others can easily find our meeting place.

### T-11.1 — Copy shareable link
- **Description:** Add a share control on the location detail view that copies the location's detail URL (T-07.2).
- **User story:** US-11
- **Acceptance criteria:**
  - [ ] Selecting the copy option puts the location's detail URL on the clipboard and shows a confirmation.
  - [ ] Opening the copied URL in a new browser session, without signing in, shows the same location's detail view.

### T-11.2 — Share through a messaging application
- **Description:** On browsers that support it, open the device's native share sheet (Web Share API) so the student can send the location link through a messaging application.
- **User story:** US-11
- **Acceptance criteria:**
  - [ ] On a supported browser, selecting share opens the native share sheet with the location's name and URL filled in.
  - [ ] On an unsupported browser, the copy-link option (T-11.1) is still available.

---

## US-12 — Keep filters and search results across views

> As a college student, I want my selected filters and search results to remain the same when switching between Search, Browse, and Map so that I can explore locations without repeating my search.

### T-12.1 — Same filters in the search, list, and map data
- **Description:** Make the search endpoint (T-01.1) and the list endpoint used by Browse and Map (T-02.1) accept the same search term and filter parameters and apply them the same way.
- **User story:** US-12
- **Acceptance criteria:**
  - [ ] The same search term and filters sent to the search endpoint and to the list endpoint return the same set of locations.
  - [ ] Each filter (noise level, distance, operating hours, Wi-Fi, on-campus) is accepted by both endpoints.

### T-12.2 — Shared filter and search state in the client
- **Description:** Keep one shared search term, filter selection, and result set in the React client, used by the Search, Browse, and Map views.
- **User story:** US-12
- **Acceptance criteria:**
  - [ ] After a student sets a search term and filters in Search, switching to Browse or Map shows the same filters selected and the same locations.
  - [ ] Changing a filter in any of the three views updates the other two.
  - [ ] Clearing the filters in one view clears them in all three.
  - [ ] Switching views doesn't make the student re-enter the search term.

---

## US-13 — Edit or delete own reviews

> As a student who has submitted a review, I want to edit or delete my own review so that I can correct or remove information I previously shared.

### T-13.1 — Edit and delete review API endpoints
- **Description:** Add Express endpoints that let a signed-in user edit or delete a review they wrote. Edits use the same validation as new reviews (T-09.1).
- **User story:** US-13
- **Acceptance criteria:**
  - [ ] The author can edit their review, and the T-08.1 endpoint returns the updated values.
  - [ ] The author can delete their review, and it no longer appears in the T-08.1 response or the average rating.
  - [ ] A signed-in user who tries to edit or delete someone else's review gets a forbidden response, and the review is unchanged.
  - [ ] Edit or delete requests without sign-in return an unauthorized response.
  - [ ] An edit with an invalid star rating returns a validation error, and the review is unchanged.

### T-13.2 — Edit and delete controls
- **Description:** On the location detail view, show edit and delete controls on the signed-in student's own reviews.
- **User story:** US-13
- **Acceptance criteria:**
  - [ ] Edit and delete controls appear only on reviews written by the signed-in student.
  - [ ] Editing opens the review form filled with the current values. Saving shows the updated review without a manual page refresh.
  - [ ] Deleting asks for confirmation. After confirming, the review disappears and the average rating updates.

---

## Open Questions for the Analyst

1. **Noise level values (US-05, US-06, US-07):** Which noise level categories will be used?
2. **Recommendation rules (US-04):** Beyond the time of day, how should recommendations be chosen and ordered, and how many should be shown?
3. **Operating hours format (US-01, US-04, US-07):** `operating_hours` is a string. What format should it use, so the app can tell whether a location is open at a given time?
4. **Map coordinates (US-01, US-03, US-06):** The Data Schema Document has no latitude or longitude. Should coordinates come from the external mapping service through `external_place_id` or the address, and which service should be used?
5. **Review feedback (US-09):** User Story 9 calls the comments and feedback optional, but the Data Schema Document doesn't mark `seating_feedback`, `wifi_feedback`, or `visit_datetime` as optional. Which are required, and what values are allowed for the feedback fields?
6. **Administrator tools:** Administrators manage location information and closures, but no user story covers this. Does Prototype 2 need administrator screens, or will administrators edit data directly in Supabase? No tasks are planned until this is answered.
7. **Seating and outlets (US-01, US-06, US-07):** These are stored in the `amenities` text field. Should they appear only in details and comparisons, or also as filters?

---

## Out of Scope for Prototype 2

These are not in the Specification 2 Feature Chart or user stories and are not built:

| Item | Reason |
| ---- | ------ |
| Directions to a location | Not in Specification 2 |
| Busy and quiet periods, or real-time crowd or noise monitoring | Specification 2 says the application won't rely on real-time crowd or noise monitoring |
| Uploading photos | Locations have an optional photo, but student photo uploads are not in Specification 2 |
| Organizing favorites into custom lists | Not in Specification 2. Favorites are a single saved list. |
| Suggesting new locations | Not in Specification 2 |
| Reporting incorrect or outdated information | Not in Specification 2 |
| Updating noise levels from student feedback | Specification 2 says this happens "later". Noise is entered manually for now. |
| Administrator screens | Pending Open Question 6 |
