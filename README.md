# Odoo Automation CLI

Automate repetitive Odoo consultant tasks: translations, migrations, module generation, audits.

## Features
- Translate .po files with auto-translation
- Migrate data between Odoo versions
- Generate boilerplate modules
- Audit modules and database

## Usage Examples
```
odoo-cli translate --module sales --lang fr
odoo-cli migrate --from 13 --to 16 --module sales
odoo-cli generate-module --name my_module --with-sample-data
odoo-cli audit --module my_module
```

## Architecture
See `prd.md` for full details.

