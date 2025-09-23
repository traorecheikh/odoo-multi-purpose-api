# UI Integration Documentation for Odoo Module Generation

## API Endpoint

**POST** `/generate-module`

- Generates a custom Odoo module archive (zip/tar.gz) based on provided options and templates.
- Returns a JSON response with a download link for the archive.

### Request Body Example
```json
{
  "name": "my_module",
  "author": "Jane Doe",
  "version": "1.0.0",
  "depends": ["base"],
  "models": [
    { "name": "my_model", "className": "MyModel", "fields": [/* ... */] }
  ],
  "views": [
    { "name": "my_model_view" }
  ],
  "acls": [
    { "id": "access_my_model", "name": "Access My Model", "model": "my_model", "group": "base.group_user", "read": 1, "write": 1, "create": 1, "unlink": 1 }
  ],
  "menus": [ /* ... */ ],
  "actions": [ /* ... */ ],
  "wizards": [ /* ... */ ],
  "reports": [ /* ... */ ],
  "structure": {
    "folders": ["models", "views", "security", "i18n", "wizards", "reports"],
    "customInit": "# Custom __init__.py logic"
  },
  "templates": {
    "model": "/path/to/model.ejs",
    "view": "/path/to/view.ejs",
    "manifest": "/path/to/manifest.ejs",
    "readme": "/path/to/readme.ejs",
    "usage": "/path/to/usage.ejs"
  },
  "archiveFormat": "zip"
}
```

### Response Example
```json
{
  "success": true,
  "errors": [],
  "downloadUrl": "/files/my_module-1695456000000.zip",
  "generated": {
    "models": ["/tmp/odoo-cli-uploads/my_module-1695456000000/models/my_model.py"],
    "views": ["/tmp/odoo-cli-uploads/my_module-1695456000000/views/my_model_view.xml"],
    "acls": ["/tmp/odoo-cli-uploads/my_module-1695456000000/security/ir.model.access.csv"],
    "translation": ["/tmp/odoo-cli-uploads/my_module-1695456000000/i18n/en.po"],
    "docs": [
      "/tmp/odoo-cli-uploads/my_module-1695456000000/README.md",
      "/tmp/odoo-cli-uploads/my_module-1695456000000/USAGE.md"
    ]
  }
}
```

## Frontend Integration Steps

### 1. Submit Module Generation Request
Use `fetch` or `axios` to POST the module options to `/generate-module`.

**Example (fetch):**
```js
const response = await fetch('/generate-module', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(moduleOptions)
});
const result = await response.json();
if (result.success && result.downloadUrl) {
  // Show download link to user
}
```

### 2. Handle File Uploads (Templates)
If your UI allows users to upload template files, you must:
- Upload files to a temporary location first (e.g., via a separate endpoint).
- Pass the server-side file paths in the `templates` object of the module generation request.

### 3. Download the Archive
Once you receive `downloadUrl` in the response, provide a download button or link:
```jsx
<a href={result.downloadUrl} download>
  Download Module Archive
</a>
```

### 4. Error Handling
Display any errors from the response to the user:
```js
if (!result.success) {
  alert('Module generation failed: ' + result.errors.join(', '));
}
```

## Best Practices
- Validate all user input before sending to the API.
- Show progress/loading indicators during generation.
- Clean up temporary files if needed (handled by backend after 5 minutes).
- Use Swagger docs at `/docs` for field details and schema.

## Swagger Docs
Visit `/docs` on your Fastify server for auto-generated API documentation, including all request/response fields and descriptions.

---

**Summary:**
You now have everything needed to integrate the module generation API into any frontend. Use the provided endpoint, payload, and download logic. For advanced features (file uploads, template management), add supporting endpoints as needed.

