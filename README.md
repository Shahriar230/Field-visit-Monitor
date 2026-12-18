# Field Visit Monitor
Run (Node 22.13+ or 24, no npm install): `node server.js`, then open http://localhost:3000
Logins: admin/admin123 · rahim, karim, salma /1234. Change these before real use. Delete data.db to reseed.

## Android install (PWA)
GPS and install require HTTPS on a phone: deploy behind HTTPS (VPS + Caddy, or a host with a persistent disk).
Open in Chrome → menu → Install app.

## APK (Capacitor, optional)
npm i @capacitor/core @capacitor/cli @capacitor/android
npx cap init FieldVisit com.example.fieldvisit --web-dir public
Set `"server": {"url": "https://your-domain"}` in the Capacitor config, then `npx cap add android && npx cap open android`.
Add ACCESS_FINE_LOCATION to AndroidManifest.xml.

## Limits
- Location updates only while the app is open (every 2 minutes during a visit).
- Server timestamps prevent backdating; fake-GPS apps cannot be reliably detected by a web app.
- No offline queue: check-ins need a connection.
