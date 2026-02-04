# Discord Bot Template

Un template générique et extensible pour créer des bots Discord avec TypeScript.

## 🚀 Démarrage Rapide

```bash
# Installer les dépendances
pnpm install

# Copier et configurer l'environnement
cp .env.example .env
# Éditer .env avec votre token Discord

# Lancer en développement
pnpm dev

# Build et production
pnpm prod
```

## 📁 Structure

```
src/
├── index.ts              # Point d'entrée
├── core/
│   └── BotClient.ts      # Client Discord principal
├── commands/             # Slash commands (auto-loaded)
│   ├── BaseCommand.ts    # Classe abstraite
│   └── examples/
│       └── PingCommand.ts
├── events/               # Événements Discord (auto-loaded)
│   ├── BaseEvent.ts
│   ├── ClientReadyEvent.ts
│   └── InteractionCreateEvent.ts
├── components/           # Boutons, Selects, Modals (auto-loaded)
│   └── BaseComponent.ts
├── services/             # Services long-running (auto-loaded)
│   └── BaseService.ts
├── database/             # TypeORM + SQLite (optionnel)
│   ├── dataSource.ts
│   ├── entities/
│   └── repositories/
└── lib/
    ├── loaders/          # Auto-chargement des modules
    └── logger/           # Système de logging
```

## 🛠️ Scaffolding CLI

Le template inclut un CLI de scaffolding pour générer rapidement des modules:

```bash
# Voir l'aide
pnpm scaffold help

# Créer une commande
pnpm scaffold command hello --dir custom --description "Say hello"

# Créer un événement
pnpm scaffold event guildMemberAdd --dir custom

# Créer un composant (button, modal, select)
pnpm scaffold component button feedback
pnpm scaffold component modal feedback_form
pnpm scaffold component select topic --select-type string

# Créer un service
pnpm scaffold service cacheRefresher --description "Cache management"

# Créer une commande avec subcommands
pnpm scaffold subcommand-command user -subcommand ban -subcommand kick --dir moderation

# Créer un loader custom (avec base class + patching BotClient)
pnpm scaffold loader message

# Créer un repository depuis une entité existante
pnpm scaffold repository User

# Créer une nouvelle action scaffold
pnpm scaffold scaffold-action migration
```

## ➕ Ajouter une Commande (Manuel)

Créer `src/commands/HelloCommand.ts`:

```typescript
import { BaseCommand } from './BaseCommand.js';
import type { BotClient } from '../core/BotClient.js';
import { ChatInputCommandInteraction, SlashCommandBuilder } from 'discord.js';

export default class HelloCommand extends BaseCommand {
  constructor(client: BotClient) {
    super(
      client,
      new SlashCommandBuilder()
        .setName('hello')
        .setDescription('Says hello!')
    );
  }

  public async Execute(interaction: ChatInputCommandInteraction): Promise<void> {
    await interaction.reply(`Hello, ${interaction.user.username}!`);
  }
}
```

## ➕ Ajouter un Événement

Créer `src/events/GuildMemberAddEvent.ts`:

```typescript
import { BaseEvent } from './BaseEvent.js';
import { BotClient } from '../core/BotClient.js';
import type { GuildMember } from 'discord.js';

export default class GuildMemberAddEvent extends BaseEvent {
  constructor(client: BotClient) {
    super(client, 'guildMemberAdd');
  }

  public async Execute(member: GuildMember): Promise<void> {
    this.logger.log(`New member joined: ${member.user.tag}`);
  }
}
```

## ➕ Ajouter un Service

Créer `src/services/MySchedulerService.ts`:

```typescript
import { BaseService } from './BaseService.js';
import { BotClient } from '../core/BotClient.js';

export default class MySchedulerService extends BaseService {
  constructor(client: BotClient) {
    super(client, 'MyScheduler');
  }

  public async Start(): Promise<void> {
    await super.Start();
    this.logger.log('Scheduler service started');
    // Démarrer vos timers, cron jobs, etc.
  }
}
```

## 🗄️ Base de Données

Le template inclut TypeORM avec SQLite. Pour utiliser:

1. Créer une entité dans `src/database/entities/`
2. Créer un repository dans `src/database/repositories/`
3. La base est auto-initialisée au démarrage

**Pour désactiver la database:** Commenter `await InitDataSource();` dans `src/index.ts`.

## 📝 Fichiers Ignore

Chaque dossier peut avoir un fichier `.xxxignore` pour exclure des fichiers du chargement:
- `.commandignore` - exclure des commandes
- `.eventignore` - exclure des événements
- `.componentignore` - exclure des composants
- `.serviceignore` - exclure des services

Format: un nom de fichier par ligne, `#` pour les commentaires.

## 🔧 Variables d'Environnement

| Variable | Description | Requis |
|----------|-------------|--------|
| `DISCORD_BOT_TOKEN_ACCESS` | Token du bot Discord | ✅ |
| `DISCORD_BOT_GUILD_ID(S)` | ID(s) de guild pour enregistrement rapide | ⚠️ Recommandé |
| `NODE_ENV` | `DEVELOPMENT` ou `PRODUCTION` | ❌ |
| `LOG_LEVELS` | Niveaux de log activés | ❌ |
| `DATABASE_PATH` | Chemin du fichier SQLite | ❌ |

## 📜 Scripts

- `pnpm dev` - Développement avec hot-reload
- `pnpm build` - Compiler TypeScript
- `pnpm start` - Lancer le build
- `pnpm prod` - Build + Start
- `pnpm lint` - Vérifier le code
- `pnpm format` - Formater le code
- `pnpm scaffold` - Générer des modules (command, event, component, service)
