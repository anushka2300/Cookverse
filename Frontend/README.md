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
