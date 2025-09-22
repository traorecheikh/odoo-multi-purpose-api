/**
 * Entry point for Odoo Automation CLI.
 * Parses CLI arguments and dispatches commands.
 */
import { Command } from 'commander';
import { handleTranslate } from './commands/translate';
import { handleMigrate } from './commands/migrate';
import { handleGenerateModule } from './commands/generate-module';
import { handleAudit } from './commands/audit';
import { handleConfig } from './commands/config';

const program = new Command();

program
  .name('odoo-cli')
  .description('Odoo Automation CLI')
  .version('0.1.0');

program
  .command('translate')
  .description('Translate .po files for a module')
  .option('--module <name>', 'Module name')
  .option('--lang <code>', 'Target language')
  .action(handleTranslate);

program
  .command('migrate')
  .description('Migrate data between Odoo versions')
  .option('--from <version>', 'Source version')
  .option('--to <version>', 'Target version')
  .option('--module <name>', 'Module name')
  .action(handleMigrate);

program
  .command('generate-module')
  .description('Generate a boilerplate Odoo module')
  .option('--name <name>', 'Module name')
  .option('--with-sample-data', 'Include sample data')
  .action(handleGenerateModule);

program
  .command('audit')
  .description('Audit a module for errors and inconsistencies')
  .option('--module <name>', 'Module name')
  .action(handleAudit);

program
  .command('config')
  .description('Configure CLI settings')
  .action(handleConfig);

program.parse(process.argv);

