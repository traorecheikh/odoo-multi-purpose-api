# UI Integration Documentation for Translation Endpoint

## API Endpoint

**POST** `/translate`

- Translates missing entries in a module’s .po file for a given language.
- Returns a JSON response with translation status, errors, missing count, and file path.

### Request Body Example
```json
{
  "module": "my_module",
  "lang": "fr"
}
```

### Response Example
```json
{
  "success": true,
  "errors": [],
  "missingCount": 5,
  "poPath": "./src/modules/my_module/i18n/fr.po",
  "updated": true
}
```

## Frontend Integration Steps

### 1. Submit Translation Request
Use `fetch` or `axios` to POST the translation options to `/translate`.

**Example (fetch):**
```js
const response = await fetch('/translate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ module: 'my_module', lang: 'fr' })
});
const result = await response.json();
if (result.success) {
  if (result.updated) {
    alert(`Translation completed. ${result.missingCount} entries filled.`);
  } else {
    alert('No missing translations found.');
  }
} else {
  alert('Translation failed: ' + result.errors.join(', '));
}
```

### 2. Display Status and Errors
Show the user:
- Success/failure status
- Number of missing translations filled
- Any errors encountered
- Optionally, the path to the updated .po file

### 3. Download Updated .po File (Optional)
If you want to allow users to download the updated .po file, you can add an endpoint to serve it via Fastify static (similar to module archives). For now, you can display the poPath and instruct users where to find the file.

## Best Practices
- Validate module name and language code before sending.
- Show progress/loading indicators during translation.
- Display clear error messages if translation fails.
- Use Swagger docs at `/docs` for field details and schema.

---

**Summary:**
Your translation API now returns actionable feedback for UI integration. Use the provided endpoint, payload, and result handling to build a user-friendly translation workflow. If you want to add a download link for the updated .po file, extend the backend to serve it via Fastify static.
