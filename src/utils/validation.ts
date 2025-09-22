/**
 * Utility functions for input validation and edge case protection.
 */
export class Validation {
  /**
   * Validates a module name.
   */
  static isValidModuleName(name: string): boolean {
    // TODO: Implement module name validation
    return /^[a-zA-Z0-9_]+$/.test(name);
  }

  /**
   * Validates language code.
   */
  static isValidLangCode(code: string): boolean {
    // TODO: Implement language code validation
    return /^[a-z]{2}$/.test(code);
  }
}

