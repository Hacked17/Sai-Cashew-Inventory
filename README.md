# Shri Sai Cashew Products – Inventory & Sales Manager

A simple React + Vite website with a Google Apps Script backend and Google Sheets database.

## Included
- Dashboard and basic sales summary
- Sales entry with manually entered price per KG
- Raw cashew receiving
- Processing stage entries
- Finished product stock entry
- Product-wise finished stock view
- Sales CSV export
- Google Apps Script backend starter

## Requirements
- Node.js LTS (18 or newer)
- VS Code
- Google account with edit access to the spreadsheet

## Part A – Set up Google Sheets and Apps Script

1. Open the spreadsheet:
   https://docs.google.com/spreadsheets/d/1oQDuhGnJtATn_2Hv0fs9Mbd6ycJ16X0fzu7Qndq7lHc/edit
2. Open **Extensions → Apps Script**.
3. Remove the starter code and paste the complete contents of `apps-script/Code.gs`.
4. In Apps Script, open **Project Settings → Script Properties**.
5. Add a property:
   - Property: `ADMIN_TOKEN`
   - Value: create a long random secret string and keep it private.
6. Save the project.
7. Select `setup` in the function dropdown and click **Run**. Approve the requested permissions.
8. Confirm the eight tabs have been created in the spreadsheet.
9. Click **Deploy → New deployment → Web app**.
10. For the initial simple setup, set **Execute as: Me** and choose an access setting that permits your website to call the web app. Do not share the spreadsheet itself publicly. Review the deployment access options available in your Google account; if your account cannot securely restrict API access to your admin workflow, do not use this starter publicly until authentication is strengthened.
11. Deploy and copy the Web App URL ending in `/exec`.

**Important security note:** The included shared API token is exposed to the browser and is for local/private testing only. Anyone who can inspect the website can retrieve it. Do not deploy this token-based setup for real business use or expose the web app publicly with business data. Before production, add a proper server-side authentication/session layer (for example, a small backend service) and keep the secret only on that server.

## Part B – Set up the website in VS Code

1. Extract the ZIP file.
2. Open the extracted `shri-sai-cashew-manager` folder in VS Code.
3. Open the VS Code terminal: **Terminal → New Terminal**.
4. Run:

   ```bash
   npm install
   ```

   In Windows PowerShell, use `npm.cmd install` if PowerShell blocks the `npm` script.

5. Create a file named `.env` in the project root.
6. Copy the contents of `.env.example` into `.env`.
7. Replace the URL with your deployed Apps Script Web App URL:

   ```env
   VITE_API_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
   VITE_API_TOKEN=the_same_value_you_saved_as_ADMIN_TOKEN
   ```

8. Restart the Vite server after editing `.env`.
9. Run the website:

   ```bash
   npm run dev
   ```

   In Windows PowerShell, use `npm.cmd run dev` if PowerShell blocks the `npm` script.

10. Open the local URL shown in the terminal, usually `http://localhost:5173`.

## Publish with GitHub Pages

The repository includes a GitHub Actions workflow that builds and deploys the site to GitHub Pages when changes are pushed to `main`.

1. In the GitHub repository, open **Settings → Secrets and variables → Actions**.
2. Under **Variables**, add `VITE_API_URL` with the deployed Apps Script Web App URL ending in `/exec`.
3. Under **Secrets**, add `VITE_API_TOKEN` with the same value as the Apps Script `ADMIN_TOKEN`.
4. Open **Settings → Pages** and select **GitHub Actions** as the build and deployment source if it is not already selected.
5. In **Actions**, select **Deploy to GitHub Pages** and choose **Run workflow**. The workflow also runs on future pushes to `main`. If configuration is missing, it safely skips deployment and shows a notice instead of publishing a broken site. The published URL appears in the deployment job.

**Public access warning:** GitHub Actions secrets protect values while the workflow runs, but Vite embeds `VITE_*` values into the site files. Anyone who can access the published site can retrieve this API token and use it to access or change the connected spreadsheet. Use this setup only if you accept that exposure; do not connect sensitive business data.

## Part C – Test in this order

1. Add raw cashew received quantity.
2. Add processing entries for the stages.
3. Add finished stock for a product.
4. Add a sale for that product with quantity and price per KG.
5. Refresh and verify the finished stock balance has reduced.
6. Check the sales history and reports.

## Notes and limitations of this starter

- The starter is a foundation to run and extend, not a fully audited production system.
- It does not yet implement edit/delete transaction workflows, date-range filters, or full admin login UI.
- Raw inventory currently shows received quantities; it does not deduct material consumed in processing. Processing-stage inventory reconciliation needs an agreed transfer workflow before being enabled.
- The processing entries are recorded as stage logs and do not automatically transfer stock between stages.
- The Apps Script `getAllData` endpoint requires a valid token. The current frontend needs the token addition described above.
- Do not use real business data until authentication, stock reconciliation and deployment access have been tested.
