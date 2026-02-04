import { BotClient } from './core/BotClient.js';
import { InitDataSource } from './database/dataSource.js';
import { Logger } from './lib/logger/index.js';

process.on('unhandledRejection', (reason: unknown) => {
    Logger.error('Unhandled Promise Rejection', reason, 'process');
});
process.on('uncaughtException', (err: unknown) => {
    Logger.error('Uncaught Exception', err, 'process');
});

try {
    // Initialize database (optional - comment out if not using database)
    await InitDataSource();

    const client = new BotClient();
    Logger.log('Starting BotClient…', 'Bootstrap');
    await client.Start();
    Logger.log('BotClient started.', 'Bootstrap');
} catch (error) {
    Logger.error('Failed to start application:', error, 'Bootstrap');
    process.exit(1);
}
