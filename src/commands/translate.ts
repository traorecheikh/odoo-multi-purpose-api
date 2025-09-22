import { PoService } from '../services/poService';
import logger from '../utils/logger';
import { Validation } from '../utils/validation';

/**
 * Handles the 'translate' CLI command.
 * @param options CLI options for translation
 */
export async function handleTranslate(options: any) {
  const { module, lang } = options;
  if (!Validation.isValidModuleName(module) || !Validation.isValidLangCode(lang)) {
    logger.error('Invalid module name or language code.', { module, lang });
    console.error('Error: Invalid module name or language code.');
    return;
  }
  logger.info('Starting translation', { module, lang });
  const poService = new PoService();
  const poPath = `./src/modules/${module}/i18n/${lang}.po`;
  try {
    // 1. Load .po file
    const poData = poService.loadPo(poPath);
    // 2. Detect missing lines
    const missing = poService.detectMissing(poData);
    if (missing.length === 0) {
      logger.info('No missing translations found.', { module, lang });
      console.log('No missing translations found.');
      return;
    }
    logger.info('Missing translations detected', { count: missing.length });
    console.log(`Found ${missing.length} missing translations. Filling locally...`);
    // 3. Auto-translate
    const updatedPo = await poService.autoTranslate(poData, lang);
    // 4. Save updated .po
    poService.savePo(poPath, updatedPo);
    logger.info('Translation completed and file saved.', { module, lang });
    console.log('Translation completed and file saved.');
  } catch (err) {
    logger.error('Translation workflow failed', { error: (err as Error).message });
    console.error('Translation workflow failed:', (err as Error).message);
  }
}
