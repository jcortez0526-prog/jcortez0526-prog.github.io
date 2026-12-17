# Wavelearn lead capture — setup (one-time, ~4 minutes)

The contact form on the home page sends every lead to a **Google Spreadsheet**
and emails a notification to **j.cortez0526@gmail.com**.

Everything is already built (`index.html`, `lead-form.js`, `apps-script/Code.gs`).
The only missing piece is your Google deployment — Google requires *you* (or the
sheet owner) to create it; nobody else can do it with your account.

## Steps

1. **Create the spreadsheet**
   - Open <https://sheets.new> (sign in with the Google account that should own the leads).
   - Name it **Wavelearn Leads** (top-left corner).

2. **Open the script editor**
   - In the sheet: **Extensions → Apps Script**.
   - Delete any default code in `Code.gs`.

3. **Paste the script**
   - Open `apps-script/Code.gs` from this folder and copy **everything** into the editor.
   - Save (Ctrl+S). You can close the tab afterwards.

4. **Deploy it as a web app**
   - In the Apps Script editor: **Deploy → New deployment**.
   - Click the gear icon → **Web app**.
   - Description: `Lead form v1`
   - **Execute as: Me**
   - **Who has access: Anyone**
   - Click **Deploy** → **Authorize access**.
   - Google shows *"Google hasn't verified this app"* — that's expected for your
     own script: click **your account → Advanced → Go to (project name) → Allow**.
   - Copy the **Web app URL** (it ends with `/exec`).

5. **Connect the site**
   - Paste the URL between the quotes in `lead-config.js`:
     ```js
     window.WAVELEARN_LEAD_ENDPOINT = "https://script.google.com/macros/s/XXXX/exec";
     ```
   - Save, commit, and push this folder — **or send the URL to the developer**
     and it will be wired up and pushed for you.

6. **Test it**
   - Open <https://jcortez0526-prog.github.io/#contact>, fill the form, hit **Send message**.
   - A row should appear in the **Leads** sheet within a few seconds.
   - An email with the subject **New lead: … — Wavelearn** should arrive at
     j.cortez0526@gmail.com (check Spam/Promotions the first time).

## Notes

- **Re-running after code changes:** Deploy → Manage deployments → pencil (edit) →
  Version: **New version** → Deploy. (Editing the code alone does nothing until
  you deploy a new version.)
- **Quotas (free):** 100 notification emails/day, 20,000 spreadsheet writes/day —
  far above what a lead form generates.
- **Replying:** hit *Reply* in the notification email — it goes straight to the
  person who submitted the form.
- While `lead-config.js` is empty, the form shows a friendly
  "not connected yet" message and the Contact us mailto link keeps working.
