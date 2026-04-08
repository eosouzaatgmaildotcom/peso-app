# Google OAuth Authentication Setup

## Overview

The application now requires users to authenticate with a Google account before accessing the weight tracking dashboard.

## Features

- **Google Sign-In**: Users can log in using their Google account
- **User Profile**: Displays user's name, email, and profile picture
- **Logout**: Users can log out from the button in the top-right corner
- **Welcome Message**: Personalized welcome message displays after login
- **Session Persistence**: Authentication state is saved in localStorage

## Setup Instructions

### Step 1: Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click the project dropdown and select "NEW PROJECT"
3. Enter a project name (e.g., "Peso App") and click "CREATE"

### Step 2: Enable Google+ API

1. In the Cloud Console, navigate to "APIs & Services" > "Library"
2. Search for "Google+ API"
3. Click on it and then click "ENABLE"

### Step 3: Create OAuth 2.0 Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth 2.0 Client ID"
3. Select "Web application" as the application type
4. Under "Authorized redirect URIs", add:
   - `http://localhost:3000`
   - `http://localhost:3000/callback`
5. Click "CREATE"
6. Copy the **Client ID** from the popup

### Step 4: Configure Your App

1. Open the `.env` file in the `frontend/` directory
2. Paste your Client ID:
   ```
   REACT_APP_GOOGLE_CLIENT_ID=YOUR_COPIED_CLIENT_ID
   ```
3. Save the file

### Step 5: Install Dependencies

```bash
cd frontend
npm install
npm install @react-oauth/google jwt-decode
npm start
```

## Usage

### Login Flow
1. Users see the login page when they first visit the app
2. Click "Sign In with Google" button
3. Select or enter their Google account
4. User is redirected to the dashboard

### Dashboard Features
- **User Profile Button**: Top-right corner shows user's profile picture
  - Hover/click to see dropdown menu with:
    - User name and email
    - "Sair" (Logout) button
- **Welcome Message**: Below the header displays "Bem-vindo, [Username]!"

### Logout
1. Click the user profile picture in the top-right corner
2. Click "Sair" to logout
3. User is redirected to the login page

## Troubleshooting

### "Client ID is not set" Error
- Make sure you've created the `.env` file with `REACT_APP_GOOGLE_CLIENT_ID`
- Restart the development server after adding the environment variable
- Check that the Client ID is correct (no extra spaces)

### Login Button Not Working
- Verify the Client ID is correct in `.env`
- Check that the redirect URIs in Google Cloud Console match your app URLs
- Open browser console (F12) for error messages

### Session Not Persisting
- Check that localStorage is enabled in your browser
- Clear browser cache and try again
- Check browser's privacy settings aren't blocking local storage

## Deployment

For production deployment:

1. Add your production domain to authorized redirect URIs:
   ```
   https://yourdomain.com
   https://yourdomain.com/callback
   ```

2. Update the `REACT_APP_GOOGLE_CLIENT_ID` in your deployment environment

## File Structure

New authentication files created:

```
frontend/src/
├── contexts/
│   └── AuthContext.tsx          # Authentication context and hooks
├── pages/
│   └── LoginPage.tsx            # Login page component
├── components/
│   └── UserProfileButton.tsx    # User profile dropdown button
└── App.tsx                      # Updated with auth integration
```

## API Security

When integrating authentication with the backend:

1. Send the Google token to the backend in the Authorization header
2. Validate the token on the backend
3. Create a session or JWT for authenticated requests
4. Protect API endpoints with authentication middleware

Example header:
```
Authorization: Bearer {google_token}
```

## Next Steps

1. Update your backend API to validate Google tokens
2. Create user accounts in your database on first login
3. Associate weight records with authenticated users
4. Add user-specific data filtering to API endpoints
