# Cheese Grader

Cheese Grader is a tiny test project for verifying a GitHub Pages frontend plus a Google Apps Script backend backed by Google Sheets. The page lets you pick one cheese at a time, save a 1 to 5 rating with optional notes, and load previously saved ratings into a simple table.

## Project structure

```text
/
  index.html
  README.md
  .gitignore
  /gas
    Code.js
    appsscript.json
```

## Frontend

The frontend is a single static `index.html` file with no build step and no package manager. It is designed to be published through GitHub Pages.

After you deploy the Apps Script web app, paste the deployed `/exec` URL into this constant in [index.html](/Users/kentinsley/Desktop/gas-projects/havingfun/index.html):

```js
const GAS_WEB_APP_URL = "PASTE_DEPLOYED_WEB_APP_URL_HERE";
```

## GitHub Pages setup

1. Push this repo to GitHub.
2. Open the repository on GitHub.
3. Go to `Settings` > `Pages`.
4. Under `Build and deployment`, choose `Deploy from a branch`.
5. Select the `main` branch and the `/ (root)` folder.
6. Save the settings.
7. Wait for GitHub Pages to publish the site.

## Google Apps Script with clasp

This repo keeps the Apps Script source in `/gas` so the backend is versioned alongside the frontend.

The existing Apps Script project ID for this test app is:

```text
1uYgTDOALIxHtTN_egaoseUbJzPVj9pFl8VXeDbsfK4pMpFObB9JJiOes
```

Typical `clasp` workflow from the repo root:

```bash
cd ~/Desktop/gas-projects/havingfun/gas
clasp pull
clasp push
```

If you need to reconnect manually, create or update `gas/.clasp.json` so it points at the project ID above and uses `.` as the root directory.

## Apps Script deployment

Deploy the Apps Script project as a web app with these settings:

1. Open the Apps Script project.
2. Choose `Deploy` > `New deployment`.
3. Select type: `Web app`.
4. Set `Execute as` to `Me`.
5. Set `Who has access` to `Anyone`.
6. Deploy and copy the `/exec` URL.
7. Paste that `/exec` URL into `GAS_WEB_APP_URL` in [index.html](/Users/kentinsley/Desktop/gas-projects/havingfun/index.html).

If you later update the backend code, redeploy the web app or update the deployment to the latest version before testing again.

## Database sheet

The backend uses this Google Sheet as its data store:

```text
1sKxvYRaGlu0YMMKiF9sUZaOna4H9CwFoC4uvE03wolI
```

The script automatically creates or verifies a sheet named `Ratings` and ensures this header row exists:

```text
Timestamp | Cheese | Score | Notes
```

## Basic testing

1. Deploy the Apps Script backend as a web app.
2. Paste the deployed `/exec` URL into `GAS_WEB_APP_URL` in `index.html`.
3. Open the GitHub Pages site.
4. Select a score for `Cheddar`, `Brie`, or `Gouda`.
5. Add optional notes and click `Save selected rating`.
6. Confirm the success state appears.
7. Click `Refresh` or reload the page and confirm the saved row appears in the table.
8. In the Google Sheet, confirm the row was written to the `Ratings` tab.

## Validation rules

- `cheese` must be one of `Cheddar`, `Brie`, or `Gouda`
- `score` must be an integer from `1` to `5`
- `notes` may be blank
