# Equalsphere Hub

## Overview

Equalsphere Hub is an anonymous support platform designed for people who have experienced inequality, discrimination, harassment, bullying, and related issues. The platform provides a safe, trauma-informed space where users can share experiences anonymously, access support resources, and interact with an AI companion for guidance.

The application follows a thread-based social pattern (similar to forums) combined with mental health platform best practices, prioritizing safety, clarity, and ease of use for vulnerable users.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom trauma-informed design system
- **Build Tool**: Vite with React plugin

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **API Pattern**: RESTful JSON API under `/api/*` routes
- **File Uploads**: Multer for handling file attachments

### Data Layer
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with drizzle-zod for schema validation
- **Schema Location**: `shared/schema.ts` (shared between client and server)

### Key Data Models
- **Sessions**: Anonymous user sessions (no personal data stored)
- **Threads**: Anonymous posts about experiences with categories (bullying, discrimination, harassment, etc.)
- **Replies**: Thread responses from anonymous users
- **Files**: Attachments for threads
- **AI Messages**: Conversation history with AI companion
- **Resources**: Support resources (legal, mental health, crisis, community)

### AI Integration
- **Provider**: OpenAI (GPT model)
- **Purpose**: Compassionate AI companion for emotional support and resource guidance
- **Features**: Crisis recognition, category suggestion, resource recommendations

### Anonymous Identity System
- Users are assigned persistent anonymous IDs stored in localStorage
- Display IDs are generated for each post (e.g., "Anonymous #A7B2")
- No account creation or personal data collection

### Design System
- Custom trauma-informed design approach
- Typography: Inter (UI) + Literata (content)
- Light/dark theme support
- Consistent spacing primitives (4, 6, 8, 12, 16 units)

## External Dependencies

### Database
- **PostgreSQL**: Primary data store (provisioned via Replit, connection via `DATABASE_URL` environment variable)

### AI Services
- **OpenAI API**: Powers the AI companion chat feature (requires `OPENAI_API_KEY` environment variable)

### Third-Party Libraries
- **Radix UI**: Accessible component primitives
- **TanStack Query**: Data fetching and caching
- **date-fns**: Date formatting
- **Zod**: Runtime type validation
- **react-hook-form**: Form handling with validation

### Development Tools
- **Vite**: Development server with HMR
- **Drizzle Kit**: Database migrations (`npm run db:push`)
- **esbuild**: Production bundling for server