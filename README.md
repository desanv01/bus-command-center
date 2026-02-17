# Bus Command Center (Fleet Operations Dashboard)

A Next.js web dashboard for monitoring multiple vehicles/buses:
- ✅ Live Map (real-time markers from Firebase RTDB)
- ✅ Vehicle Info (profile, status, trip)
- ✅ Vehicle History (playback from Google Sheets CSV)
- ⚠️ Driver Score (optional / extendable)
- ⚠️ Alerts (optional / extendable)

This repo is meant to be handed down to juniors so they can set up the full system using their own accounts.

---

## 1) System Overview (How Everything Connects)

### Data Sources
1. **Live vehicle location** → written by Raspberry Pi (GPS script) into **Firebase Realtime Database (RTDB)**  
2. **Vehicle history** → written by Pi into **Google Sheets**, and the dashboard reads it via **Published CSV links**
3. **Vehicle Info** (name, plate, trip, photo etc) → stored in **Firebase RTDB** under `/Vehicles`

### Website Reads These Nodes
- Live Map reads:  
  - `/Bus 1`, `/Bus 2`, `/Bus 3`, `/Bus5` (or other existing nodes your devices update)
  - (The website maps these sources → Vehicle1..Vehicle5 labels)

- Vehicle Info reads:
  - `/Vehicles/Vehicle1` ... `/Vehicles/Vehicle5`

- Vehicle History reads:
  - the `pub?...output=csv` links from Google Sheets (set in `.env.local`)

---

## 2) Prerequisites

### Required Accounts
- GitHub account
- Firebase account (Google account)
- Vercel account (recommended: same Google account)
- Google account for Google Sheets (can be same as Firebase)

### Required Software (Laptop)
- Node.js 18+ (recommended)
- Git
- (Optional) VS Code

---

## 3) Clone & Run Locally

### Step 1 — Clone
``bash
git clone <YOUR_REPO_URL>
cd bus-command-center
Step 2 — Install dependencies
bash
Copy code
npm install
Step 3 — Create .env.local
Create a file named .env.local in the project root:

env
Copy code
# =========================
# Firebase Web Config
# =========================
NEXT_PUBLIC_FIREBASE_API_KEY="<...>"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="<...>"
NEXT_PUBLIC_FIREBASE_DATABASE_URL="<...>"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="<...>"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="<...>"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="<...>"
NEXT_PUBLIC_FIREBASE_APP_ID="<...>"

# =========================
# Speed limit used by Live Map + History
# =========================
NEXT_PUBLIC_SPEED_LIMIT_KMH="80"

# =========================
# Google Sheets Published CSV Links (Vehicle History)
# Put the "pub?...output=csv" links here
# =========================
NEXT_PUBLIC_SHEET_VEHICLE1_CSV="<CSV_LINK>"
NEXT_PUBLIC_SHEET_VEHICLE2_CSV="<CSV_LINK>"
NEXT_PUBLIC_SHEET_VEHICLE3_CSV="<CSV_LINK>"
NEXT_PUBLIC_SHEET_VEHICLE4_CSV="<CSV_LINK>"
NEXT_PUBLIC_SHEET_VEHICLE5_CSV="<CSV_LINK>"
Step 4 — Run dev server
bash
Copy code
npm run dev
Open:

http://localhost:3000

4) Firebase Setup (For New Juniors)
Step 1 — Create Firebase Project
Go to Firebase Console

Create Project → name it (example: bus-command-center)

Enable Realtime Database

Set rules (development):

For initial testing you can use open rules.

For production, lock it down (recommended later).

Step 2 — Add Web App to Firebase
Project Settings → Add App → Web

Copy the config values into .env.local

Step 3 — Create RTDB Data Structure (Minimum)
In RTDB (Realtime Database), you should have something like:

python-repl
Copy code
/Vehicles
  /Vehicle1
  /Vehicle2
  /Vehicle3
  /Vehicle4
  /Vehicle5

/Bus 1
/Bus 2
/Bus 3
/Bus5
/Ambulance 2
...
Important

Your real devices may write to different node names (example: Ambulance 2, Bus5, etc).

The dashboard supports mapping those “sources” to Vehicle1..Vehicle5.

5) Google Sheets Setup (Vehicle History Playback)
What the website expects
The history tab loads a CSV and needs columns like:

lat

lng

time (or date/time)

speed (optional but recommended)

Your sheet can be different as long as fetchVehicleTrackCsv() is written to parse it correctly.

Step-by-step to publish a sheet as CSV
Open Google Sheet

File → Share → Publish to web

Choose the correct sheet tab (Sheet1 / Sheet2 / Sheet3 etc)

Select Comma-separated values (.csv)

Publish and copy the generated link

Example format:

ruby
Copy code
https://docs.google.com/spreadsheets/d/e/<PUBLIC_KEY>/pub?gid=<GID>&single=true&output=csv
Put each vehicle’s CSV link into .env.local.

6) Vehicle Info Fields (What They Mean)
In the Vehicle Info tab, each vehicle can store:

CarPlate: plate number

CarType: bus/van type

Name: driver name

PhoneNumber: driver phone

Status: Active / Breakdown / Standby

Trip: current assignment/route label

What is “Trip”?
Trip is a human-readable route/assignment label, e.g:

USM ↔ Nibong Tebal

Route A (Morning)

Shuttle Service
It helps admins know what the vehicle is doing without guessing from the map.

7) Live Map Setup (Most Important Part)
How Live Map works
The dashboard Live Map subscribes to RTDB nodes that your devices update (example):

Bus 2 contains latitude, longitude, Speed, Mode, etc.

So:
✅ If the Pi keeps updating those nodes, the marker updates live.

If a device uses a different node name
Example:

Teammate device writes to /Ambulance 2

Another device writes to /Bus5

The website must map:

"Ambulance 2" → Vehicle2

"Bus5" → Vehicle5

This mapping is controlled in the code (in /lib/rtdb.ts or wherever the mapping list is stored).

8) Deploy to Vercel (Production)
Step 1 — Push to GitHub
bash
Copy code
git add .
git commit -m "Update dashboard fixes"
git push
Step 2 — Import to Vercel
Go to Vercel dashboard

Import GitHub repo

Set framework: Next.js (auto detected)

Step 3 — Add Environment Variables in Vercel
In Vercel:

Project → Settings → Environment Variables

Add the same variables from .env.local

Then redeploy.

✅ After deploy, your website works globally.

9) Common Troubleshooting
A) Live Map shows random place / no marker
Check that RTDB node has valid latitude and longitude

Confirm website is listening to the correct RTDB paths (Bus2 vs Ambulance 2)

Confirm device is running and has internet

B) “CSV loaded but no valid points”
Your CSV columns may not match expected names

Check the sheet actually contains data (not empty)

Confirm the URL ends with output=csv

C) Map container is already initialized (Leaflet)
This happens when Leaflet remounts incorrectly.
Fix: ensure Leaflet components render client-only (ssr: false) and do not reuse old DOM containers.

D) Markers show “broken image”
Leaflet default icon path issue.
Fix: ensure marker icons are imported correctly (marker-icon.png, marker-shadow.png).
