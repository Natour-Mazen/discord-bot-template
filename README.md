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

## 📁 Architecture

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
