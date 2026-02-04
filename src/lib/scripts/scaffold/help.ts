import loggerScaffold from './loggerScaffold.js';
import { GetAction, ListActions } from './actionRegistry.js';

export function PrintHelp(specific?: string): void {
    if (specific) {
        const act = GetAction(specific);
        if (!act) {
            loggerScaffold.error(`Unknown action: ${specific}`);
        } else {
            loggerScaffold.log(
                `\nAction help: ${act.name}\n====================\nDescription: ${act.description}\nUsage: pnpm scaffold ${act.usage}\n${act.Examples().length ? '\nExamples:\n  ' + act.Examples().join('\n  ') + '\n' : ''}`
            );
            return;
        }
    }
    const actions = ListActions();
    const lines = actions.map((a) => `  ${a.name.padEnd(20)} ${a.description}`);
    loggerScaffold.log(
        `\nScaffolding CLI\n================\n\nAvailable actions:\n${lines.join('\n')}\n\nGeneral usage:\n  pnpm scaffold <action> ...args [--flags]\n\nDetailed help for a specific action:\n  pnpm scaffold help <action>\n`
    );
}
