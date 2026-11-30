# velora-core

Static web application with a browser-based workspace.

## Requirements

- Node.js 22
- npm 10

## Setup

```bash
npm ci
cp .env.example .env.local   # optional
```

## Development

```bash
npm run dev          # http://localhost:3000
```

## Build

```bash
npm run build        # static export to ./out, validates data first
DEMO=1 npm run build # preview build with labelled sample data
```

The build fails if any data file does not pass schema validation, and a build without `DEMO=1` fails if sample data is found in the output.

## Tests

```bash
npm test             # unit tests
npm run test:e2e     # end-to-end (Playwright), serves ./out on :4173
```

## Structure

| Path | Contents |
| --- | --- |
| `app/` | Routes |
| `src/components/` | Shared UI |
| `src/lib/` | Schemas, data access, search, formatting |
| `src/admin/` | Workspace UI |
| `src/styles/` | Design tokens and styles |
| `data/` | Source data (JSON), validated at build |
| `scripts/` | Data preparation, migration, checks |
| `design/source/` | Original design files, kept unchanged |
| `tests/` | Unit and end-to-end tests |

## Configuration

See `.env.example`. Deployment runs from `.github/workflows/deploy.yml`.

## Licences

Fonts in `src/styles/fonts/` are distributed under their own licences and are not covered by this repository. Do not modify or convert them.
