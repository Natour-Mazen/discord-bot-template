import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { existsSync, mkdirSync } from 'fs';
import { Logger } from '../lib/logger/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Get database path from env or use default
const db_path: string = process.env.DATABASE_PATH || 'data/bot.sqlite3';
const db_full_path: string = join(process.cwd(), db_path);

// Ensure database directory exists
const db_dir: string = dirname(db_full_path);
if (!existsSync(db_dir)) {
    mkdirSync(db_dir, { recursive: true });
}

export const AppDataSource: DataSource = new DataSource({
    type: 'better-sqlite3',
    database: db_full_path,
    synchronize: true,
    logging: false,
    entities: [join(__dirname, 'entities', '*.ts'), join(__dirname, 'entities', '*.js')],
    migrations: [join(__dirname, 'migrations', '*.ts'), join(__dirname, 'migrations', '*.js')],
});

export async function InitDataSource(): Promise<void> {
    try {
        if (!AppDataSource.isInitialized) {
            await AppDataSource.initialize();
            Logger.log('Data Source has been initialized!', 'database');
        }
    } catch (err) {
        Logger.error('Error during Data Source initialization:', err, 'database');
        process.exit(1);
    }
}
