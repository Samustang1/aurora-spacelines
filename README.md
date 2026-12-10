# AURORA Spacelines

Website of AURORA Spacelines, a fictional European space airline. School project for Project Competition 2026 (topic 1: design a commercial spaceline).

- `index.html` – the whole website: flights, training, launch day, interactive 3D model of AURORA One, booking with a boarding pass, FAQ, legal pages and an admin view (`/#admin`)
- `assets/` – logo and the 3D model (`aurora_one.glb`)
- `google-apps-script/Code.gs` – booking service: saves bookings to a Google Sheet, e-mails every new booking and serves the admin view

Hosted on Vercel. Every push to `main` deploys automatically.

## Turning on real bookings

1. Create a Google Sheet, open **Extensions → Apps Script**, paste `google-apps-script/Code.gs`.
2. Set `NOTIFY_EMAIL` and `ADMIN_KEY` there (keep the key secret, do not commit it) and save.
3. **Deploy → New deployment → Web app**, execute as *Me*, access *Anyone*. Copy the `/exec` URL.
4. In `index.html` set `const ENDPOINT='…/exec';` and push.
