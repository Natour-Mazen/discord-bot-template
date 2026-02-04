import { AppDataSource } from '../dataSource.js';
import { User } from '../entities/User.js';

/**
 * Example User repository - customize or replace for your needs
 */
export const UserRepository = AppDataSource.getRepository(User).extend({
    /**
     * Find user by Discord ID
     */
    async FindByDiscordId(discord_id: string): Promise<User | null> {
        return this.findOne({ where: { discord_id } });
    },

    /**
     * Find or create user by Discord ID
     */
    async FindOrCreate(discord_id: string, username?: string): Promise<User> {
        let user = await this.FindByDiscordId(discord_id);
        if (!user) {
            user = this.create({ discord_id, username: username ?? null });
            await this.save(user);
        }
        return user;
    },
});
