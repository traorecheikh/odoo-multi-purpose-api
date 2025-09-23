// import config from '../config/config.json';
// import {googleAI } from '@genkit-ai/googleai';
// import {genkit} from 'genkit';
// import logger from '../utils/logger';
//
// // Configure Genkit instance with Google Gemini model
// const ai = genkit({
//   plugins: [googleAI({ apiKey: config.geminiApiKey })],
//   model: googleAI.model('gemini-2.0-flash', {
//     temperature: 0.3
//   }),
// });
//
// /**
//  * Batch translation using Genkit Gemini.
//  * @param inputs Array of source strings to translate
//  * @param targetLang Target language code (e.g., 'fr')
//  * @returns Array of translated strings
//  */
// export async function genkitTranslateBatch(inputs: string[], targetLang: string): Promise<string[]> {
//   const results: string[] = [];
//   for (const text of inputs) {
//     try {
//       // Prompt for translation, preserving placeholders
//       const prompt = `Translate the following text to ${targetLang} and preserve placeholders (%s, {field}, etc.):\n${text}`;
//       const { text: translated } = await ai.generate(prompt);
//       if (!translated || !translated.trim()) {
//         logger.warn('Empty translation result', { input: text, targetLang });
//         throw new Error('Empty translation result');
//       } else {
//         results.push(translated.trim());
//       }
//     } catch (err) {
//       logger.error('Translation API error', { input: text, targetLang, error: (err as Error).message });
//       throw new Error(`Translation API error: ${(err as Error).message}`);
//     }
//   }
//   return results;
// }
