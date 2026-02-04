/**
 * RepositoryAction - Scaffold action to generate TypeORM repositories from existing entities
 */
import { ActionContext, GeneratedFile, RegisterAction, ScaffoldAction } from '../actionRegistry.js';
import path from 'path';
import { SRC_DIR } from '../args.js';
import { ToPascalCase, Tpl } from '../utils.js';
import { promises as fs } from 'fs';

interface EntityProperty {
    name: string;
    type: string;
    is_optional: boolean;
    is_primary: boolean;
    is_generated: boolean;
}

class RepositoryAction extends ScaffoldAction {
    readonly name = 'repository';
    readonly description = 'Generate a repository from an existing database entity.';
    readonly usage = 'repository <entityName> [--description "..."]';

    Examples(): string[] {
        return [
            'pnpm scaffold repository User',
            'pnpm scaffold repository Activity --description "Activity repository with domain mapping"',
        ];
    }

    Validate(ctx: ActionContext): void {
        if (!ctx.positional[0]) {
            throw new Error('Missing entity name');
        }
    }

    private async ParseEntityFile(entity_name: string): Promise<EntityProperty[]> {
        const entity_path = path.join(SRC_DIR, 'database', 'entities', `${entity_name}.ts`);

        try {
            const content = await fs.readFile(entity_path, 'utf8');
            const properties: EntityProperty[] = [];

            const property_regex =
                /@(PrimaryColumn|PrimaryGeneratedColumn|Column)\([^)]*\)\s*(\w+)([!?])?:\s*([^;=]+)/g;
            let match;

            while ((match = property_regex.exec(content)) !== null) {
                const [, decorator, name, optional_marker, type_raw] = match;
                const is_primary = decorator.startsWith('Primary');
                const is_generated = decorator === 'PrimaryGeneratedColumn';
                const is_optional = optional_marker === '?';
                const type = type_raw.trim().replace(/\s*\|\s*null$/, '');

                properties.push({
                    name,
                    type,
                    is_optional: is_optional || type.includes('null') || type.includes('undefined'),
                    is_primary,
                    is_generated,
                });
            }

            return properties;
        } catch (error: unknown) {
            if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
                throw new Error(
                    `Entity file not found: ${entity_path}\nMake sure the entity exists in src/database/entities/`
                );
            }
            throw error;
        }
    }

    private GenerateDomainInterface(entity_name: string, properties: EntityProperty[]): string {
        const fields = properties.map((prop) => {
            const optional = prop.is_optional ? '?' : '';
            return `  ${prop.name}${optional}: ${prop.type};`;
        });

        return `export interface ${entity_name}Domain {\n${fields.join('\n')}\n}`;
    }

    private GenerateCreateInputType(entity_name: string, properties: EntityProperty[]): string {
        const auto_generated_ids = properties.filter((p) => p.is_generated);

        if (auto_generated_ids.length === 0) {
            return '';
        }

        const omitted_fields = auto_generated_ids.map((p) => `'${p.name}'`).join(' | ');
        return `\n/**\n * Type for creating a new ${entity_name.toLowerCase()} (omits auto-generated fields)\n */\nexport type ${entity_name}CreateInput = Omit<${entity_name}Domain, ${omitted_fields}>;`;
    }

    private GenerateFromEntityMapping(entity_name: string, properties: EntityProperty[]): string {
        const mappings = properties.map((prop) => {
            const null_coalescing = prop.is_optional ? ' ?? null' : '';
            return `    ${prop.name}: e.${prop.name}${null_coalescing},`;
        });

        return `  private FromEntity = (e: ${entity_name}): ${entity_name}Domain => ({\n${mappings.join('\n')}\n  });`;
    }

    private GenerateToEntityMapping(entity_name: string, properties: EntityProperty[]): string {
        const mappings = properties.map((prop) => {
            const undefined_coalescing = prop.is_optional ? ' ?? undefined' : '';
            return `    e.${prop.name} = d.${prop.name}${undefined_coalescing};`;
        });

        return `  private ToEntity = (d: ${entity_name}Domain): ${entity_name} => {\n    const e = new ${entity_name}();\n${mappings.join('\n')}\n    return e;\n  };`;
    }

    private GenerateBasicMethods(entity_name: string, properties: EntityProperty[]): string {
        const primary_keys = properties.filter((p) => p.is_primary);
        const has_auto_gen_id = primary_keys.some((p) => p.name === 'id');

        let methods = '';

        if (has_auto_gen_id) {
            methods += `
  async GetById(id: string): Promise<${entity_name}Domain | null> {
    const entity = await this.repo.findOne({ where: { id } });
    return entity ? this.FromEntity(entity) : null;
  }`;
        } else if (primary_keys.length > 0) {
            const params = primary_keys.map((p) => `${p.name}: ${p.type}`).join(', ');
            const where_clause = primary_keys.map((p) => `${p.name}`).join(', ');
            methods += `
  async Get(${params}): Promise<${entity_name}Domain | null> {
    const entity = await this.repo.findOne({ where: { ${where_clause} } });
    return entity ? this.FromEntity(entity) : null;
  }`;
        }

        methods += `

  async Upsert(domain: ${entity_name}Domain): Promise<void> {
    await this.repo.save(this.ToEntity(domain));
  }

  async GetAll(): Promise<${entity_name}Domain[]> {
    const entities = await this.repo.find();
    return entities.map(this.FromEntity);
  }`;

        const has_guild_id = properties.some((p) => p.name === 'guildId' || p.name === 'guild_id');
        if (has_guild_id) {
            const guild_prop = properties.find(
                (p) => p.name === 'guildId' || p.name === 'guild_id'
            )?.name;
            methods += `

  async GetByGuild(guild_id: string): Promise<${entity_name}Domain[]> {
    const entities = await this.repo.find({ where: { ${guild_prop}: guild_id } });
    return entities.map(this.FromEntity);
  }`;
        }

        if (has_auto_gen_id) {
            methods += `

  async Delete(id: string): Promise<boolean> {
    const result = await this.repo.delete({ id });
    return (result.affected ?? 0) > 0;
  }`;
        } else if (primary_keys.length > 0) {
            const params = primary_keys.map((p) => `${p.name}: ${p.type}`).join(', ');
            const where_clause = primary_keys.map((p) => `${p.name}`).join(', ');
            methods += `

  async Delete(${params}): Promise<boolean> {
    const result = await this.repo.delete({ ${where_clause} });
    return (result.affected ?? 0) > 0;
  }`;
        }

        methods += `

  async ClearAll(): Promise<void> {
    await this.repo.clear();
  }`;

        return methods;
    }

    private async GenerateTemplate(entity_name: string, description: string): Promise<string> {
        const properties = await this.ParseEntityFile(entity_name);

        if (properties.length === 0) {
            throw new Error(
                `No properties found in entity ${entity_name}. Make sure the entity file is properly formatted.`
            );
        }

        const domain_interface = this.GenerateDomainInterface(entity_name, properties);
        const create_input_type = this.GenerateCreateInputType(entity_name, properties);
        const basic_methods = this.GenerateBasicMethods(entity_name, properties);
        const from_entity_mapping = this.GenerateFromEntityMapping(entity_name, properties);
        const to_entity_mapping = this.GenerateToEntityMapping(entity_name, properties);

        return Tpl(`
      import { AppDataSource } from '../dataSource.js';
      import { Repository } from 'typeorm';
      import { ${entity_name} } from '../entities/${entity_name}.js';

      /**
       * ${description}
       */
      ${domain_interface}${create_input_type}

      /**
       * Repository for ${entity_name}
       */
      export class ${entity_name}Repository {
        private readonly repo: Repository<${entity_name}>;

        constructor() {
          this.repo = AppDataSource.getRepository(${entity_name});
        }
${basic_methods}

        // -------------------------------------------------------
        // 🔁 MAPPINGS
        // -------------------------------------------------------

${from_entity_mapping}

${to_entity_mapping}
      }
    `);
    }

    async GenerateFiles(ctx: ActionContext): Promise<GeneratedFile[]> {
        const [raw_entity_name] = ctx.positional;
        const entity_name = ToPascalCase(raw_entity_name);
        const description = String(ctx.flags.description || `Domain model for ${entity_name}`);

        const content = await this.GenerateTemplate(entity_name, description);

        return [
            {
                file: path.join(SRC_DIR, 'database', 'repositories', `${entity_name}Repository.ts`),
                content,
            },
        ];
    }
}

RegisterAction(new RepositoryAction());
