# SAC Digital - Bahia Government Services Chatbot

## Overview

SAC Digital is an AI-powered virtual assistant for the State of Bahia, Brazil. It helps citizens discover and access government services through natural language conversations. The application uses OpenAI to interpret user queries and search for relevant public services, presenting results in a conversational interface with rich service cards.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### App Architecture (Next.js)
- **Framework**: Next.js (App Router) with React 18 + TypeScript
- **Routing**: File-based routing via `src/app/`
- **State Management**: TanStack React Query for server state and caching
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Animations**: Framer Motion for smooth chat message transitions

The frontend follows a component-based architecture with:
- Custom hooks for chat functionality (`use-chat.ts`)
- Reusable UI components from shadcn/ui
- Service-specific components (ChatInput, MessageBubble, ServiceCard)

### Backend Architecture (Next Route Handlers)
- **Framework**: Next.js Route Handlers in `src/app/api/*`
- **API Pattern**: REST endpoints defined in `shared/routes.ts` with Zod validation
- **AI Integration**: Together AI (OpenAI-compatible)

Key backend patterns:
- Storage abstraction layer (`IStorage` interface) for database operations
- Shared route definitions with Zod validation schemas
- Minimal request handlers focused on the API contract

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
 - **Schema Location**: `src/shared/schema.ts` for shared type definitions
- **Migrations**: Drizzle Kit for schema migrations (`drizzle-kit push`)

Database tables:
- `conversations` - Tracks chat sessions
- `messages` - Stores chat messages with role, content, and optional metadata for service results

### API Structure
Routes are defined in `shared/routes.ts` with Zod schemas for type-safe request/response validation:
- `POST /api/conversations` - Create new conversation
- `GET /api/conversations/:id` - Get conversation with messages
- `POST /api/chat` - Send message and receive AI-generated response with service results


## External Dependencies

### AI Services
- **Together API**: Used for natural language understanding and intent extraction (via OpenAI-compatible SDK)
  - **Required**: `TOGETHER_API_KEY`
  - **Optional**: `TOGETHER_BASE_URL` (defaults to `https://api.together.xyz/v1`)

### Database
- **PostgreSQL**: Primary data store
  - Connection via `DATABASE_URL` environment variable
  - Drizzle ORM for type-safe queries

### Third-Party Libraries
- **Radix UI**: Headless UI primitives for accessible components
- **date-fns**: Date formatting utilities
- **Zod**: Runtime type validation for API contracts
- **drizzle-zod**: Automatic Zod schema generation from Drizzle tables
