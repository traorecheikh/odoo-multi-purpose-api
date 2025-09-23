import { PoService } from '../services/poService';
import logger from '../utils/logger';
import { Validation } from '../utils/validation';
import path from 'path';
import fs from 'fs-extra';

/**
 * Handles the 'translate' CLI/API command.
 * @param options CLI/API options for translation
 * @returns Result object with status, errors, missing count, po file path, and downloadUrl
 */
export async function handleTranslate(options: any) {
  const { module, lang } = options;
  const result: {
    success: boolean;
    errors: string[];
    missingCount?: number;
    poPath?: string;
    updated?: boolean;
    downloadUrl?: string;
  } = { success: false, errors: [] };

  if (!Validation.isValidModuleName(module) || !Validation.isValidLangCode(lang)) {
    const errMsg = 'Invalid module name or language code.';
    logger.error(errMsg, { module, lang });
    result.errors.push(errMsg);
    return result;
  }
  logger.info('Starting translation', { module, lang });
  const poService = new PoService();
  const poPath = `./src/modules/${module}/i18n/${lang}.po`;
  result.poPath = poPath;
  try {
    // 1. Load .po file
    const poData = poService.loadPo(poPath);
    // 2. Detect missing lines
    const missing = poService.detectMissing(poData);
    result.missingCount = missing.length;
    if (missing.length === 0) {
      logger.info('No missing translations found.', { module, lang });
      result.success = true;
      result.updated = false;
      // Copy .po file to temp for download
      const tempDir = path.join('/tmp', 'odoo-cli-uploads');
      const tempName = `${module}-${lang}-${Date.now()}.po`;
      const tempPath = path.join(tempDir, tempName);
      await fs.copy(poPath, tempPath);
      result.downloadUrl = `/files/${encodeURIComponent(tempName)}`;
      return result;
    }
    logger.info('Missing translations detected', { count: missing.length });
    // 3. Auto-translate
    const updatedPo = await poService.autoTranslate(poData, lang);
    // 4. Save updated .po
    poService.savePo(poPath, updatedPo);
    logger.info('Translation completed and file saved.', { module, lang });
    result.success = true;
    result.updated = true;
    // Copy updated .po file to temp for download
    const tempDir = path.join('/tmp', 'odoo-cli-uploads');
    const tempName = `${module}-${lang}-${Date.now()}.po`;
    const tempPath = path.join(tempDir, tempName);
    await fs.copy(poPath, tempPath);
    result.downloadUrl = `/files/${encodeURIComponent(tempName)}`;
    return result;
  } catch (err) {
    logger.error('Translation workflow failed', { error: (err as Error).message });
    result.errors.push('Translation workflow failed: ' + (err as Error).message);
    return result;
  }
}
