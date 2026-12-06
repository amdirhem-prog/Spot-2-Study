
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

# List assignments
code=$(curl -s -o /tmp/p2_assignments.json -w "%{http_code}" -H "x-api-key: $AUTH" "$BASE_URL/api/assignments")
[[ "$code" == "200" ]] && pass "GET /api/assignments" || fail "GET /api/assignments -> $code"

# Create assignment
payload='{"title":"Prototype 2","dueDate":"2025-10-01T00:00:00Z"}'
code=$(curl -s -o /tmp/p2_create.json -w "%{http_code}" -X POST \
  -H "Content-Type: application/json" -H "x-api-key: $AUTH" \
  -d "$payload" "$BASE_URL/api/assignments")
[[ "$code" =~ ^20[01]$ ]] && pass "POST /api/assignments" || fail "POST /api/assignments -> $code"

id=$(python3 - <<'PY'
import json,sys
try:
    data=json.load(open("/tmp/p2_create.json"))
    print(data.get("id",""))
except Exception:
    print("")
PY
)

if [[ -z "$id" ]]; then
  fail "Created assignment has no id"
fi

# Get by id
code=$(curl -s -o /dev/null -w "%{http_code}" -H "x-api-key: $AUTH" "$BASE_URL/api/assignments/$id")
[[ "$code" == "200" ]] && pass "GET /api/assignments/$id" || fail "GET /api/assignments/$id -> $code"
