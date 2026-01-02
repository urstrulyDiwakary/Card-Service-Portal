# SecureCard - Credit Card Services Web Application

## Overview

SecureCard is a fintech web application for credit card management. Users can view their credit cards, track transactions, make payments, review statements, and analyze spending patterns. The application follows a Material Design approach with modern fintech refinements, emphasizing trust, clarity, and efficient data workflows.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack React Query for server state and data fetching
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming (light/dark mode support)
- **Charts**: Recharts for analytics and data visualization
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ESM modules
- **API Design**: RESTful JSON API under `/api/*` routes
- **Build Tool**: esbuild for server bundling, Vite for client bundling

### Data Storage
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` contains all database tables
- **Current Storage**: In-memory storage implementation (`MemStorage` class) with interface ready for PostgreSQL migration
- **Database Config**: Drizzle Kit configured for PostgreSQL with migrations in `./migrations`

### Key Data Models
- **Users**: Account credentials and profile information
- **Cards**: Credit card details including limits, balances, and status
- **Transactions**: Purchase and payment history with categories
- **Payments**: Payment records linked to cards
- **Statements**: Monthly billing statements
- **Notifications**: User alerts and system messages

### Project Structure
```
client/           # React frontend application
  src/
    components/   # Reusable UI components
    pages/        # Route-based page components
    hooks/        # Custom React hooks
    lib/          # Utilities and query client
server/           # Express backend
  index.ts        # Server entry point
  routes.ts       # API route definitions
  storage.ts      # Data access layer
  vite.ts         # Vite dev server integration
shared/           # Shared code between client/server
  schema.ts       # Drizzle database schema and Zod validators
```

### Development vs Production
- **Development**: Vite dev server with HMR, proxied through Express
- **Production**: Static files served from `dist/public`, server bundled to `dist/index.cjs`

## External Dependencies

### Database
- **PostgreSQL**: Primary database (requires `DATABASE_URL` environment variable)
- **connect-pg-simple**: Session storage for Express sessions

### UI Framework
- **Radix UI**: Headless component primitives (dialog, dropdown, tabs, etc.)
- **Tailwind CSS**: Utility-first styling with custom theme configuration
- **Lucide React**: Icon library

### Data & Validation
- **Drizzle ORM**: Type-safe database queries and schema management
- **Zod**: Runtime schema validation for API inputs
- **drizzle-zod**: Auto-generate Zod schemas from Drizzle tables

### Frontend Libraries
- **TanStack React Query**: Data fetching, caching, and synchronization
- **React Hook Form**: Form state management
- **Recharts**: Charting library for analytics
- **date-fns**: Date manipulation utilities

### Build Tools
- **Vite**: Frontend build and dev server
- **esbuild**: Fast server-side bundling
- **tsx**: TypeScript execution for development