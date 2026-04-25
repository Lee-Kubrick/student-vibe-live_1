# Student Vibe Live

A beginner-friendly live classroom web app for 1 presenter and up to ~50 students. Students join on phones, answer questions in real time, and get a personalized final result.

## What this starter project includes

- Presenter screen with QR code and live join count
- Student screen for live questions
- Real-time answer updates with Socket.IO
- Animated presenter dot clusters for A/B/C/D counts
- Final personalized student result based on a 12-question MBTI-inspired activity
- In-memory storage (simple and enough for one live session)

## Before you start

Install these on your computer:

1. Node.js LTS
2. VS Code
3. Git (optional but helpful)

## Run locally

Open a terminal in this project folder and run:

```bash
npm install
npm start
```

Then open:

- Presenter: http://localhost:3000/presenter.html
- Student: http://localhost:3000/student.html

Presenter key by default:

```text
geneseo-demo
```

## Use on one Wi-Fi network without deploying

1. Make sure laptop and student phones are on the same Wi-Fi.
2. Find your laptop local IP address.
3. Start the app with a BASE_URL using that IP.

On Mac/Linux:

```bash
BASE_URL=http://YOUR_IP:3000 npm start
```

On Windows PowerShell:

```powershell
$env:BASE_URL="http://YOUR_IP:3000"
npm start
```

Then students open `http://YOUR_IP:3000/student.html` on their phones.

## Deploy free on Render

1. Put this project on GitHub.
2. Create a Render account.
3. Choose **New Web Service**.
4. Connect your GitHub repo.
5. Build command: `npm install`
6. Start command: `npm start`
7. Add environment variables:
   - `PRESENTER_KEY=choose-a-secret-key`
   - `BASE_URL=https://your-app-name.onrender.com`
8. Deploy.

Then use:

- `https://your-app-name.onrender.com/presenter.html`
- `https://your-app-name.onrender.com/student.html`

## Important notes

- This app stores responses only in memory. If the server restarts, the session resets.
- This is perfect for a single class session, but not for long-term storage.
- For a future version, you can add a database or export results as CSV.

## Files to know

- `server.js` - app server and live session logic
- `public/presenter.html` - presenter page
- `public/presenter.js` - presenter behavior
- `public/student.html` - student page
- `public/student.js` - student behavior
- `public/style.css` - visual design

## Customization ideas

- Replace the 12 questions in `server.js`
- Change the final profile descriptions in `server.js`
- Add your SUNY Geneseo logo in `public/style.css` or `presenter.html`
- Add charts later with Chart.js if you want bar or pie charts too
