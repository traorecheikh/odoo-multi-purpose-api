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
   * Auto-translates poData to the target language using Argos Translate API.
   * Only fills missing msgstr entries.
   */
  async autoTranslate(poData: any, targetLang: string): Promise<any> {
    const apiUrl = config.argosApiUrl || 'http://127.0.0.1:8000/translate';
    const sourceLang = config.sourceLang || 'en';
    const missing = this.detectMissing(poData);
    for (const item of missing) {
      try {
        let translated = '';
        // Call Argos Translate API
        const resp = await axios.post(apiUrl, {
          source_text: item.msgid,
          source_lang: sourceLang,
          target_lang: targetLang
        });
        translated = resp.data.translated_text || '';
        item.entry.msgstr = [translated];
        logger.info('Auto-translated', { msgid: item.msgid, translated });
      } catch (err) {
        // @ts-ignore
        logger.error('Translation failed', { msgid: item.msgid, error: err?.message || err });
      }
    }
    return poData;
  }

  /**
   * Ensures the .po file header is present and standardized.
   * Adds or updates required header fields.
   */
  private fixHeader(poData: any): void {
    if (!poData.translations[''] || !poData.translations['']['']) {
      poData.translations[''] = { '': { msgid: '', msgstr: [''] } };
    }
    const header = poData.translations[''][''];
    // Default values, can be customized from config
    const now = new Date();
    const defaultHeader: Record<string, string> = {
      'Project-Id-Version': 'Odoo Server', // Use constant, not config
      'Report-Msgid-Bugs-To': '',
      'POT-Creation-Date': now.toISOString().slice(0, 19).replace('T', ' '),
      'PO-Revision-Date': now.toISOString().slice(0, 19).replace('T', ' '),
      'Last-Translator': '',
      'Language-Team': '',
      'MIME-Version': '1.0',
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Transfer-Encoding': '',
      'Plural-Forms': ''
    };
    // Parse header string into key-value pairs
    let headerStr = header.msgstr && header.msgstr[0] ? header.msgstr[0] : '';
    const lines = headerStr.split('\n').filter(Boolean);
    const headerFields: Record<string, string> = {};
    for (const line of lines) {
      const idx = line.indexOf(':');
      if (idx > 0) {
        const key = line.slice(0, idx).trim();
        const value = line.slice(idx + 1).trim();
        headerFields[key] = value;
      }
    }
    // Ensure all required fields are present
    for (const key in defaultHeader) {
      if (!headerFields[key]) {
        headerFields[key] = defaultHeader[key];
      }
    }
    // Rebuild header string
    header.msgstr = [Object.entries(headerFields).map(([k, v]) => `${k}: ${v}`).join('\n') + '\n'];
  }

  /**
   * Saves the updated .po file to the module path, fixing header for conformity.
   */
  savePo(modulePath: string, poData: any): void {
    try {
      this.fixHeader(poData); // Ensure header is standardized
      const output = gettextParser.po.compile(poData);
      fs.writeFileSync(modulePath, output);
      logger.info('Saved .po file', { modulePath });
    } catch (err) {
      logger.error('Failed to save .po file', { modulePath, error: (err as Error) });
      throw new Error('Could not save .po file: ' + (err as Error).message);
    }
  }
}
