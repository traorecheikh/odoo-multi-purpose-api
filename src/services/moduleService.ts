import path from 'path';
import fs from 'fs-extra';
import logger from '../utils/logger';
import ejs from 'ejs';

export interface ModuleStructureConfig {
  folders?: string[];
  customInit?: string;
}

export interface ModuleTemplates {
  manifest?: string;
  model?: string;
  view?: string;
  menu?: string;
  action?: string;
  wizard?: string;
  report?: string;
  readme?: string;
  usage?: string;
}

/**
 * Service for generating Odoo module boilerplate with custom templates and structure.
 * @class
 */
export class ModuleService {
  /**
   * Creates a new module structure with manifest and __init__.py files, supporting custom folders and init logic.
   * @param name Module name
   * @param options Module options (author, version, depends, etc.)
   * @param targetDir Directory to create the module in
   * @param structure Custom folder structure and init logic
   * @param templates Custom template file paths
   * @returns Absolute path to the module root
   */
  createModule(name: string, options: any, targetDir: string, structure?: ModuleStructureConfig, templates?: ModuleTemplates): string {
    const baseDir = path.resolve(targetDir, name);
    if (fs.existsSync(baseDir)) {
      throw new Error(`Module directory already exists: ${baseDir}`);
    }
    fs.ensureDirSync(baseDir);
    // Default folders
    const defaultFolders = ['models', 'views', 'security', 'i18n'];
    const folders = structure?.folders || defaultFolders;
    folders.forEach(folder => fs.ensureDirSync(path.join(baseDir, folder)));
    // Manifest
    const manifestPath = path.join(baseDir, '__manifest__.py');
    if (templates?.manifest) {
      const manifestContent = ejs.render(fs.readFileSync(templates.manifest, 'utf8'), { name, options });
      fs.writeFileSync(manifestPath, manifestContent);
    } else {
      const manifest = {
        'name': name,
        'version': options.version || '1.0.0',
        'author': options.author || 'Unknown',
        'depends': options.depends || ['base'],
        'data': [],
        'installable': true,
      };
      fs.writeJsonSync(manifestPath, manifest, { spaces: 2 });
    }
    // __init__.py
    const initPath = path.join(baseDir, '__init__.py');
    if (structure?.customInit) {
      fs.writeFileSync(initPath, structure.customInit);
    } else {
      fs.writeFileSync(initPath, '');
    }
    logger.info('Module structure created', { baseDir });
    return baseDir;
  }

  /**
   * Adds CRUD models to the module using custom or default template.
   * @param baseDir Module root directory
   * @param models Array of model definitions
   * @param templatePath Path to custom model template
   * @returns Array of created file paths
   */
  addModels(baseDir: string, models: any[], templatePath?: string): string[] {
    const modelDir = path.join(baseDir, 'models');
    fs.ensureDirSync(modelDir);
    const created: string[] = [];
    for (const model of models) {
      const fileName = `${model.name}.py`;
      const filePath = path.join(modelDir, fileName);
      let content;
      if (templatePath) {
        content = ejs.render(fs.readFileSync(templatePath, 'utf8'), model);
      } else {
        content = `# Model: ${model.name}\nclass ${model.className}(models.Model):\n    _name = '${model.name}'\n    # TODO: Add fields\n`;
      }
      fs.writeFileSync(filePath, content);
      created.push(filePath);
    }
    logger.info('Models added', { created });
    return created;
  }

  /**
   * Adds XML views to the module using custom or default template.
   * @param baseDir Module root directory
   * @param views Array of view definitions
   * @param templatePath Path to custom view template
   * @returns Array of created file paths
   */
  addViews(baseDir: string, views: any[], templatePath?: string): string[] {
    const viewDir = path.join(baseDir, 'views');
    fs.ensureDirSync(viewDir);
    const created: string[] = [];
    for (const view of views) {
      const fileName = `${view.name}.xml`;
      const filePath = path.join(viewDir, fileName);
      let content;
      if (templatePath) {
        content = ejs.render(fs.readFileSync(templatePath, 'utf8'), view);
      } else {
        content = `<!-- View: ${view.name} -->\n<odoo>\n  <!-- TODO: Add view definition -->\n</odoo>\n`;
      }
      fs.writeFileSync(filePath, content);
      created.push(filePath);
    }
    logger.info('Views added', { created });
    return created;
  }

  /**
   * Adds menus using custom or default template.
   * @param baseDir Module root directory
   * @param menus Array of menu definitions
   * @param templatePath Path to custom menu template
   * @returns Array of created file paths
   */
  addMenus(baseDir: string, menus: any[], templatePath?: string): string[] {
    const menuDir = path.join(baseDir, 'views');
    fs.ensureDirSync(menuDir);
    const created: string[] = [];
    for (const menu of menus) {
      const fileName = `${menu.name}_menu.xml`;
      const filePath = path.join(menuDir, fileName);
      let content;
      if (templatePath) {
        content = ejs.render(fs.readFileSync(templatePath, 'utf8'), menu);
      } else {
        content = `<!-- Menu: ${menu.name} -->\n<odoo>\n  <!-- TODO: Add menu definition -->\n</odoo>\n`;
      }
      fs.writeFileSync(filePath, content);
      created.push(filePath);
    }
    logger.info('Menus added', { created });
    return created;
  }

  /**
   * Adds actions using custom or default template.
   * @param baseDir Module root directory
   * @param actions Array of action definitions
   * @param templatePath Path to custom action template
   * @returns Array of created file paths
   */
  addActions(baseDir: string, actions: any[], templatePath?: string): string[] {
    const actionDir = path.join(baseDir, 'views');
    fs.ensureDirSync(actionDir);
    const created: string[] = [];
    for (const action of actions) {
      const fileName = `${action.name}_action.xml`;
      const filePath = path.join(actionDir, fileName);
      let content;
      if (templatePath) {
        content = ejs.render(fs.readFileSync(templatePath, 'utf8'), action);
      } else {
        content = `<!-- Action: ${action.name} -->\n<odoo>\n  <!-- TODO: Add action definition -->\n</odoo>\n`;
      }
      fs.writeFileSync(filePath, content);
      created.push(filePath);
    }
    logger.info('Actions added', { created });
    return created;
  }

  /**
   * Adds wizards using custom or default template.
   * @param baseDir Module root directory
   * @param wizards Array of wizard definitions
   * @param templatePath Path to custom wizard template
   * @returns Array of created file paths
   */
  addWizards(baseDir: string, wizards: any[], templatePath?: string): string[] {
    const wizardDir = path.join(baseDir, 'wizards');
    fs.ensureDirSync(wizardDir);
    const created: string[] = [];
    for (const wizard of wizards) {
      const fileName = `${wizard.name}_wizard.py`;
      const filePath = path.join(wizardDir, fileName);
      let content;
      if (templatePath) {
        content = ejs.render(fs.readFileSync(templatePath, 'utf8'), wizard);
      } else {
        content = `# Wizard: ${wizard.name}\nclass ${wizard.className}(models.TransientModel):\n    _name = '${wizard.name}.wizard'\n    # TODO: Add wizard fields and logic\n`;
      }
      fs.writeFileSync(filePath, content);
      created.push(filePath);
    }
    logger.info('Wizards added', { created });
    return created;
  }

  /**
   * Adds reports using custom or default template.
   * @param baseDir Module root directory
   * @param reports Array of report definitions
   * @param templatePath Path to custom report template
   * @returns Array of created file paths
   */
  addReports(baseDir: string, reports: any[], templatePath?: string): string[] {
    const reportDir = path.join(baseDir, 'reports');
    fs.ensureDirSync(reportDir);
    const created: string[] = [];
    for (const report of reports) {
      const fileName = `${report.name}_report.xml`;
      const filePath = path.join(reportDir, fileName);
      let content;
      if (templatePath) {
        content = ejs.render(fs.readFileSync(templatePath, 'utf8'), report);
      } else {
        content = `<!-- Report: ${report.name} -->\n<odoo>\n  <!-- TODO: Add report definition -->\n</odoo>\n`;
      }
      fs.writeFileSync(filePath, content);
      created.push(filePath);
    }
    logger.info('Reports added', { created });
    return created;
  }

  /**
   * Adds default ACLs to the module.
   * @param baseDir Module root directory
   * @param acls Array of ACL definitions
   * @returns Array of created file paths
   */
  addAcl(baseDir: string, acls: any[]): string[] {
    const aclDir = path.join(baseDir, 'security');
    fs.ensureDirSync(aclDir);
    const filePath = path.join(aclDir, 'ir.model.access.csv');
    let content = 'id,name,model_id:id,group_id:id,perm_read,perm_write,perm_create,perm_unlink\n';
    for (const acl of acls) {
      content += `${acl.id},${acl.name},${acl.model},${acl.group},${acl.read},${acl.write},${acl.create},${acl.unlink}\n`;
    }
    fs.writeFileSync(filePath, content);
    logger.info('ACLs added', { filePath });
    return [filePath];
  }

  /**
   * Adds a blank translation template (.po).
   * @param baseDir Module root directory
   * @returns Path to created .po file
   */
  addTranslationTemplate(baseDir: string): string {
    const i18nDir = path.join(baseDir, 'i18n');
    fs.ensureDirSync(i18nDir);
    const filePath = path.join(i18nDir, 'en.po');
    const header = `# Translation of Odoo Server.\n#\nmsgid \"\"\nmsgstr \"\"\n\"Project-Id-Version: Odoo Server 15.0+e\\n\"\n\"Report-Msgid-Bugs-To: \\n\"\n\"POT-Creation-Date: ${new Date().toISOString()}\\n\"\n\"PO-Revision-Date: ${new Date().toISOString()}\\n\"\n\"Last-Translator: \\n\"\n\"Language-Team: \\n\"\n\"MIME-Version: 1.0\\n\"\n\"Content-Type: text/plain; charset=utf-8\\n\"\n\"Content-Transfer-Encoding: \\n\"\n\"Plural-Forms: \\n\"\n`;
    fs.writeFileSync(filePath, header);
    logger.info('Translation template added', { filePath });
    return filePath;
  }

  /**
   * Adds README and USAGE files using custom or default templates.
   * @param baseDir Module root directory
   * @param templates Custom template file paths
   * @returns Array of created file paths
   */
  addReadmeAndUsage(baseDir: string, templates?: ModuleTemplates): string[] {
    const readmePath = path.join(baseDir, 'README.md');
    const usagePath = path.join(baseDir, 'USAGE.md');
    let readmeContent, usageContent;
    if (templates?.readme) {
      readmeContent = ejs.render(fs.readFileSync(templates.readme, 'utf8'), {});
    } else {
      readmeContent = `# ${path.basename(baseDir)}\n\nThis is an auto-generated Odoo module.\n`;
    }
    if (templates?.usage) {
      usageContent = ejs.render(fs.readFileSync(templates.usage, 'utf8'), {});
    } else {
      usageContent = `## Usage\n\nInstall this module in your Odoo instance.\n`;
    }
    fs.writeFileSync(readmePath, readmeContent);
    fs.writeFileSync(usagePath, usageContent);
    logger.info('README and USAGE added', { readmePath, usagePath });
    return [readmePath, usagePath];
  }
}
