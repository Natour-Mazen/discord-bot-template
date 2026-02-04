import { ActionContext, GeneratedFile, RegisterAction, ScaffoldAction } from '../actionRegistry.js';
import { ToPascalCase, Tpl } from '../utils.js';
import path from 'path';
import { fileURLToPath } from 'url';

class ScaffoldActionGenerator extends ScaffoldAction {
    readonly name = 'scaffold-action';
    readonly description = 'Generate a skeleton for a new scaffold CLI action.';
    readonly usage = 'scaffold-action <name>';

    Examples(): string[] {
        return ['pnpm scaffold scaffold-action job', 'pnpm scaffold scaffold-action migration'];
    }

    Validate(ctx: ActionContext): void {
        if (!ctx.positional[0]) {
            throw new Error('Missing action name');
        }
    }

    private ActionTemplate(raw_name: string, class_name: string): string {
        return Tpl(`import { ScaffoldAction, ActionContext, RegisterAction, GeneratedFile } from '../actionRegistry.js';
import { Tpl } from '../utils.js';

class ${class_name} extends ScaffoldAction {
  readonly name = '${raw_name}';
  readonly description = 'TODO: describe this action';
  readonly usage = '${raw_name} <args...>';

  Examples(): string[] {
    return ['pnpm scaffold ${raw_name} ...'];
  }

  Validate(ctx: ActionContext): void {
    // TODO: add validations (throw on invalid input)
  }

  GenerateFiles(ctx: ActionContext): GeneratedFile[] {
    // Return an array of files to scaffold
    return [
      // Example:
      // {
      //   file: 'src/something/Example.ts',
      //   content: Tpl('export {};')
      // }
    ];
  }
}

RegisterAction(new ${class_name}());
`);
    }

    GenerateFiles(ctx: ActionContext): GeneratedFile[] {
        const [raw_name] = ctx.positional;
        const pascal = ToPascalCase(raw_name);
        const class_name = pascal + 'Action';
        const here = path.dirname(fileURLToPath(import.meta.url));
        const target = path.join(here, `${class_name}.ts`);

        return [
            {
                file: target,
                content: this.ActionTemplate(raw_name, class_name),
            },
        ];
    }
}

RegisterAction(new ScaffoldActionGenerator());
