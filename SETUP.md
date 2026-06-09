# DECA App Setup Guide

## Step 1: Create Firebase Project (FREE)

1. Go to https://console.firebase.google.com
2. Click "Add project" → name it "deca-app" → Create
3. In your project, click the **web icon** `</>` to add a web app
4. Name it "deca-app" → Register app
5. Copy the config values shown — you'll need them in Step 3

## Step 2: Enable Firebase Services

In Firebase Console:

**Authentication:**
- Go to Build → Authentication → Get started
- Enable "Email/Password" provider
- Enable "Google" provider (optional)

**Firestore Database:**
- Go to Build → Firestore Database → Create database
- Start in **test mode** (you can secure it later)
- Choose your region → Done

## Step 3: Add Environment Variables to Netlify

In Netlify dashboard:
- Site Settings → Environment Variables → Add variable

Add these 6 variables using values from your Firebase config:
```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
```

## Step 4: Deploy to Netlify

**Option A - Drag & Drop (easiest):**
1. Run `npm run build` locally
2. Drag the `dist` folder to Netlify

**Option B - GitHub (recommended for updates):**
1. Push this folder to a GitHub repo
2. In Netlify: Add new site → Import from Git → Connect repo
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Add your environment variables
6. Deploy!

## Step 5: Connect Your Domain

In Netlify → Domain Settings → Add custom domain → follow the steps.
