---
name: frontend-structure
description: "Trigger: frontend structure, Vite React TypeScript, Tailwind setup, React Router, create frontend. Set up Food Store frontend with Vite, React, TypeScript, Tailwind CSS, and React Router."
license: Apache-2.0
metadata:
  author: food-store-tpi
  version: "1.0"
---

# Frontend Structure

Set up React frontend with Vite, TypeScript, Tailwind CSS, and React Router for Food Store TPI.

## Activation Contract

Use when:
- Starting frontend development
- Adding new pages or routes
- Reviewing frontend organization

## Hard Rules

- Use Vite as build tool (not Create React App)
- TypeScript with strict: true, no any
- Tailwind CSS for styling (no separate CSS files except index.css)
- React Router v6 for routing
- Organize by features (auth, catalog, cart, orders, admin)
- Barrel exports via index.ts in each feature
- Custom hooks wrap TanStack Query (useQuery, useMutation)
- Stores (Zustand) in global stores/ directory
- Global API client in api/ directory (separated by domain)
- Components organized by feature, shared components in components/
- Environment variable: VITE_API_URL in frontend/.env

## Decision Gates

| Need | Action |
|------|--------|
| New page | Create in appropriate feature folder, add route |
| Shared component | Place in components/ |
| Global state | Use Zustand store in stores/ |
| API call | Add to api/{domain}.api.ts |
| Feature-specific logic | Create hook in features/{feature}/hooks/ |

## Directory Structure

```
frontend/
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── api/
│   │   ├── client.ts          # Axios instance
│   │   ├── auth.api.ts
│   │   ├── catalog.api.ts
│   │   ├── orders.api.ts
│   │   └── admin.api.ts
│   ├── components/
│   │   ├── ui/                # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   └── index.ts       # Barrel export
│   │   └── layout/
│   │       ├── Header.tsx
│   │       ├── Footer.tsx
│   │       └── index.ts
│   ├── features/
│   │   ├── auth/
│   │   │   ├── hooks/
│   │   │   │   ├── useAuth.ts
│   │   │   │   ├── useLogin.ts
│   │   │   │   └── useRegister.ts
│   │   │   ├── components/
│   │   │   │   ├── LoginForm.tsx
│   │   │   │   └── RegisterForm.tsx
│   │   │   ├── pages/
│   │   │   │   ├── LoginPage.tsx
│   │   │   │   └── RegisterPage.tsx
│   │   │   └── index.ts       # Barrel export
│   │   ├── catalog/
│   │   │   ├── hooks/
│   │   │   │   ├── useProducts.ts
│   │   │   │   └── useCategories.ts
│   │   │   ├── components/
│   │   │   │   ├── ProductCard.tsx
│   │   │   │   └── ProductList.tsx
│   │   │   ├── pages/
│   │   │   │   └── CatalogPage.tsx
│   │   │   └── index.ts
│   │   ├── cart/
│   │   │   ├── components/
│   │   │   │   ├── CartItem.tsx
│   │   │   │   └── CartSummary.tsx
│   │   │   ├── pages/
│   │   │   │   └── CartPage.tsx
│   │   │   └── index.ts
│   │   ├── orders/
│   │   │   ├── hooks/
│   │   │   │   ├── useOrders.ts
│   │   │   │   └── useCreateOrder.ts
│   │   │   ├── components/
│   │   │   │   ├── OrderCard.tsx
│   │   │   │   └── OrderDetail.tsx
│   │   │   ├── pages/
│   │   │   │   ├── CheckoutPage.tsx
│   │   │   │   └── MyOrdersPage.tsx
│   │   │   └── index.ts
│   │   └── admin/
│   │       ├── hooks/
│   │       │   ├── useAdminProducts.ts
│   │       │   ├── useAdminCategories.ts
│   │       │   └── useAdminOrders.ts
│   │       ├── components/
│   │       │   ├── ProductTable.tsx
│   │       │   ├── CategoryTable.tsx
│   │       │   └── OrderTable.tsx
│   │       ├── pages/
│   │       │   ├── DashboardPage.tsx
│   │       │   ├── ProductsPage.tsx
│   │       │   ├── CategoriesPage.tsx
│   │       │   ├── OrdersPage.tsx
│   │       │   └── UsersPage.tsx
│   │       └── index.ts
│   ├── stores/
│   │   ├── authStore.ts
│   │   └── cartStore.ts
│   ├── hooks/
│   │   └── useProtectedRoute.ts
│   └── types/
│       └── index.ts
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── .env
└── .env.example
```

## Configuration Files

### package.json
```json
{
  "name": "food-store-frontend",
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "axios": "^1.6.0",
    "@tanstack/react-query": "^5.0.0",
    "@tanstack/react-form": "^0.13.0",
    "@tanstack/react-table": "^8.10.0",
    "zustand": "^4.4.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.2.0",
    "typescript": "^5.3.0",
    "vite": "^5.0.0",
    "tailwindcss": "^3.3.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0"
  }
}
```

### tsconfig.json
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### vite.config.ts
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
  },
})
```

### tailwind.config.js
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

### postcss.config.js
```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

### .env.example
```
VITE_API_URL=http://localhost:8000/api/v1
```

### src/index.css
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### src/main.tsx
```typescript
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
```

### src/App.tsx
```typescript
import { Routes, Route } from 'react-router-dom'
import { Header } from '@/components/layout'

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <Routes>
          {/* Routes will be added here */}
        </Routes>
      </main>
    </div>
  )
}

export default App
```

## Execution Steps

1. Initialize Vite project: `pnpm create vite@latest frontend --template react-ts`
2. Install dependencies: `pnpm add react-router-dom axios @tanstack/react-query @tanstack/react-form @tanstack/react-table zustand`
3. Install dev dependencies: `pnpm add -D tailwindcss postcss autoprefixer`
4. Initialize Tailwind: `pnpm exec tailwindcss init -p`
5. Configure tsconfig.json with path aliases and strict mode
6. Configure vite.config.ts with path aliases
7. Configure tailwind.config.js with content paths
8. Add Tailwind directives to index.css
9. Create directory structure (api, components, features, stores, hooks, types)
10. Create barrel export files (index.ts) in each directory
11. Set up QueryClient in main.tsx
12. Set up BrowserRouter in main.tsx
13. Create basic App.tsx with Routes
14. Create .env and .env.example

## Output Contract

Return:
- Vite project with React 18 and TypeScript
- Tailwind CSS configured and working
- React Router v6 set up
- TanStack Query provider configured
- Directory structure created
- Barrel export files in place
- Path aliases configured (@/ -> src/)
- TypeScript strict mode enabled
- .env and .env.example created

## References

- Vite documentation (https://vitejs.dev/)
- React Router v6 documentation
- Tailwind CSS documentation
- TypeScript strict mode configuration
