#!/usr/bin/env tsx
import { ParseArgs } from './args.js';
import loggerScaffold from './loggerScaffold.js';
import { PrintHelp } from './help.js';
import { GetAction, LoadAllActions } from './actionRegistry.js';

async function Main(): Promise<void> {
    const argv = process.argv.slice(2);
    const { positional, flags } = ParseArgs(argv);
    const action_name = positional[0];

    await LoadAllActions();
    // Help handling
    if (!action_name || action_name === 'help' || flags.h || flags.help) {
        const specific = action_name === 'help' ? positional[1] : undefined;
        PrintHelp(specific as string | undefined);
        return;
    }

    const action = GetAction(action_name);
    if (!action) {
        loggerScaffold.error(`Unknown action: ${action_name}`);
        PrintHelp();
        process.exitCode = 1;
        return;
    }

    const ctx = {
        positional: positional.slice(1),
        flags,
        raw: argv,
    };

    try {
        action.Validate(ctx);
        await action.Run(ctx);
    } catch (err: unknown) {
        loggerScaffold.error(`Error while executing action ${action.name}`, err);
        process.exitCode = 1;
    }
}

Main().catch((err) => {
    loggerScaffold.error('Fatal error:', err);
    process.exit(1);
});
