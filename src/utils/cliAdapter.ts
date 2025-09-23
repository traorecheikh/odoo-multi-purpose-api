/**
 * CLI Action Adapter
 * Wraps an async handler that returns a result object, prints the result, and returns void for Commander.js compatibility.
 * Usage: program.action(cliActionAdapter(asyncHandler))
 */
export function cliActionAdapter<T extends (...args: any[]) => Promise<any>>(handler: T) {
  return async function(this: any, ...args: any[]): Promise<void> {
    try {
      const result = await handler.apply(this, args);
      if (result !== undefined) {
        // Pretty print result (JSON or string)
        if (typeof result === 'object') {
          // Print errors first if present
          if (result.errors && result.errors.length) {
            console.error('Errors:', result.errors.join(', '));
          }
          // Print success and summary
          if (result.success !== undefined) {
            console.log('Success:', result.success);
          }
          // Print other fields
          Object.entries(result).forEach(([k, v]) => {
            if (k !== 'success' && k !== 'errors') {
              console.log(`${k}:`, v);
            }
          });
        } else {
          console.log(result);
        }
      }
    } catch (err: any) {
      console.error('Fatal error:', err.message || err);
      process.exit(1);
    }
  };
}

