# BFHL Challenge

This repository implements a complete Node.js solution for the Chitkara Full Stack Engineering Challenge.

The app serves a single-page frontend and a REST API at `/bfhl` that accepts hierarchical edge data, validates inputs, detects cycles, and returns structured tree insights.

## Features

- `POST /bfhl` accepts JSON input with `data: ["A->B", ...]`
- Validates edge format and records invalid entries
- Detects duplicate edges and multi-parent rules
- Constructs tree hierarchies for valid data
- Detects cycles and returns `has_cycle` when needed
- Returns summary data including total trees, total cycles, and the largest tree root
- Frontend with a user-friendly form, response cards, and visual tree display

## Local Setup

1. Install dependencies:

```powershell
cd "c:\Users\Jindal's\OneDrive\Desktop\Bajaj2"
npm install
```

2. Create a `.env` file from `.env.example` and set your values.

3. Start the app:

```powershell
npm start
```

4. Open the app in your browser:

```text
http://localhost:3000
```

## Environment Variables

Create `.env` with:

```env
USER_ID=moorvigarg_21122005
EMAIL_ID=moorvi.garg@college.edu
COLLEGE_ROLL=2310990659
PORT=3000
```

The server will use these values in the API response.

## API Usage

Send a JSON POST request to `/bfhl`:

```bash
curl -X POST http://localhost:3000/bfhl \
  -H 'Content-Type: application/json' \
  -d '{"data":["A->B","A->C","B->D"]}'
```

### Example Request Body

```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

### Response Format

The response includes:

- `user_id`
- `email_id`
- `college_roll_number`
- `hierarchies`
- `invalid_entries`
- `duplicate_edges`
- `summary`

## Deployment

This app can be deployed as a simple Node.js web service.

Recommended hosts:

- Render
- Railway
- Heroku

Important deployment notes:

- Configure `npm install` and `npm start`
- Set environment variables in the host dashboard
- The evaluator should call `<your-base-url>/bfhl`

## Notes

- CORS is enabled so the frontend can call the API from the same or different origin.
- The frontend is served from the `public` folder and uses the API directly.
- Use the hosted base URL for both frontend and backend in the submission form.
