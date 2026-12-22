# Connect "Talk To Us" to a Google Sheet

1. Create a new Google Sheet (any name). Open **Extensions → Apps Script**.
2. Delete the sample code, paste in everything from `contact-google-script.gs`, click **Save**.
3. Click **Deploy → New deployment → Web app**. Execute as: **Me**. Who has access: **Anyone**. Click **Deploy** and allow access.
4. Copy the **Web app URL** (ends in `/exec`).
5. Open `js/config.js` and paste it between the quotes of `CONTACT_ENDPOINT`. Upload the file.
6. Send a test message on the site. A "Messages" tab appears with a **Replied** tick box for each row.

If you change the script later: **Deploy → Manage deployments → pencil → New version** (not "New deployment"), so the URL stays the same.
