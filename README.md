# Emoji Face Detector

## Description

"Emoji Face Detector" is a small web application that captures a photo (from the camera) and uses a vision agent to return exactly one emoji that describes the main facial expression or features. The service runs on Node.js and exposes a `/classify` route that accepts an image and responds with JSON like `{ "emoji": "<emoji>" }`.

The classifier uses the following emoji set: 🤓, 😎, 😀, 😳, 😉, 🤬, 💩. The rules and priorities are defined in `prompt.js`.

## Tools / runtime

- Node.js (recommended Node 20 or later)
- pnpm (the project specifies `pnpm@10.13.1` in `package.json`; a modern pnpm should work)
- An OpenAI API key configured in the `OPENAI_API_KEY` environment variable
- A browser with camera support (for the UI in `public/`)

## Configuration

1. Clone the repository and change into the project folder.
2. Install dependencies (pnpm is recommended):

```bash
pnpm install
```

3. Create a `.env` file in the project root containing your OpenAI key, for example:

```bash
# .env
OPENAI_API_KEY=sk-XXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

Note: The server is started with `--env-file .env`, so the file should be named `.env` at the project root.

## Local development

- Script available in `package.json`:

```json
"start": "node --watch --env-file .env index.js"
```

- To start in development mode (auto-restart on file changes):

```bash
pnpm start
```

The server serves static files from the `public/` folder and provides a POST endpoint `/classify` that accepts a `photo` field (multipart/form-data). The upload limit is 5 MB per request (see `multer` in `index.js`).

## Running locally

1. Make sure you created `.env` with `OPENAI_API_KEY` and ran `pnpm install`.
2. Start the server:

```bash
pnpm start
```

3. Open in your browser:

```bash
http://localhost:3000
```

4. On the UI (root page): grant camera permission when prompted. Press the shutter button (or hit the space bar) to take a photo. The app will send the photo to the server and show the detected emoji in a dialog.

API endpoint and format:

- POST `/classify` — multipart/form-data with field `photo` (file). JSON response: `{ "emoji": "😀" }`.

## Notes & troubleshooting

- If you get an error related to the OpenAI key, verify that `OPENAI_API_KEY` is present and valid in `.env`.
- For camera issues: check your browser permissions and note that production deployments generally require HTTPS for camera access (localhost typically allows camera on HTTP in most browsers).
- File size limit: 5 MB. If your photos are larger, reduce image quality or resolution before sending.

## Relevant structure

- `index.js` — Express server that serves `public/` and handles `/classify`.
- `prompt.js` — agent instructions that encode the rules for choosing the emoji.
- `public/` — client UI (includes `app.js`, `index.html`, `styles.css`).
