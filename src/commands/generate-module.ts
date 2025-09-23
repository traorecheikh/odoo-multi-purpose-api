import path from 'path';
import fs from 'fs-extra';
import archiver from 'archiver';
import tar from 'tar';
import { ModuleService, ModuleStructureConfig, ModuleTemplates } from '../services/moduleService';
import logger from '../utils/logger';
import { Validation } from '../utils/validation';

const TEMP_DIR = path.join('/tmp', 'odoo-cli-uploads');

/**
 * Handles the 'generate-module' CLI/API command with full customization and archive format support.
 * @param options CLI/API options for module generation
 * @returns Result object with status, generated files, errors, and download link
 */
export async function handleGenerateModule(options: any) {
  const {
    name,
    models = [],
    views = [],
    acls = [],
    menus = [],
    actions = [],
    wizards = [],
    reports = [],
    author,
    version,
    depends,
    structure,
    templates,
    archiveFormat = 'zip', // 'zip' or 'tar.gz'
  } = options;
  const result: {
    success: boolean;
    errors: string[];
    modulePath?: string;
    generated: Record<string, string[]>;
    downloadUrl?: string;
  } = { success: false, errors: [], generated: {} };

  if (!Validation.isValidModuleName(name)) {
    const errMsg = `Invalid module name: ${name}`;
    logger.error(errMsg);
    result.errors.push(errMsg);
    return result;
  }

  // Create a unique directory for this module
  const timestamp = Date.now();
  const uniqueName = `${name}-${timestamp}`;
  const moduleService = new ModuleService();
  let baseDir: string;
  try {
    baseDir = moduleService.createModule(
      uniqueName,
      { author, version, depends },
      TEMP_DIR,
      structure as ModuleStructureConfig,
      templates as ModuleTemplates
    );
    result.modulePath = baseDir;
  } catch (err: any) {
    logger.error('Module creation failed', { error: err.message });
    result.errors.push('Module creation failed: ' + err.message);
    return result;
  }

  // Add models
  try {
    if (models.length > 0) {
      result.generated.models = moduleService.addModels(baseDir, models, templates?.model);
    }
  } catch (err: any) {
    logger.error('Model generation failed', { error: err.message });
    result.errors.push('Model generation failed: ' + err.message);
  }

  // Add views
  try {
    if (views.length > 0) {
      result.generated.views = moduleService.addViews(baseDir, views, templates?.view);
    }
  } catch (err: any) {
    logger.error('View generation failed', { error: err.message });
    result.errors.push('View generation failed: ' + err.message);
  }

  // Add menus
  try {
    if (menus.length > 0) {
      result.generated.menus = moduleService.addMenus(baseDir, menus, templates?.menu);
    }
  } catch (err: any) {
    logger.error('Menu generation failed', { error: err.message });
    result.errors.push('Menu generation failed: ' + err.message);
  }

  // Add actions
  try {
    if (actions.length > 0) {
      result.generated.actions = moduleService.addActions(baseDir, actions, templates?.action);
    }
  } catch (err: any) {
    logger.error('Action generation failed', { error: err.message });
    result.errors.push('Action generation failed: ' + err.message);
  }

  // Add wizards
  try {
    if (wizards.length > 0) {
      result.generated.wizards = moduleService.addWizards(baseDir, wizards, templates?.wizard);
    }
  } catch (err: any) {
    logger.error('Wizard generation failed', { error: err.message });
    result.errors.push('Wizard generation failed: ' + err.message);
  }

  // Add reports
  try {
    if (reports.length > 0) {
      result.generated.reports = moduleService.addReports(baseDir, reports, templates?.report);
    }
  } catch (err: any) {
    logger.error('Report generation failed', { error: err.message });
    result.errors.push('Report generation failed: ' + err.message);
  }

  // Add ACLs
  try {
    if (acls.length > 0) {
      result.generated.acls = moduleService.addAcl(baseDir, acls);
    }
  } catch (err: any) {
    logger.error('ACL generation failed', { error: err.message });
    result.errors.push('ACL generation failed: ' + err.message);
  }

  // Add translation template
  try {
    result.generated.translation = [moduleService.addTranslationTemplate(baseDir)];
  } catch (err: any) {
    logger.error('Translation template generation failed', { error: err.message });
    result.errors.push('Translation template generation failed: ' + err.message);
  }

  // Add README and USAGE
  try {
    result.generated.docs = moduleService.addReadmeAndUsage(baseDir, templates);
  } catch (err: any) {
    logger.error('README/USAGE generation failed', { error: err.message });
    result.errors.push('README/USAGE generation failed: ' + err.message);
  }

  // Archive the module directory
  try {
    let archiveName: string;
    let archivePath: string;
    if (archiveFormat === 'tar.gz') {
      archiveName = `${uniqueName}.tar.gz`;
      archivePath = path.join(TEMP_DIR, archiveName);
      await tar.c({ gzip: true, file: archivePath, cwd: TEMP_DIR }, [uniqueName]);
    } else {
      archiveName = `${uniqueName}.zip`;
      archivePath = path.join(TEMP_DIR, archiveName);
      await new Promise<void>((resolve, reject) => {
        const output = fs.createWriteStream(archivePath);
        const archive = archiver('zip', { zlib: { level: 9 } });
        output.on('close', resolve);
        archive.on('error', reject);
        archive.pipe(output);
        archive.directory(baseDir, uniqueName);
        archive.finalize();
      });
    }
    result.downloadUrl = `/files/${encodeURIComponent(archiveName)}`;
  } catch (err: any) {
    logger.error('Module archiving failed', { error: err.message });
    result.errors.push('Module archiving failed: ' + err.message);
  }

  result.success = result.errors.length === 0;
  return result;
}
