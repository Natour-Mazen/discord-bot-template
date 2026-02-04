import { ChatInputCommandInteraction } from 'discord.js';

/**
 * Interface that MUST be implemented by all subcommand handlers
 */
export interface ISubcommandHandler {
    /**
     * Execute the subcommand
     */
    ExecuteSubcommand(interaction: ChatInputCommandInteraction): Promise<void>;
}

/**
 * Interface that MUST be implemented by all commands that have subcommands
 * This forces a consistent structure across all subcommand-based commands
 */
export interface ISubcommandCommand {
    /**
     * Register all subcommands - called automatically during construction
     * This method MUST register all subcommands declared in the SlashCommandBuilder
     */
    InitializeSubcommands(): void;

    /**
     * Get a specific subcommand handler by name
     */
    GetSubcommand(name: string): ISubcommandHandler | undefined;

    /**
     * Get all registered subcommands
     */
    GetSubcommands(): Map<string, ISubcommandHandler>;
}

/**
 * Type guard to check if a command implements the subcommand interface
 */
export function IsSubcommandCommand(command: unknown): command is ISubcommandCommand {
    return (
        command !== null &&
        typeof command === 'object' &&
        typeof (command as ISubcommandCommand).InitializeSubcommands === 'function' &&
        typeof (command as ISubcommandCommand).GetSubcommand === 'function' &&
        typeof (command as ISubcommandCommand).GetSubcommands === 'function'
    );
}

/**
 * Validation helper to ensure subcommand consistency
 */
export interface SubcommandValidationResult {
    is_valid: boolean;
    missing_subcommands: string[];
    extra_subcommands: string[];
    errors: string[];
}

/**
 * Validate that a subcommand command properly implements all required subcommands
 */
export function ValidateSubcommandCommand(command: unknown): SubcommandValidationResult {
    const result: SubcommandValidationResult = {
        is_valid: true,
        missing_subcommands: [],
        extra_subcommands: [],
        errors: [],
    };

    // Check if command has subcommands in its data
    const data = (command as { data?: { options?: Array<{ type: number; name: string }> } })?.data;
    if (!data) {
        result.errors.push('Command has no data property');
        result.is_valid = false;
        return result;
    }

    const declared_subcommands =
        data.options
            ?.filter((opt) => opt.type === 1) // Type 1 = Subcommand
            ?.map((opt) => opt.name) || [];

    if (declared_subcommands.length === 0) {
        // No subcommands, validation passes
        return result;
    }

    // Command has subcommands, must implement the interface
    if (!IsSubcommandCommand(command)) {
        result.errors.push(
            `Command has subcommands but does NOT implement ISubcommandCommand interface.\n\n` +
            `To fix this:\n` +
            `1. Import: import { ISubcommandCommand, ISubcommandHandler } from '../lib/interfaces/ISubcommandCommand.js';\n` +
            `2. Implement: export default class MyCommand extends BaseCommand implements ISubcommandCommand\n` +
            `3. Add required methods and call this.InitializeSubcommands() in constructor\n` +
            `4. Create subcommand handlers that implement ISubcommandHandler`
        );
        result.is_valid = false;
        return result;
    }

    // Get registered subcommands
    const registered_subcommands = Array.from(command.GetSubcommands().keys());

    // Find missing and extra subcommands
    result.missing_subcommands = declared_subcommands.filter(
        (name: string) => !registered_subcommands.includes(name)
    );
    result.extra_subcommands = registered_subcommands.filter(
        (name: string) => !declared_subcommands.includes(name)
    );

    if (result.missing_subcommands.length > 0) {
        result.errors.push(
            `Missing subcommand implementations: ${result.missing_subcommands.join(', ')}\n` +
            `You must register these in InitializeSubcommands()`
        );
        result.is_valid = false;
    }

    if (result.extra_subcommands.length > 0) {
        result.errors.push(
            `Extra subcommand implementations: ${result.extra_subcommands.join(', ')}\n` +
            `These are not declared in the SlashCommandBuilder`
        );
        result.is_valid = false;
    }

    return result;
}
