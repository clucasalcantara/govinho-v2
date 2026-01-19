# SAC Digital - Bahia Government Services Chatbot

## Overview

SAC Digital is an AI-powered virtual assistant for the State of Bahia, Brazil. It helps citizens discover and access government services through natural language conversations. The application uses OpenAI to interpret user queries and search for relevant public services, presenting results in a conversational interface with rich service cards.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state and caching
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Animations**: Framer Motion for smooth chat message transitions
- **Build Tool**: Vite with React plugin

The frontend follows a component-based architecture with:
- Custom hooks for chat functionality (`use-chat.ts`)
- Reusable UI components from shadcn/ui
- Service-specific components (ChatInput, MessageBubble, ServiceCard)

### Backend Architecture
- **Framework**: Express 5 with TypeScript
- **Runtime**: Node.js with tsx for TypeScript execution
- **API Pattern**: RESTful endpoints defined in shared route schemas
- **AI Integration**: OpenAI API via Replit AI Integrations for intent interpretation

Key backend patterns:
- Storage abstraction layer (`IStorage` interface) for database operations
- Shared route definitions with Zod validation schemas
- Centralized logging middleware

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` for shared type definitions
- **Migrations**: Drizzle Kit for schema migrations (`drizzle-kit push`)

Database tables:
- `conversations` - Tracks chat sessions
- `messages` - Stores chat messages with role, content, and optional metadata for service results

### API Structure
Routes are defined in `shared/routes.ts` with Zod schemas for type-safe request/response validation:
- `POST /api/conversations` - Create new conversation
- `GET /api/conversations/:id` - Get conversation with messages
- `POST /api/chat` - Send message and receive AI-generated response with service results

### Code Organization
```
├── client/src/          # React frontend
│   ├── components/      # UI components
│   ├── hooks/           # Custom React hooks
│   ├── pages/           # Route pages
│   └── lib/             # Utilities
├── server/              # Express backend
│   ├── routes.ts        # API endpoints
│   ├── storage.ts       # Database operations
│   └── replit_integrations/  # AI/Audio utilities
├── shared/              # Shared types and schemas
│   ├── schema.ts        # Drizzle database schema
│   └── routes.ts        # API route definitions
```

## External Dependencies

### AI Services
- **OpenAI API**: Used for natural language understanding and intent extraction
  - Configured via `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL` environment variables
  - Model: gpt-5.1 for chat completions

### Database
- **PostgreSQL**: Primary data store
  - Connection via `DATABASE_URL` environment variable
  - Drizzle ORM for type-safe queries
  - connect-pg-simple for session storage (available but not currently used)

### Third-Party Libraries
- **Radix UI**: Headless UI primitives for accessible components
- **date-fns**: Date formatting utilities
- **Zod**: Runtime type validation for API contracts
- **drizzle-zod**: Automatic Zod schema generation from Drizzle tables

### Replit Integrations
The project includes pre-built utilities in `server/replit_integrations/`:
- Audio processing (voice chat with speech-to-text/text-to-speech)
- Image generation
- Batch processing with rate limiting
- Chat storage helpers

These are ready-to-use but not all are currently active in the main application.