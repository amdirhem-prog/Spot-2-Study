# Deployment (Prototype 3)

Draft. The steps follow the Prototype 3 deployment order. Values in `<angle brackets>` are filled in during deployment. Never commit secret values.

| Part | Service | Source |
| --- | --- | --- |
| Frontend | AWS Amplify Hosting | `client/`, built with `amplify.yml` |
| API | AWS Lambda + API Gateway HTTP API (Serverless Framework v3) | `api/src/lambda.js`, `api/serverless.yml` |
| Database and auth | Supabase | `db/*.sql` |

Region: `us-west-2` (US West, Oregon). Use the same region for every AWS service.

## Prerequisites

- An AWS account whose AWS Organization service control policies (SCPs) allow these services in the chosen region: Amplify, IAM, Secrets Manager, SSM (`ssm:GetParameter`), CloudFormation, S3, Lambda, API Gateway and CloudWatch Logs. An SCP denial cannot be fixed inside the account; the organization's administrator must change it.
- Node 22+ and AWS CLI v2 on the deploying computer.

## 1. Prepare the repository

Already on `main`:
- `amplify.yml` builds `client/` and publishes `client/dist`.
- The client sends every request to `VITE_API_BASE` (empty locally, so the Vite proxy is used).
- `npm run build` does not need `api/.env` or `API_KEY`.
- The API has a Lambda entry point (`api/src/lambda.js`) and restricts browser origins with `CORS_ORIGIN`.

## 2. Deploy the frontend (Amplify)

1. Amplify console → **Create new app** → **GitHub** → repository `amdirhem-prog/Spot-2-Study`, branch `main`.
2. Select **My app is a monorepo** and set the app root to `client`. Amplify detects `amplify.yml`.
3. Save and deploy. Note the domain, for example `https://main.<app-id>.amplifyapp.com`.
4. **Hosting → Rewrites and redirects**: add this rule so refreshing `/browse` or `/locations/<id>` loads the app:

   | Source address | Target address | Type |
   | --- | --- | --- |
   | `</^[^.]+$\|\.(?!(css\|gif\|ico\|jpg\|js\|png\|txt\|svg\|woff\|woff2\|ttf\|map\|json\|webp)$)([^.]+$)/>` | `/index.html` | 200 (Rewrite) |

   (Type the source without the backslashes; they only escape `|` in this table.)

Until step 5, the site loads but location requests fail because no API is connected.

## 3. IAM, AWS CLI and Secrets Manager

1. **IAM:** create a deployment user (for example `spot2study-deployer`) with permissions for CloudFormation, S3 (deployment bucket), Lambda, API Gateway, IAM roles for the Lambda (`iam:CreateRole`, `PutRolePolicy`, `AttachRolePolicy`, `GetRole`, `PassRole`, `TagRole`, `DeleteRole`), CloudWatch Logs, `ssm:GetParameter` and `secretsmanager:GetSecretValue`. Create an access key for it.
2. **CLI:** run `aws configure` (region `us-west-2`), then `aws sts get-caller-identity` to confirm the account.
3. **Secrets Manager:** create a secret named `spot2study/prod/api` (type "Other type of secret") with two key/value pairs:

   | Key | Value |
   | --- | --- |
   | `SUPABASE_URL` | `https://<project-ref>.supabase.co` |
   | `SUPABASE_SERVICE_ROLE_KEY` | the Supabase secret key (`sb_secret_...`) |

   Create it in the console so the key never appears in shell history.

## 4. Deploy the API (Lambda + API Gateway)

From `api/`:

```bash
npm ci
CORS_ORIGIN=https://main.<app-id>.amplifyapp.com npx serverless@3 deploy
```

- `serverless.yml` reads the Supabase values from the `spot2study/prod/api` secret at deploy time and sets them as Lambda environment variables. `CORS_ORIGIN` is required; separate several domains with commas.
- Serverless v3 prints a configuration warning that `nodejs22.x` is not in its allowed list. This is expected: the warning does not stop the deploy, and Lambda supports Node 22.
- The deploy prints the API URL, for example `https://<api-id>.execute-api.us-west-2.amazonaws.com`.
- Check it: `curl https://<api-id>.execute-api.us-west-2.amazonaws.com/api/health` returns `{"ok":true}`.
- The deployed API has no `x-api-key` check (that stays on the local server). Browser origins are limited by `CORS_ORIGIN`, and favorites and reviews require a Supabase sign-in token.

To check the package without deploying: `npx serverless@3 package` (this needs AWS credentials, because it reads the secret).

## 5. Connect Amplify to the API

1. Amplify → **Hosting → Environment variables**: add `VITE_API_BASE` = the API URL from step 4, without a trailing slash.
2. Redeploy the `main` branch. Vite reads `VITE_API_BASE` at build time, so a rebuild is required.

Never put `SUPABASE_SERVICE_ROLE_KEY` or `API_KEY` in a `VITE_` variable: Vite copies those into browser code.

## 6. Supabase production settings

1. **Authentication → URL Configuration:** set **Site URL** to the Amplify domain.
2. Verify row-level security (read-only, in the SQL Editor). Every table should show `true`, and there should be no policies, so the public (anon) key cannot read data:

   ```sql
   select c.relname, c.relrowsecurity
   from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r';

   select * from pg_policies where schemaname = 'public';
   ```

## 7. End-to-end test

On the Amplify site:
- Guest: Search, Browse and location details load.
- Refresh `/browse` and a `/locations/<id>` page: the page reloads instead of returning 404.
- Register a test account, sign in, save and remove a favorite, and submit, edit and delete a review.
- Sign out: favorites prompt for sign-in again.
- Delete the test account afterwards (Supabase **Authentication → Users**).

Do not run `tests/smoke.sh` against the production project: it creates accounts, reviews and favorites.

## 8. CloudWatch and security

- Lambda logs: log group `/aws/lambda/spot2study-api-prod-api`, kept 14 days (`logRetentionInDays`). Tail them with `npx serverless@3 logs -f api --tail` from `api/`.
- Lambda environment variables are visible to IAM users who can view the function. Limit Lambda console access to the deployment user and administrators.
- Rotating the Supabase key: update the secret, then run the step 4 deploy command again.
- Remove the API: `npx serverless@3 remove` from `api/`.
