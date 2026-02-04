# Discord Bot Template

A generic and extensible template for creating Discord bots with TypeScript.

## 🚀 Quick Start

```bash
# Install dependencies
pnpm install

# Copy and configure environment
cp .env.example .env
# Edit .env with your Discord token

# Run in development
pnpm dev

# Build and production
pnpm prod
```

## 🏗️ Philosophy & Architecture

This template is designed with **scalability**, **modularity**, and **separation of concerns** in mind.

### 1. Modular & Auto-loaded
The core principle is **convention over configuration**.
- **Commands**, **Events**, **Components**, and **Services** are automatically discovered and loaded from their respective directories.
- You don't need to manually register every new file in `main.ts`. Just create the file, and the bot knows what to do.

### 2. Separation of Concerns (SoC)
We strictly separate the different responsibilities of the application:
- **Commands (`src/commands`)**: Handle user input and UI (Discord interaction). They should contain *minimal* business logic and delegate to Services.
- **Services (`src/services`)**: Contain the **business logic**. They are long-lived singletons that can hold state, run background tasks (cron), or manage external APIs.
- **Repositories (`src/database/repositories`)**: Handle direct database access. Services use Repositories to fetch data.
- **Events (`src/events`)**: React to Discord events (like a user joining).

### 3. Dependency Injection
The `BotClient` instance is the central dependency container.
- It is passed to every Command, Event, Service, and Component.
- This allows easy access to other services or the database from anywhere in the application.

### 4. Lifecycle Management
Services have a defined lifecycle:
- `OnLoad()`: Called when the service is instantiated.
- `Start()`: Called after all modules are loaded and the client is ready.
- `Clean()`: Called during graceful shutdown.

### 5. Data Flow
How an interaction travels through the system:

```mermaid
sequenceDiagram
    participant D as Discord Gateway
    participant C as BotClient
    participant E as InteractionCreateEvent
    participant H as Handler (Command/Component)
    participant S as Service

    D->>C: Interaction Created
    C->>E: 'interactionCreate'
    E->>H: Match & Execute
    H->>S: Call Business Logic
    S-->>H: Result
    H-->>D: Reply to User
```

### 5.1. Component Interaction Flow
Typical flow where a Command triggers a Component (e.g., a button):

```mermaid
sequenceDiagram
    participant U as User
    participant Cmd as Command
    participant D as Discord GW
    participant E as Event
    participant Comp as Component Handler

    U->>Cmd: /command
    Cmd-->>D: Reply with Button (customId="click_me")
    D-->>U: Show Button
    U->>D: Click Button
    D->>E: interactionCreate
    E->>Comp: Find Component by customId
    Comp-->>U: Update Message / Reply
```

### 6. Error Handling Strategy
We implement a **Fail-Safe** architecture:
- **Global Catch**: The `InteractionCreateEvent` wraps all command and component executions in a `try/catch` block.
- **User Feedback**: If a command crashes, the user receives a generic ephemeral error message, preventing silence/timeout.
- **Logging**: The full error stack is logged for debugging, but the bot process **stays alive**.

---

## 📁 Project Structure

```
src/
├── index.ts              # Entry point
├── core/
│   └── BotClient.ts      # Main Discord Client
├── commands/             # Slash commands (auto-loaded)
│   ├── BaseCommand.ts    # Abstract base class
│   └── examples/
│       └── PingCommand.ts
├── events/               # Discord events (auto-loaded)
│   ├── BaseEvent.ts
│   ├── ClientReadyEvent.ts
│   └── InteractionCreateEvent.ts
├── components/           # Buttons, Selects, Modals (auto-loaded)
│   └── BaseComponent.ts
├── services/             # Long-running services (auto-loaded)
│   └── BaseService.ts
├── database/             # TypeORM + SQLite (optional)
│   ├── dataSource.ts
│   ├── entities/
│   └── repositories/
└── lib/
    ├── loaders/          # Module auto-loading
    └── logger/           # Logging system
```

### Core Concepts

- **Commands**: Slash commands are automatically loaded from `src/commands`. They extend `BaseCommand`.
- **Events**: Event listeners are automatically loaded from `src/events`. They extend `BaseEvent`.
- **Components**: Interactive components (buttons, modals, selects) are handled in `src/components`.
- **Services**: Business logic should be placed in `src/services`. These are singletons initialized at startup.
- **Loaders**: The `src/lib/loaders` directory contains logic for dynamically loading modules.

## 🛠️ Scaffolding CLI

The template includes a powerful scaffolding CLI to quickly generate modules. This is the **recommended** way to add new features.

```bash
# View help
pnpm scaffold help

# Create a command
# Usage: pnpm scaffold command <name> [--dir <folder>] [--description "<desc>"]
pnpm scaffold command hello --dir custom --description "Say hello"

# Create a command with subcommands
# Usage: pnpm scaffold subcommand-command <name> -subcommand <sub1> -subcommand <sub2> ...
pnpm scaffold subcommand-command user -subcommand ban -subcommand kick --dir moderation

# Create an event listener
# Usage: pnpm scaffold event <eventName> [--dir <folder>]
pnpm scaffold event guildMemberAdd --dir custom

# Create a component (button, modal, select)
# Usage: pnpm scaffold component <type> <customId>
pnpm scaffold component button feedback
pnpm scaffold component modal feedback_form
pnpm scaffold component select topic --select-type string

# Create a service
# Usage: pnpm scaffold service <name>
pnpm scaffold service cacheRefresher --description "Cache management"

# Create a repository from an existing entity
# Usage: pnpm scaffold repository <EntityName>
pnpm scaffold repository User

# Create a custom loader
# Generates collection + base class + loader file + client patch
pnpm scaffold loader message

# Create a new scaffold action
# useful for extending the CLI itself
pnpm scaffold scaffold-action migration
```

## 🗄️ Database

The template uses TypeORM with SQLite.
Use the `repository` scaffold action to generate repositories for your entities.

**To disable the database:** Comment out `await InitDataSource();` in `src/index.ts`.

## 🔧 Environment Variables

| Variable | Description | Required |
|----------|-------------|--------|
| `DISCORD_BOT_TOKEN_ACCESS` | Discord Bot Token | ✅ |
| `DISCORD_BOT_GUILD_ID(S)` | Guild ID(s) for fast registration | ⚠️ Recommended |
| `NODE_ENV` | `DEVELOPMENT` or `PRODUCTION` | ❌ |
| `LOG_LEVELS` | Enabled log levels | ❌ |
| `DATABASE_PATH` | Path to SQLite file | ❌ |

## 📜 Scripts

- `pnpm dev` - Development with hot-reload
- `pnpm build` - Compile TypeScript
- `pnpm start` - Run the built code
- `pnpm prod` - Build + Start
- `pnpm lint` - Check code
- `pnpm format` - Format code
- `pnpm scaffold` - Generate modules
