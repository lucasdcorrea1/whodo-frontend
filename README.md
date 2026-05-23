# Whodo — Frontend

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![MUI](https://img.shields.io/badge/MUI-5-007FFF?logo=mui&logoColor=white)](https://mui.com/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Production frontend for the **Whodo** SaaS platform — an all-in-one business management suite. Connects to the Whodo microservices backend (auth, companies, customers, payments, tracking, kanban, e-commerce, and more) through a unified React SPA.

> Web client built for the [Whodo Group](https://whodo.com.br/) product.

## Modules

The application is organized as feature modules under `src/pages/`:

| Module                              | Purpose                                                |
| ----------------------------------- | ------------------------------------------------------ |
| `authentication`                    | Sign in, sign up, password recovery                    |
| `companies`                         | Multi-tenant company management                        |
| `users` / `permissions-list`        | User roles, ACL, organizational permissions            |
| `customers`                         | CRM / customer relationship management                 |
| `kanban` / `kanban-status`          | Drag-and-drop kanban boards (`@dnd-kit`, Syncfusion)   |
| `calendar` / `tracking-calendar`    | Schedules and event tracking (`react-big-calendar`)    |
| `Tracking`                          | Activity tracking dashboard                            |
| `time-clock`                        | Time tracking / punch-in records                       |
| `task-list` / `task-detail`         | Task management with rich-text editing                 |
| `ecomm` / `products` / `checkout`   | E-commerce storefront and admin                        |
| `orders` / `PurchaseOrder` / `stock_group` | Order processing and inventory                  |
| `dentists`                          | Dentistry-vertical specific flows                      |
| `websites`                          | Website management module                              |
| `workspaces`                        | Workspace organization                                 |
| `brillify`                          | Brillify integration                                   |
| `planos`                            | Subscription / pricing plans                           |

## Tech stack

| Layer            | Tool                                                                            |
| ---------------- | ------------------------------------------------------------------------------- |
| UI framework     | React 18, React Router v6                                                       |
| Build tool       | Vite 5                                                                          |
| Design system    | Material UI v5 (`@mui/material`, `@mui/lab`, `@mui/x-date-pickers`)             |
| Iconography      | Ant Design Icons                                                                |
| Forms            | Formik + Yup                                                                    |
| Data fetching    | Axios + SWR                                                                     |
| Drag and drop    | `@dnd-kit`, `react-beautiful-dnd`, Syncfusion Kanban                            |
| Charts           | ApexCharts                                                                      |
| Animations       | Framer Motion                                                                   |
| Markdown editing | `@uiw/react-md-editor`, `react-markdown`                                        |
| Styling          | Emotion (`@emotion/react`, `@emotion/styled`)                                   |

## Requirements

- [Node.js](https://nodejs.org/) **18+** (LTS)
- A package manager: `npm`, `pnpm`, or `yarn`
- A running Whodo backend (see related `whodo-api-*` repositories)

## Getting started

```bash
git clone https://github.com/lucasdcorrea1/whodo-frontend.git
cd whodo-frontend
npm install
npm start
```

The dev server runs on `http://localhost:5173` (Vite default) with `--host` enabled for LAN access.

## Environment variables

The frontend talks to backend services through environment variables prefixed with `VITE_`. Create a `.env.local` at the project root (git-ignored):

```env
# .env.local
VITE_API_URL=https://api.example.com
VITE_AUTH_URL=https://auth.example.com
```

## Available scripts

| Script               | What it does                                  |
| -------------------- | --------------------------------------------- |
| `npm start`          | Starts Vite in dev mode with HMR.             |
| `npm run build`      | Bundles for production into `dist/`.          |
| `npm run preview`    | Serves the production build locally.          |
| `npm run lint`       | Lints `src/**/*.{js,jsx,ts,tsx}`.             |
| `npm run lint:fix`   | Lints and auto-fixes when possible.           |
| `npm run prettier`   | Formats sources with Prettier.                |

## Deployment

Three deployment targets are configured out of the box:

- **Vercel** — see `vercel.json` for routing and build settings.
- **Netlify** — see `netlify.toml`.
- **Docker / Nginx** — build the image and serve the bundle behind Nginx:
  ```bash
  docker build -t whodo-frontend .
  docker run -p 8080:80 whodo-frontend
  ```

## Project structure

```
.
├── public/                 # Static assets (heavy media excluded from git)
├── src/
│   ├── api/                # API client modules per backend service
│   ├── assets/             # Imported assets (icons, images)
│   ├── components/         # Reusable UI components
│   │   └── third-party/    # Wrappers for kanban, calendar, editor, etc.
│   ├── context/            # React Context providers
│   ├── contexts/           # Additional context providers
│   ├── data/               # Static seed/mock data
│   ├── hooks/              # Custom React hooks
│   ├── layout/             # App shell, navigation, sidebars
│   ├── menu-items/         # Sidebar menu configuration
│   ├── pages/              # Feature modules
│   ├── routes/             # Route definitions
│   ├── services/           # API service layer
│   ├── themes/             # MUI theme overrides
│   └── utils/              # Helpers and utilities
├── Dockerfile              # Container image (Nginx-served static build)
├── nginx.conf              # Nginx configuration
├── vercel.json             # Vercel deployment configuration
├── netlify.toml            # Netlify deployment configuration
└── vite.config.mjs         # Vite configuration
```

## Notes

- Heavy media assets (`public/animation/`, `public/dentist/`) are intentionally git-ignored. If you need them locally, request the media bundle separately.
- This is the production-grade frontend that evolved from the earlier [whodo-mvp](https://github.com/lucasdcorrea1/whodo-mvp) snapshot.

## Author

**Lucas Damas Correa**
- GitHub: [@lucasdcorrea1](https://github.com/lucasdcorrea1)
- LinkedIn: [lucas-damas](https://www.linkedin.com/in/lucas-damas/)

Original product copyright by [Whodo Group](https://whodo.com.br/). Code released under the [MIT License](LICENSE).
