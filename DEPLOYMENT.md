# CI and Render deployment

The backend and frontend have separate GitHub Actions workflows:

- `.github/workflows/backend.yml` runs backend lint and tests.
- `.github/workflows/frontend.yml` runs frontend lint, tests, and a production build.

Both workflows validate pull requests targeting `main`. A push to `main` deploys the
corresponding service only after its validation job passes.

## Configure Render

Create one Render service for each folder:

| Service | Root directory | Build command | Start/publish |
| --- | --- | --- | --- |
| Backend Web Service | `Backend` | `npm ci` | `npm start` |
| Frontend Static Site | `Frontend` | `npm ci && npm run build` | Publish directory: `dist` |

Set the backend health check path to `/health`. Configure the backend's runtime
environment variables in Render; do not put their values in GitHub or this file.
Make sure `CLIENT_URL` and the backend's allowed CORS origin match the frontend
service's public URL.
Set `USDA_FDC_API_KEY` on the backend to enable nutrition calculations. Keep this
key out of the frontend environment and source control. For local development,
add the key to `Backend/.env` and restart the backend. Request your key through
the USDA FoodData Central API registration page.

`GEMINI_API_KEY` powers the AI features (image to recipe, ingredient photo
detection and pantry recipe suggestions). Two optional backend variables tune it:
`GEMINI_MODEL` overrides the model name (defaults to the one in
`Backend/services/aiService.js`) and `GEMINI_TIMEOUT_MS` sets the request timeout
(default 45000). AI endpoints require a signed-in user and are rate limited to
10 requests per minute per user.

`ADMIN_EMAILS` is a comma-separated list of account emails allowed to manage the
recipe catalog (`POST /dish/addDish`). When it is unset, that endpoint refuses
every request.

For the frontend Static Site, add a rewrite from `/*` to `/index.html` so
client-side routes continue to work when opened directly or refreshed.

## Configure deploy hooks

Create a deploy hook in each Render service's settings, then add the hook URLs as
GitHub repository Actions secrets:

- `RENDER_BACKEND_DEPLOY_HOOK`
- `RENDER_FRONTEND_DEPLOY_HOOK`

Turn off Render's automatic deploy-on-push for both services so a deployment does
not bypass the GitHub checks. The workflow calls Render's hook after validation;
check the Render dashboard for the deployment's final status.
