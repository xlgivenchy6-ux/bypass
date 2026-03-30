# Bypass.com

A "Terminal Hacker" themed React application.

## Features
- **Mainframe UI Shell**: CRT scanlines, matrix green text, and glitch transitions.
- **Proxy Search Engine**: Search the web or load URLs directly into the terminal.
- **Deep Web Chatroom**: Real-time anonymous chat with decrypting text animations.
- **Agent Database**: A public registry for fictional agent profiles with validation (upvoting).
- **Ambient Audio**: A toggleable low-fidelity server room hum.

## Backend Setup (Firebase)
This project uses Firebase for real-time data instead of Supabase, as it is natively integrated into the AI Studio environment.

The Firebase configuration is automatically managed via the `firebase-applet-config.json` file. The application uses Anonymous Authentication to provide each user with a unique session ID, allowing them to post messages and validate agents securely.

### Security Rules
The Firestore database is secured with strict rules defined in `firestore.rules`. These rules ensure that:
- Messages and Agents can only be created with the correct schema.
- Messages are immutable once sent.
- Agents can only be edited by their creator, except for the `validations` field which can be incremented by anyone (but only once per user per agent).

## Running the App
The app is built using React, Vite, and Tailwind CSS.
Run `npm run dev` to start the development server.
