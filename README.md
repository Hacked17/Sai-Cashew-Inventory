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
   - Value: create a long random secret string and keep it private. This is only for local development.
6. Save the project.
7. Select `setup` in the function dropdown and click **Run**. Approve the requested permissions.
8. Confirm the eight tabs have been created in the spreadsheet.
9. Follow the restricted deployment steps below when publishing. Do not deploy this app for public access.

**Important security note:** The shared API token is used only for local development. Do not publish it in a frontend or commit `.env`; browser-visible tokens can be copied and used to access your spreadsheet.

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

## Publish a Google-account-restricted website

The source code stays on GitHub. The live website runs as a Google Apps Script web app and uses `google.script.run` to call the spreadsheet backend without putting the API token in the published page.

1. Follow Part A to create the Apps Script project attached to your spreadsheet and run `setup`.
2. From the project root, build the Apps Script page:

   ```bash
   npm run build:apps-script
   ```

   In Windows PowerShell, use `npm.cmd run build:apps-script`.

3. In the Apps Script editor, replace `Code.gs` with `apps-script/Code.gs`, and create an HTML file named `Index` containing the generated `apps-script/Index.html`.
4. Choose **Deploy → New deployment → Web app**.
5. Set **Execute as** to **User accessing the web app** and **Who has access** to **Only myself**. This ensures visitors who are not signed in as your Google account cannot use the app. If other people need access, grant them spreadsheet access and select an access option limited to your organization or approved Google accounts.
6. Deploy, authorize the requested spreadsheet access, and open the web app URL ending in `/exec`.

When updating the app later, rerun the build, update both Apps Script files, and create a new version of the deployment. Never add `.env` or the API token to GitHub.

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
- The local HTTP API requires `ADMIN_TOKEN`; the published interface calls Apps Script directly and relies on its Google-account access restriction.
- Test the deployment and stock reconciliation before entering real business data.
