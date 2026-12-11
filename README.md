# React + Vite

## Meta purchase tracking

Set these variables in Vercel and redeploy so the browser and function use the same dataset.

| Variable | Value |
| --- | --- |
| `VITE_META_DATASET_ID` | Dataset ID shared by the browser Pixel and CAPI |
| `META_ACCESS_TOKEN` | Server-only Conversions API token. Mark it Sensitive in Vercel. |
| `META_TEST_EVENT_CODE` | Optional code from Events Manager. Leave unset in production. |

Open the preview deployment from Meta Events Manager under **Test Events**, then load `/thank-you` or `/digital-product-in-usa/thank-you`. Check that the Browser and Server Purchase events share an event ID and that Meta deduplicates them. Both channels use the corresponding offer in `src/utils/pricing.js`.

Opening a thank-you route counts as a purchase. Refreshing the same history entry reuses the event ID. A new history entry creates a new event ID.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
