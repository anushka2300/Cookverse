# Cookverse frontend

## Local development

```powershell
npm install
npm run dev
```

By default, the frontend talks to `https://cookverse.onrender.com`. To use another
backend URL locally, create `Frontend/.env.local` and set:

```env
VITE_API_URL=http://localhost:3000
```

Nutrition requests go through the backend's USDA FoodData Central integration.
Keep `USDA_FDC_API_KEY` in `Backend/.env`; never add it to frontend environment
variables. Ingredient-specific volume and count estimates are configured in
`Backend/helpers/ingredientConversions.js`. The nutrition panel labels partial
coverage and only calls recipe totals complete when all core nutrient data is
available.

## Recipe discovery

The home page supports ingredient-name matching against recipes already in the
catalogue and image-based dish identification through the backend Gemini route.
Ingredient quantities are optional metadata; discovery currently matches names,
not whether the available quantity is sufficient. Image uploads accept JPEG,
PNG, or WebP up to 5 MB and are analyzed only after the user submits a preview.

Vegetarian and non-vegetarian filters inspect recipe ingredients, including
common meat-based stocks and sauces. Recipes without ingredient details are
hidden when either specific preference is selected. Dietary labels are a
best-effort ingredient check, not an allergy-safety guarantee.

USDA FoodData Central remains the nutrition source. No verified Indian Food
Composition Tables dataset is configured, so the app does not present Indian
composition values as if they were available.

## Checks

```powershell
npm run lint
npm test
npm run build
```

## Source structure

- `src/components/` contains reusable interface pieces and navigation.
- `src/wrapper/` contains route-level pages.
- `src/layouts/` contains shared page shells.
- `src/routes/` defines public and protected routes.
- `src/services/` owns API requests; endpoint paths remain compatible with the
  existing Express backend.
- `src/context/` and `src/hooks/` contain shared authentication state.
- `src/constants/` contains application-wide configuration.
