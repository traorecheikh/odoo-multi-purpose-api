import fs from 'fs-extra';
import gettextParser from 'gettext-parser';
import axios from 'axios';
import logger from './../utils/logger';
import config from './../config/config.json';

/**
 * Service for handling .po file operations and translations.
 */
export class PoService {
  /**
   * Loads a .po file from the given module path.
   */
  loadPo(modulePath: string): any {
    try {
      const poFile = fs.readFileSync(modulePath, 'utf8');
      const poData = gettextParser.po.parse(poFile);
      logger.info('Loaded .po file', { modulePath });
      return poData;
    } catch (err) {
      logger.error('Failed to load .po file', { modulePath, error: (err as Error) });
      throw new Error('Could not load .po file: ' + (err as Error).message);
    }
  }

  /**
   * Detects missing translation lines in poData.
   */
  detectMissing(poData: any): any[] {
    if (!poData || !poData.translations) return [];
    const missing: any[] = [];
    for (const context in poData.translations) {
      for (const key in poData.translations[context]) {
        const entry = poData.translations[context][key];
        if (key === '' || !entry.msgid) continue; // skip header
        if (!entry.msgstr || entry.msgstr.every((str: string) => !str.trim())) {
          missing.push({ context, msgid: entry.msgid, entry });
        }
      }
    }
    logger.info('Detected missing translations', { count: missing.length });
    return missing;
  }

  /**
   * Auto-translates poData to the target language using an API.
   * Only fills missing msgstr entries.
   */
  async autoTranslate(poData: any, targetLang: string): Promise<any> {
    const apiKey = config.translationApiKey;
    const apiType = config.translationApi;
    if (!apiKey || !apiType) throw new Error('Translation API config missing');
    const missing = this.detectMissing(poData);
    for (const item of missing) {
      try {
        let translated = '';
        if (apiType === 'deepl') {
          const resp = await axios.post('https://api-free.deepl.com/v2/translate', null, {
            params: {
              auth_key: apiKey,
              text: item.msgid,
              target_lang: targetLang.toUpperCase()
            }
          });
          translated = resp.data.translations[0]?.text || '';
        } else if (apiType === 'google') {
          const resp = await axios.post(`https://translation.googleapis.com/language/translate/v2`, null, {
            params: {
              key: apiKey,
              q: item.msgid,
              target: targetLang
            }
          });
          translated = resp.data.data.translations[0]?.translatedText || '';
        } else {
          throw new Error('Unsupported translation API');
        }
        item.entry.msgstr = [translated];
        logger.info('Auto-translated', { msgid: item.msgid, translated });
      } catch (err) {
        logger.error('Translation failed', { msgid: item.msgid, error: err });
        // Leave msgstr empty if translation fails
      }
    }
    return poData;
  }

  /**
   * Saves the updated .po file to the module path.
   */
  savePo(modulePath: string, poData: any): void {
    try {
      const output = gettextParser.po.compile(poData);
      fs.writeFileSync(modulePath, output);
      logger.info('Saved .po file', { modulePath });
    } catch (err) {
      logger.error('Failed to save .po file', { modulePath, error: (err as Error) });
      throw new Error('Could not save .po file: ' + (err as Error).message);
    }
  }
}
