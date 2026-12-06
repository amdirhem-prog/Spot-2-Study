
#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:3001}"
AUTH="${AUTH:-local-dev-key}"

pass() { echo "✓ $1"; }
fail() { echo "✗ $1"; exit 1; }

json() { echo "$1" | python3 -c 'import sys, json; import sys; print(json.dumps(json.load(sys.stdin), indent=2))' 2>/dev/null || true; }

# Health
code=$(curl -s -o /dev/null -w "%{http_code}" -H "x-api-key: $AUTH" "$BASE_URL/api/health")
[[ "$code" == "200" ]] && pass "GET /api/health" || fail "GET /api/health -> $code"

# Missing or wrong x-api-key is rejected
code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/api/health")
[[ "$code" == "401" ]] && pass "GET /api/health without x-api-key -> 401" || fail "GET /api/health without x-api-key -> $code"
code=$(curl -s -o /dev/null -w "%{http_code}" -H "x-api-key: wrong-$AUTH" "$BASE_URL/api/health")
[[ "$code" == "401" ]] && pass "GET /api/health with wrong x-api-key -> 401" || fail "GET /api/health with wrong x-api-key -> $code"

# Registration, sign-in, sign-out (Supabase Auth + users profile)
user="smoke_$(date +%s)_$RANDOM"
pw="smoke-pass-123"
code=$(curl -s -o /tmp/p2_register.json -w "%{http_code}" -X POST \
  -H "Content-Type: application/json" -H "x-api-key: $AUTH" \
  -d "{\"username\":\"$user\",\"password\":\"$pw\",\"email\":\"$user@example.com\"}" "$BASE_URL/api/auth/register")
[[ "$code" == "201" ]] && pass "POST /api/auth/register" || fail "POST /api/auth/register -> $code"

code=$(curl -s -o /dev/null -w "%{http_code}" -X POST \
  -H "Content-Type: application/json" -H "x-api-key: $AUTH" \
  -d "{\"username\":\"$user\",\"password\":\"$pw\",\"email\":\"other-$user@example.com\"}" "$BASE_URL/api/auth/register")
[[ "$code" == "409" ]] && pass "POST /api/auth/register with taken username -> 409" || fail "POST /api/auth/register with taken username -> $code"

code=$(curl -s -o /dev/null -w "%{http_code}" -X POST \
  -H "Content-Type: application/json" -H "x-api-key: $AUTH" \
  -d "{\"username\":\"no-contact-$user\",\"password\":\"$pw\"}" "$BASE_URL/api/auth/register")
[[ "$code" == "400" ]] && pass "POST /api/auth/register without email or phone -> 400" || fail "POST /api/auth/register without email or phone -> $code"

code=$(curl -s -o /dev/null -w "%{http_code}" -X POST \
  -H "Content-Type: application/json" -H "x-api-key: $AUTH" \
  -d "{\"username\":\"$user\",\"password\":\"wrong-$pw\"}" "$BASE_URL/api/auth/sign-in")
[[ "$code" == "401" ]] && pass "POST /api/auth/sign-in with wrong password -> 401" || fail "POST /api/auth/sign-in with wrong password -> $code"

code=$(curl -s -o /tmp/p2_session.json -w "%{http_code}" -X POST \
  -H "Content-Type: application/json" -H "x-api-key: $AUTH" \
  -d "{\"username\":\"$user\",\"password\":\"$pw\"}" "$BASE_URL/api/auth/sign-in")
[[ "$code" == "200" ]] && pass "POST /api/auth/sign-in" || fail "POST /api/auth/sign-in -> $code"

token=$(python3 -c 'import json; print(json.load(open("/tmp/p2_session.json")).get("access_token", ""))' 2>/dev/null || true)
[[ -n "$token" ]] || fail "Sign-in returned no access_token"

linked=$(python3 -c 'import json; a=json.load(open("/tmp/p2_register.json"))["user"]; b=json.load(open("/tmp/p2_session.json"))["user"]; print("yes" if a["user_id"]==b["user_id"] and a["role"]=="student" else "no")' 2>/dev/null || echo no)
[[ "$linked" == "yes" ]] && pass "Signed-in account is linked to its users profile (student role)" || fail "Signed-in account is not linked to its users profile"

code=$(curl -s -o /dev/null -w "%{http_code}" -H "x-api-key: $AUTH" "$BASE_URL/api/auth/me")
[[ "$code" == "401" ]] && pass "GET /api/auth/me without sign-in -> 401" || fail "GET /api/auth/me without sign-in -> $code"

code=$(curl -s -o /dev/null -w "%{http_code}" -H "x-api-key: $AUTH" -H "Authorization: Bearer $token" "$BASE_URL/api/auth/me")
[[ "$code" == "200" ]] && pass "GET /api/auth/me" || fail "GET /api/auth/me -> $code"

code=$(curl -s -o /dev/null -w "%{http_code}" -X POST -H "x-api-key: $AUTH" -H "Authorization: Bearer $token" "$BASE_URL/api/auth/sign-out")
[[ "$code" == "204" ]] && pass "POST /api/auth/sign-out" || fail "POST /api/auth/sign-out -> $code"

code=$(curl -s -o /dev/null -w "%{http_code}" -H "x-api-key: $AUTH" -H "Authorization: Bearer $token" "$BASE_URL/api/auth/me")
[[ "$code" == "401" ]] && pass "GET /api/auth/me after sign-out -> 401" || fail "GET /api/auth/me after sign-out -> $code"

# Study locations: Browse (US-02) and Search (US-01), open to visitors
check_locations() { # $1 = label, $2 = query string, $3 = python condition on each location `l`
  local code
  code=$(curl -s -o /tmp/p2_locations.json -w "%{http_code}" -H "x-api-key: $AUTH" "$BASE_URL/api/locations$2")
  [[ "$code" == "200" ]] || fail "$1 -> $code"
  python3 - "$3" <<'PY' && pass "$1" || fail "$1 returned a location that doesn't match"
import json, sys
data = json.load(open("/tmp/p2_locations.json"))
assert isinstance(data, list) and all(isinstance(l.get("categories"), list) for l in data)
assert all(eval(sys.argv[1], {"l": l}) for l in data)
PY
}
check_locations "GET /api/locations" "" "True"
check_locations "GET /api/locations?on_campus=true" "?on_campus=true" "'on-campus' in l['categories']"
check_locations "GET /api/locations?on_campus=false" "?on_campus=false" "'on-campus' not in l['categories']"
check_locations "GET /api/locations?wifi=true" "?wifi=true" "l['wifi_available'] is True"
check_locations "GET /api/locations?q=library" "?q=library" "'library' in ' '.join([l['name'], l['address'], l['description'] or '', l['amenities']] + l['categories']).lower()"
check_locations "GET /api/locations?q=library&wifi=true&on_campus=true" "?q=library&wifi=true&on_campus=true" "l['wifi_available'] and 'on-campus' in l['categories']"

count=$(curl -s -H "x-api-key: $AUTH" "$BASE_URL/api/locations?q=zzzz-no-such-place" | python3 -c 'import json,sys; print(len(json.load(sys.stdin)))' 2>/dev/null || echo error)
[[ "$count" == "0" ]] && pass "GET /api/locations with no matches -> empty list" || fail "GET /api/locations with no matches -> $count"

code=$(curl -s -o /dev/null -w "%{http_code}" -H "x-api-key: $AUTH" "$BASE_URL/api/locations?wifi=maybe")
[[ "$code" == "400" ]] && pass "GET /api/locations?wifi=maybe -> 400" || fail "GET /api/locations?wifi=maybe -> $code"
code=$(curl -s -o /dev/null -w "%{http_code}" -H "x-api-key: $AUTH" "$BASE_URL/api/locations?max_distance=1")
[[ "$code" == "400" ]] && pass "GET /api/locations with an unsupported filter -> 400" || fail "GET /api/locations with an unsupported filter -> $code"
code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/api/locations")
[[ "$code" == "401" ]] && pass "GET /api/locations without x-api-key -> 401" || fail "GET /api/locations without x-api-key -> $code"

# Location details (US-07), open to visitors
location_id=$(curl -s -H "x-api-key: $AUTH" "$BASE_URL/api/locations?q=meriam" | python3 -c 'import json,sys; print(json.load(sys.stdin)[0]["location_id"])')
code=$(curl -s -o /tmp/p2_location.json -w "%{http_code}" -H "x-api-key: $AUTH" "$BASE_URL/api/locations/$location_id")
[[ "$code" == "200" ]] || fail "GET /api/locations/:id -> $code"
python3 - "$location_id" <<'PY' && pass "GET /api/locations/:id" || fail "GET /api/locations/:id is missing detail fields"
import json, sys
l = json.load(open("/tmp/p2_location.json"))
fields = ["location_id", "name", "address", "operating_hours", "noise_level", "wifi_available", "amenities",
          "description", "photo_url", "status", "closure_reason", "categories"]
assert all(f in l for f in fields) and l["location_id"] == sys.argv[1] and isinstance(l["categories"], list)
PY
code=$(curl -s -o /dev/null -w "%{http_code}" -H "x-api-key: $AUTH" "$BASE_URL/api/locations/00000000-0000-0000-0000-000000000000")
[[ "$code" == "404" ]] && pass "GET /api/locations/:id for an unknown id -> 404" || fail "GET /api/locations/:id for an unknown id -> $code"
code=$(curl -s -o /dev/null -w "%{http_code}" -H "x-api-key: $AUTH" "$BASE_URL/api/locations/not-a-uuid")
[[ "$code" == "404" ]] && pass "GET /api/locations/:id for a malformed id -> 404" || fail "GET /api/locations/:id for a malformed id -> $code"
code=$(curl -s -o /dev/null -w "%{http_code}" -H "x-api-key: $AUTH" "$BASE_URL/api/locations/%E0%A4%A")
[[ "$code" == "400" ]] && pass "GET /api/locations/:id with malformed URL encoding -> 400" || fail "GET /api/locations/:id with malformed URL encoding -> $code"
code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/api/locations/$location_id")
[[ "$code" == "401" ]] && pass "GET /api/locations/:id without x-api-key -> 401" || fail "GET /api/locations/:id without x-api-key -> $code"

# Ratings and reviews (US-08), open to visitors
code=$(curl -s -o /tmp/p2_reviews.json -w "%{http_code}" -H "x-api-key: $AUTH" "$BASE_URL/api/locations/$location_id/reviews")
[[ "$code" == "200" ]] || fail "GET /api/locations/:id/reviews -> $code"
python3 <<'PY' && pass "GET /api/locations/:id/reviews" || fail "GET /api/locations/:id/reviews has the wrong shape"
import json
r = json.load(open("/tmp/p2_reviews.json"))
reviews = r["reviews"]
assert r["rating_count"] == len(reviews)
assert (r["average_rating"] is None) if not reviews else (1 <= r["average_rating"] <= 5)
fields = {"review_id", "username", "star_rating", "comments", "visit_datetime", "seating_feedback", "wifi_feedback"}
assert all(set(review) == fields for review in reviews)
assert "email" not in json.dumps(r) and "phone_number" not in json.dumps(r)
PY
code=$(curl -s -o /dev/null -w "%{http_code}" -H "x-api-key: $AUTH" "$BASE_URL/api/locations/00000000-0000-0000-0000-000000000000/reviews")
[[ "$code" == "404" ]] && pass "GET /api/locations/:id/reviews for an unknown id -> 404" || fail "GET /api/locations/:id/reviews for an unknown id -> $code"
code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/api/locations/$location_id/reviews")
[[ "$code" == "401" ]] && pass "GET /api/locations/:id/reviews without x-api-key -> 401" || fail "GET /api/locations/:id/reviews without x-api-key -> $code"

# Submit a review (US-09): requires sign-in, linked to the signed-in user
review_count() { curl -s -H "x-api-key: $AUTH" "$BASE_URL/api/locations/$location_id/reviews" | python3 -c 'import json,sys; print(json.load(sys.stdin)["rating_count"])'; }
before=$(review_count)
code=$(curl -s -o /dev/null -w "%{http_code}" -X POST -H "Content-Type: application/json" -H "x-api-key: $AUTH" \
  -d '{"star_rating":4}' "$BASE_URL/api/locations/$location_id/reviews")
[[ "$code" == "401" && "$(review_count)" == "$before" ]] && pass "POST /api/locations/:id/reviews without sign-in -> 401, nothing saved" || fail "POST /api/locations/:id/reviews without sign-in -> $code"
review_token=$(curl -s -X POST -H "Content-Type: application/json" -H "x-api-key: $AUTH" \
  -d "{\"username\":\"$user\",\"password\":\"$pw\"}" "$BASE_URL/api/auth/sign-in" | python3 -c 'import json,sys; print(json.load(sys.stdin)["access_token"])')
post_review() { # $1 = JSON body, $2 = location id
  curl -s -o /tmp/p2_review.json -w "%{http_code}" -X POST -H "Content-Type: application/json" -H "x-api-key: $AUTH" \
    -H "Authorization: Bearer $review_token" -d "$1" "$BASE_URL/api/locations/${2:-$location_id}/reviews"
}
for body in '{}' '{"star_rating":0}' '{"star_rating":6}' '{"star_rating":3.5}' '{"star_rating":"4"}'; do
  code=$(post_review "$body")
  [[ "$code" == "400" ]] || fail "POST /api/locations/:id/reviews with $body -> $code"
done
[[ "$(review_count)" == "$before" ]] && pass "POST /api/locations/:id/reviews with a missing or invalid star rating -> 400, nothing saved" || fail "An invalid review was saved"
code=$(post_review '{"star_rating":4}' 00000000-0000-0000-0000-000000000000)
[[ "$code" == "404" ]] && pass "POST /api/locations/:id/reviews for an unknown id -> 404" || fail "POST /api/locations/:id/reviews for an unknown id -> $code"
code=$(post_review '{"star_rating":4,"seating_feedback":"Plenty of tables","wifi_feedback":"Fast"}')
[[ "$code" == "201" ]] || fail "POST /api/locations/:id/reviews without comments -> $code"
curl -s -H "x-api-key: $AUTH" "$BASE_URL/api/locations/$location_id/reviews" > /tmp/p2_reviews.json
python3 - "$user" "$before" <<'PY' && pass "POST /api/locations/:id/reviews without comments -> 201, linked to the user and returned by GET" || fail "Submitted review is not returned correctly"
import json, sys
created = json.load(open("/tmp/p2_review.json"))
r = json.load(open("/tmp/p2_reviews.json"))
assert created["username"] == sys.argv[1] and created["comments"] is None and created["star_rating"] == 4
assert r["rating_count"] == int(sys.argv[2]) + 1
assert any(x["review_id"] == created["review_id"] and x["username"] == sys.argv[1] for x in r["reviews"])
PY

# Favorites and review changes require sign-in
code=$(curl -s -o /dev/null -w "%{http_code}" -H "x-api-key: $AUTH" "$BASE_URL/api/favorites")
[[ "$code" == "401" ]] && pass "GET /api/favorites without sign-in -> 401" || fail "GET /api/favorites without sign-in -> $code"
code=$(curl -s -o /dev/null -w "%{http_code}" -X POST -H "Content-Type: application/json" -H "x-api-key: $AUTH" -d '{}' "$BASE_URL/api/reviews")
[[ "$code" == "401" ]] && pass "POST /api/reviews without sign-in -> 401" || fail "POST /api/reviews without sign-in -> $code"
