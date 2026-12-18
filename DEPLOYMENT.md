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

Password reset emails are sent through Brevo's HTTP API. Set `BREVO_API_KEY` and
`EMAIL_FROM` (a sender address verified in Brevo) on the backend. Reset links point
to `CLIENT_URL`. Until these are set, "Forgot password" reports that it is unavailable.

Set `UNSPLASH_ACCESS_KEY` on the backend to show Unsplash photos on AI pantry
recipes. Only the Access Key is needed, never the Secret Key, and it must not go in
the frontend. Without it, those recipes show a placeholder. Unsplash photos are
linked from Unsplash, not copied to Cloudinary, as Unsplash's API terms require.

To add the non-vegetarian starter dishes, run `npm run seed:non-veg -- --apply`
from `Backend` with `MONGODB_URL` pointing at the target database. Without
`--apply` it only lists the dishes.

**Required for the frontend Static Site:** without this rule every page except `/`
returns 404 when opened directly or refreshed. In the Render dashboard, open the
static site, choose **Redirects/Rewrites**, and add:

| Source | Destination | Action |
| --- | --- | --- |
| `/*` | `/index.html` | Rewrite |

Choose Rewrite, not Redirect, so the original URL is kept.

## Configure deploy hooks

Create a deploy hook in each Render service's settings, then add the hook URLs as
GitHub repository Actions secrets:

- `RENDER_BACKEND_DEPLOY_HOOK`
- `RENDER_FRONTEND_DEPLOY_HOOK`

Turn off Render's automatic deploy-on-push for both services so a deployment does
not bypass the GitHub checks. The workflow calls Render's hook after validation;
check the Render dashboard for the deployment's final status.
