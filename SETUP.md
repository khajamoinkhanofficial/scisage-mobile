# SciSage Mobile App — Setup Guide

## What You Need
- Your Android phone
- A computer (even for 10 minutes) OR use Snack (browser-based, no install)

---

## OPTION A — Test instantly on your phone (no computer needed)

### Step 1 — Install Expo Go on your Android phone
- Open Google Play Store
- Search "Expo Go"
- Install it (it's free, made by Expo)

### Step 2 — Open the project in Snack (browser-based editor)
1. Go to: https://snack.expo.dev on your phone or computer
2. Tap "Sign In" → create a free account
3. Tap the "+" to create a new project
4. Delete all the default files
5. Upload all the files from this ZIP maintaining the folder structure
6. Tap "My Device" tab on the right
7. Open Expo Go on your phone → Scan the QR code shown

Your app runs instantly on your phone! ✅

---

## OPTION B — Build a real .apk to install (needs computer once)

### Step 1 — Install Node.js on your computer
- Go to nodejs.org → Download LTS version → Install

### Step 2 — Install Expo CLI
Open terminal/command prompt:
```
npm install -g expo-cli eas-cli
```

### Step 3 — Extract this ZIP and open the folder
```
cd scisage-mobile
npm install
```

### Step 4 — Test on your phone immediately
```
npx expo start
```
Scan the QR code with Expo Go app on your Android phone.
App loads instantly! No build needed for testing.

### Step 5 — Build a real .apk (to share/install without Expo Go)
```
eas login    # create free account at expo.dev
eas build --platform android --profile preview
```
- Wait 10-15 minutes
- EAS builds in the cloud (no Android Studio needed!)
- Download the .apk link from expo.dev
- Send it to any Android phone → install it

---

## Folder Structure
```
scisage-mobile/
├── app/
│   ├── _layout.js      ← Navigation setup
│   └── index.js        ← Main app with tab bar
├── src/
│   ├── screens/
│   │   ├── ChatScreen.js      ← Talk to Sage
│   │   ├── LibraryScreen.js   ← Upload PDFs
│   │   ├── LabScreen.js       ← Camera / drawings
│   │   └── ProgressScreen.js  ← Concept map
│   ├── components/
│   │   └── ChatBubble.js      ← Message bubbles
│   └── services/
│       ├── api.js             ← Railway backend calls
│       └── theme.js           ← Colors & fonts
├── app.json            ← Expo config
├── package.json        ← Dependencies
└── babel.config.js     ← Build config
```

## The App Has 4 Tabs
1. 💬 Chat — Talk to Sage (connected to your Railway backend)
2. 📚 Library — Upload science PDFs for RAG
3. 🔬 Lab — Camera to photograph drawings
4. 🗺️ Progress — Concept map + session stats
