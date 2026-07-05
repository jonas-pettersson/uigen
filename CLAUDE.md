# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

UIGen is an AI-powered React component generator with live preview. It uses Claude AI to generate React components through a chat interface, with real-time preview in an isolated iframe. The system operates on a **virtual file system** - no files are written to disk during generation.

## Key Architecture Concepts

### Virtual File System (VFS)

The core of this project is `src/lib/file-system.ts`, which implements an in-memory file system:

- All component generation happens in memory via the `VirtualFileSystem` class
- Files are stored as a `Map<string, FileNode>` with normalized paths (always starting with `/`)
- The VFS serializes to JSON for database persistence and deserializes on load
- Two AI tools interact with the VFS: `str_replace_editor` (create/view/edit files) and `file_manager` (rename/delete)

### AI Component Generation Flow

1. **Chat API** (`src/app/api/chat/route.ts`): Receives messages + serialized VFS state
2. **Vercel AI SDK**: Streams responses using `streamText()` with tool calling enabled
3. **Tools**: Claude uses `str_replace_editor` and `file_manager` tools to manipulate the VFS
4. **Prompt**: System prompt in `src/lib/prompts/generation.tsx` instructs Claude to:
   - Always create `/App.jsx` as the entry point
   - Use `@/` import alias for local files (e.g., `import Foo from '@/components/Foo'`)
   - Use Tailwind CSS for styling
   - Keep responses brief
5. **Preview Transform** (`src/lib/transform/jsx-transformer.ts`): 
   - Transforms JSX/TSX to JavaScript using Babel
   - Creates blob URLs for each file
   - Generates an import map for ES modules
   - Resolves `@/` aliases to absolute paths
   - Loads React from `esm.sh`
6. **Preview Frame** (`src/components/preview/PreviewFrame.tsx`): Renders the HTML with import map in a sandboxed iframe

### Database & Authentication

- **Prisma** with SQLite (`prisma/schema.prisma`): Custom output to `src/generated/prisma`
- **Models**: `User` (email/password) and `Project` (stores messages + VFS data as JSON strings)
- **Auth**: JWT-based session management in `src/lib/auth.ts`
- Anonymous users can use the app, but work is not persisted

### Mock Provider

When `ANTHROPIC_API_KEY` is not set, the app uses a mock LLM provider (`src/lib/provider.ts`) that returns static component code (Counter, Form, or Card) to allow the app to run without API credentials.

## Common Development Commands

```bash
# Install dependencies, generate Prisma client, run migrations
npm run setup

# Start development server (with Turbopack)
npm run dev

# Run tests (Vitest)
npm test

# Database commands
npx prisma generate              # Generate Prisma client
npx prisma migrate dev           # Create and apply migrations
npm run db:reset                 # Reset database (destructive)

# Build for production
npm run build
npm start
```

## Important Paths & Patterns

### Import Alias Resolution

The project uses `@/` as an alias for the root directory:
- Configured in `tsconfig.json` with `"@/*": ["./src/*"]`
- In the VFS, paths are stored with leading `/` (e.g., `/components/Foo.jsx`)
- The transform layer maps `@/components/Foo` to the blob URL of `/components/Foo.jsx`
- Always use `@/` for imports in generated components

### File Organization

```
src/
├── actions/          # Server actions for projects (create, get, list)
├── app/              # Next.js App Router pages and API routes
│   └── api/chat/     # AI chat endpoint
├── components/
│   ├── auth/         # Authentication UI
│   ├── chat/         # Chat interface components
│   ├── editor/       # Code editor and file tree
│   ├── preview/      # Preview iframe component
│   └── ui/           # Shadcn/ui components
├── lib/
│   ├── contexts/     # React contexts (file system, auth)
│   ├── prompts/      # AI system prompts
│   ├── tools/        # AI tool definitions (str_replace, file_manager)
│   ├── transform/    # JSX/TSX to JS transformation + import map
│   ├── file-system.ts    # Virtual file system implementation
│   ├── auth.ts           # JWT session management
│   ├── provider.ts       # LLM provider (real or mock)
│   └── prisma.ts         # Prisma client instance
└── generated/prisma/ # Generated Prisma client
```

## Testing

Tests use Vitest + React Testing Library:
- Config: `vitest.config.mts` with jsdom environment
- Run: `npm test`
- Test files: `**/__tests__/*.test.ts(x)`

## Working with the VFS

When debugging or extending the VFS:

- Paths must be normalized (use `normalizePath()` helper)
- Parent directories are created automatically for files
- Use `serialize()` for JSON persistence, `deserialize()` or `deserializeFromNodes()` for loading
- The `viewFile()` method returns content with line numbers for tool responses
- `replaceInFile()` replaces all occurrences of a string

## Environment Variables

```bash
ANTHROPIC_API_KEY=sk-ant-...   # Optional - uses mock provider if missing
```

## Preview System Constraints

- Entry point must be `/App.jsx` or `/App.tsx` (or `/index.jsx`, `/src/App.jsx`)
- React is loaded from `esm.sh/react@19`
- Tailwind CSS loaded via CDN (`cdn.tailwindcss.com`)
- Imports use ES module import maps (requires modern browser)
- Preview runs in sandboxed iframe with `allow-scripts allow-same-origin allow-forms`
