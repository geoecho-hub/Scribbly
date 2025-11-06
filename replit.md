# Scribbly - Note-Taking Application

## Overview

Scribbly is a full-stack note-taking application with AI-powered features. Users create "scribbles" (quick thoughts/notes) that AI analyzes to suggest actionable tasks. Tasks are independent entities that can be organized, scheduled, and tracked. Features include dark mode, AI summaries, task suggestions, and a calendar view.

## Recent Changes (Nov 6, 2025)

### Latest Updates
- **Replit Auth Integration**: Migrated from custom bcrypt-based authentication to Replit's OpenID Connect service. Users now log in with their Replit accounts (supports Google, GitHub, X, Apple, email/password). Implemented passport.js with OpenID Connect strategy, PostgreSQL session storage, and automatic token refresh. Removed old login/signup/onboarding pages in favor of a landing page that redirects to Replit Auth.
- **Navigation Restructure**: Removed Scribbles and Tasks from navigation bar. Now showing: Home, Calendar, Profile (avatar), and AI Chat. Tasks and Scribbles are accessed from the Home page.
- **Profile Page**: New dedicated profile page integrating all settings (dark mode, notifications, auto-summaries, voice input) with user avatar display.
- **AI Chat**: Full ChatGPT-style conversational AI interface using Replit's OpenAI AI Integrations (gpt-5 model). Features real-time streaming-like responses, message history, and chat management.
- **Home Page Updates**: Changed heading to "Let's get it done" with subtitle "All your tasks and scribbles await". Maintained collapsible sections for tasks and scribbles.
- **Framer Motion Animations**: Added consistent entrance animations across Home, Tasks, Scribbles, Profile, and AI Chat pages with staggered effects.

### Earlier Updates
- **Data Model Restructure**: Tasks are now independent from scribbles. Scribbles are quick thoughts that AI analyzes to suggest tasks.
- **Dark Mode**: Implemented fully functional dark mode with theme provider and localStorage persistence.
- **Settings**: All settings toggles now functional (dark mode, notifications, AI preferences).
- **UI Polish**: Hidden scrollbars globally for app-like experience, responsive calendar, modern theming.
- **AI Task Suggestions**: New feature where AI suggests actionable tasks based on scribble content.

## User Preferences

Preferred communication style: Simple, everyday language.
Key requests: App-like experience (no scrollbars), fully functional settings, independent tasks, AI-driven workflow.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type safety and modern component patterns
- Vite as the build tool and development server for fast hot module replacement
- Wouter for lightweight client-side routing instead of React Router
- Path aliases configured for clean imports (@/, @shared/, @assets/)

**UI Component System**
- Shadcn/ui component library with Radix UI primitives for accessible, unstyled components
- "New York" style variant selected for component aesthetics
- Tailwind CSS for utility-first styling with custom color variables
- CSS variables for theming support (light mode currently implemented)
- Custom fonts: Inter, Poppins, DM Sans, Fira Code, and Geist Mono

**State Management**
- TanStack Query (React Query) for server state management and caching
- Custom query client configuration with disabled auto-refetching to reduce unnecessary network requests
- Local React state for UI interactions

**Component Organization**
- Page components: Home, Scribbles, Tasks, Calendar, Profile, AIChat, Landing
- Reusable components: ScribbleCard, ScribbleDialog, TaskDialog, ThemeProvider
- Full shadcn/ui component library integration (40+ components)
- Dark mode support via ThemeProvider with localStorage persistence
- Framer Motion animations for page transitions and element entrance effects

**Authentication (Client-Side)**
- useAuth hook powered by React Query for session management
- Landing page for logged-out users with Replit login button
- Protected routes automatically redirect to Landing when not authenticated
- Query client configured with credentials: 'include' for session cookies

### Backend Architecture

**Server Framework**
- Express.js for REST API endpoints
- TypeScript with ES modules for modern JavaScript features
- Custom middleware for request logging with response capture

**API Design**
- RESTful endpoints for scribbles, tasks, and suggested tasks
- CRUD operations: GET, POST, PATCH, DELETE
- AI endpoints: POST /api/scribbles/:id/summary, POST /api/ai/chat
- Auth endpoints: GET /api/login, GET /api/logout, GET /api/auth/user (protected)
- Validation using Zod schemas from shared directory

**Authentication**
- Replit Auth (OpenID Connect) via passport.js
- Session management with PostgreSQL storage (connect-pg-simple)
- Automatic token refresh and session persistence
- Protected routes using isAuthenticated middleware
- Auth configuration per hostname for multi-environment support

**Development Environment**
- Vite middleware integration in development mode for seamless HMR
- Static file serving in production
- Replit-specific plugins for development tooling (cartographer, dev banner, runtime error overlay)

### Data Storage

**Database**
- PostgreSQL as the primary database
- Neon serverless PostgreSQL for cloud hosting
- WebSocket connection support for Neon's serverless architecture

**ORM & Schema Management**
- Drizzle ORM for type-safe database queries
- Schema-first approach with TypeScript types generated from database schema
- Migration system using drizzle-kit
- Schema location: shared/schema.ts for frontend/backend sharing

**Data Models**
- **Users**: id, email, firstName, lastName, profileImageUrl, timestamps (Replit Auth integration)
- **Sessions**: sid, sess, expire (PostgreSQL session storage for authentication)
- **Scribbles**: id, title, content, aiSummary, timestamps  
- **Tasks**: id, title, description, completed, favorite, dueDate, timestamps (independent entities)
- **SuggestedTasks**: id, scribbleId (foreign key), taskSuggestion, accepted, timestamps
- **ChatSessions**: id, title, timestamps
- **ChatMessages**: id, sessionId, role, content, taskCreated, timestamp
- Cascade deletion: suggested tasks deleted when parent scribble deleted, chat messages deleted when session deleted

**Storage Layer**
- Interface-based storage pattern (IStorage) for potential provider swapping
- DBStorage implementation using Drizzle queries
- Aggregated queries for scribbles with associated tasks (ScribbleWithTasks)

### External Dependencies

**AI Integration**
- Replit OpenAI AI Integrations for AI-powered features
- GPT-5 model for conversational AI chat
- Configuration via environment variables:
  - `AI_INTEGRATIONS_OPENAI_API_KEY`
  - `AI_INTEGRATIONS_OPENAI_BASE_URL`
- API endpoints: 
  - POST /api/scribbles/:id/summary (AI scribble summaries)
  - POST /api/ai/chat (conversational AI chat)

**Authentication Service**
- Replit Auth (OpenID Connect) for user authentication
- Supports Google, GitHub, X, Apple, and email/password login
- Dependencies: passport, passport-local, openid-client, connect-pg-simple, memoizee
- Session storage persisted in PostgreSQL for scalability

**Database Service**
- Neon Serverless PostgreSQL
- Connection string via `DATABASE_URL` environment variable
- WebSocket support for serverless connection pooling

**UI Component Libraries**
- Radix UI primitives (25+ component packages)
- Lucide React for icons
- date-fns for date formatting and manipulation
- embla-carousel-react for carousel functionality
- cmdk for command palette interface
- vaul for drawer components

**Form Management**
- React Hook Form for form state management
- @hookform/resolvers for validation integration
- Zod for schema validation (shared between client and server)

**Styling Dependencies**
- Tailwind CSS with autoprefixer
- class-variance-authority for component variants
- clsx and tailwind-merge (via cn utility) for conditional classes

**Development Tools**
- tsx for running TypeScript directly in development
- esbuild for production server bundling
- Replit-specific Vite plugins for enhanced development experience
- TypeScript compiler for type checking (tsc)

### Build & Deployment

**Scripts**
- `dev`: Development mode with tsx and hot reloading
- `build`: Production build (Vite for client, esbuild for server)
- `start`: Production server execution
- `check`: TypeScript type checking
- `db:push`: Database schema migration

**Build Output**
- Client: dist/public (Vite bundled assets)
- Server: dist/index.js (esbuild bundled)
- Separate TypeScript compilation cache for incremental builds