# BFHL - Chitkara Challenge

Run locally:

```bash
npm install
# copy .env.example to .env and set your identity values
npm start
```

Open http://localhost:3000

API: `POST /bfhl` expects JSON `{ "data": ["A->B",...] }` and returns the response schema described in the challenge.

Environment variables (see `.env.example`):

- `USER_ID` (format: fullname_ddmmyyyy)
- `EMAIL_ID`
- `COLLEGE_ROLL`
- `PORT` (optional)

Example curl request:

```bash
curl -X POST http://localhost:3000/bfhl \
	-H 'Content-Type: application/json' \
	-d '{"data":["A->B","A->C","B->D","C->E","E->F","X->Y","Y->Z","Z->X","P->Q","Q->R","G->H","G->H","G->I","hello","1->2","A->"]}'
```

Deployment notes (quick):

- Recommended: Render or Railway. The app is a single Node.js web service that serves the frontend from `/public` and exposes `/bfhl`.
- On Render: create a new Web Service, connect your GitHub repo, set `npm install` as the build step (Render runs `npm start`), and set environment variables in Render's dashboard using values from `.env.example`.
- Ensure CORS is allowed (already enabled in this server).

Submission checklist:

- Hosted API base URL (evaluator will call `<your-url>/bfhl`).
- Hosted frontend URL (same as API base if you host the service). 
- Public GitHub repository URL.

For any changes, update the repo and redeploy.
