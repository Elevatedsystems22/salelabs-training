# Virtual Presentation Academy (SaleLabs training)

Static course + presentation tool, with two Netlify functions:

- `/api/claude` – AI family brain and grading (env: `ANTHROPIC_API_KEY`, optional `MODEL_FAST`, `MODEL_SMART`)
- `/api/anam/session`, `/api/anam/catalog` – video avatars (env: `ANAM_API_KEY`)

- `/api/ghl/invite` – GoHighLevel creates a new hire's SaleLabs login (6-Day Quick Start, counts a seat, no SaleLabs text/email). The invite token is `hm` + the GHL contact id, so the GHL welcome email links to `/?invite=hm{{contact.id}}` (env: `GHL_INVITE_KEY`, 24+ characters; GHL sends it in the `x-salelabs-key` header)

Optional env: `ALLOWED_ORIGINS` (comma-separated extra origins allowed to call the functions).

Casting page: open the site with `#cast` at the end of the address.
