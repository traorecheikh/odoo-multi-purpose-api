# Template File Workflow for Odoo Module Generation

## How Custom Templates Work

Custom templates (e.g., model.ejs, view.ejs, manifest.ejs, readme.ejs, usage.ejs) must be accessible to the backend at generation time. The backend uses these files to render the module's code and documentation.

### Backend Requirements
- The backend (Fastify API) needs the actual file paths to the template files on the server.
- When you send a module generation request, the `templates` object should contain server-side paths (not frontend/local paths).

### Frontend Workflow
1. **User Uploads Template Files:**
   - The frontend provides a file upload UI for users to select their custom template files.
   - The frontend uploads these files to the backend using a dedicated file upload endpoint (e.g., `/upload-template`).

2. **Backend Stores Templates:**
   - The backend saves uploaded files in a temporary directory (e.g., `/tmp/odoo-cli-uploads/templates`).
   - The backend returns the server-side file paths for each uploaded template.

3. **Frontend Submits Module Generation Request:**
   - The frontend includes the returned server-side file paths in the `templates` object of the `/generate-module` request.
   - Example:
     ```json
     {
       "name": "my_module",
       ...,
       "templates": {
         "model": "/tmp/odoo-cli-uploads/templates/model-1695456000000.ejs",
         "view": "/tmp/odoo-cli-uploads/templates/view-1695456000000.ejs"
       }
     }
     ```

4. **Backend Uses Templates:**
   - The backend uses the provided template file paths to render the module files.
   - If a template path is not provided, the backend uses its default template.

### Example File Upload Endpoint

**POST** `/upload-template`
- Accepts a file upload (multipart/form-data).
- Stores the file in `/tmp/odoo-cli-uploads/templates`.
- Returns the server-side path for use in the `templates` object.

#### Example Response
```json
{
  "success": true,
  "templatePath": "/tmp/odoo-cli-uploads/templates/model-1695456000000.ejs"
}
```

### Best Practices
- Clean up template files after use (handled by backend after 5 minutes).
- Validate template file types and size on upload.
- Document the template upload workflow in your UI integration guide.

---

**Summary:**
- Templates must be on the backend, not just in the frontend.
- Frontend uploads templates, gets server-side paths, and passes those paths in the module generation request.
- The backend uses these paths to render the module files.

