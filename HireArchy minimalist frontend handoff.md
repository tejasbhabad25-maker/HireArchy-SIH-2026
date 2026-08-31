# HireArchy minimalist frontend handoff

This handoff contains a frontend-only visual redesign for the `aryan-branch` of `HireArchy-SIH-2026`.

## Scope

The redesign keeps the existing narrative text, authentication handlers, demo accounts, role-specific navigation labels, page routes, API/store usage, and backend files unchanged. It removes the previous Spline/glass/neon presentation from the shared shell and login screen in favor of a quiet institutional interface with neutral backgrounds, compact borders, restrained shadows, squared controls, and role accents used only for hierarchy.

## Changed files

- `frontend/index.html`: limits the font loading to Inter and preserves the existing page title.
- `frontend/src/index.css`: replaces the global visual tokens and adds the new shell/login styles while retaining existing class names used by the page components.
- `frontend/src/App.tsx`: removes the top-level gradient and applies the new app shell/content wrappers; routes and page logic are preserved.
- `frontend/src/components/layout/Header.tsx`: replaces the glass header with a compact search/action header; callback props remain compatible.
- `frontend/src/components/layout/Sidebar.tsx`: replaces the glass sidebar with a responsive navigation rail; role-specific page IDs and labels remain intact.
- `frontend/src/pages/LoginPage.tsx`: reworks only the presentation; demo login, sign-in, sign-up, role selection, and all existing copy are preserved.

## Verification

Run the following from `frontend/`:

```bash
npm install
npm run build
npm run dev
```

The production build passed with TypeScript and Vite. The only build output is the existing Vite chunk-size warning caused by the current dependency bundle; it is not a compilation error.

## Apply as a patch

From the repository root:

```bash
git apply HireArchy-minimalist-frontend.patch
```
