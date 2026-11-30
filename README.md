<p align="center">
  <a href="https://henek123.github.io/dnd-spell-list/"><strong>Explore the website</strong></a>
</p>

## About The Project

dnd-spell-list is a React app that fetches D&D 5e 2024 spell data from the D&D 5e API.

* Search by spell name, filter by level, class, or school, and choose a name or level sort order.
* Paladin cannot be combined with cantrips or spell levels 6–9.
* Spell details are fetched as cards approach the viewport or are expanded. School filters use the API's school search.
* Fetched spell details are cached in the browser's local storage for 24 hours.
* The selected light or dark theme is remembered in the browser.
* Saved spells work for the current session without an account. Sign in to load and synchronize saved and prepared spells with Firebase Firestore.
* Cloud changes are saved when you edit the collection. Concurrent edits from multiple devices can overwrite each other; guest-session spells are not merged into an account when signing in.
* Use “Forgot password?” on the login screen to request a password reset email.
* Search saved spells or filter them by class and school. Sort by name within each level, or by level; sections show the number of matching and prepared spells and can be expanded independently.
* If loading spells fails, use the retry button to try again without refreshing the page.

## Setup

Use Node.js 22.22.2+ (22.x), 24.15.0+ (24.x), or 26+.

1. Install dependencies:

   ```sh
   npm install
   ```

2. Create a `.env` file in the project root and fill in the Firebase Web App configuration values from your Firebase project:

   ```env
   REACT_APP_API_KEY=your-api-key
   REACT_APP_AUTH_DOMAIN=your-project.firebaseapp.com
   REACT_APP_PROJECT_ID=your-project-id
   REACT_APP_STORAGE_BUCKET=your-project.appspot.com
   REACT_APP_MESSAGING_SENDER_ID=your-messaging-sender-id
   REACT_APP_APP_ID=your-app-id
   REACT_APP_MEASUREMENT_ID=your-measurement-id
   ```

   Vite is configured to expose the existing `REACT_APP_*` names to the client, so an existing `.env` file does not need to be renamed.

   Enable Email/Password authentication and configure Firestore in that Firebase project to use account registration, sign-in, and cloud spell sync. Password reset uses Firebase Authentication's password reset email template, which can be customized in the Firebase console.

For GitHub Pages deployment, configure the same `REACT_APP_*` values as repository
secrets under Settings > Secrets and variables > Actions > Secrets, or as
environment secrets under Settings > Environments > github-pages. Enter each value
without surrounding quotes, and set Pages to deploy with GitHub Actions. Firebase web configuration is included in
the public client build; protect data with Firebase Authentication and Firestore
security rules rather than relying on these values being secret.
If Firebase initialization fails, the app displays a warning and remains usable
as a guest; login and cloud sync are unavailable until the configuration is fixed
and the site is rebuilt and deployed.

The Firestore dependency's gRPC version is overridden to address npm audit
advisories; revisit the override when Firebase updates its gRPC dependency.

## Project structure

* `src/App.jsx` initializes Firebase and manages account, saved-spell, and theme state.
* `src/api/` handles spell API requests and detail caching.
* `src/hooks/` contains shared spell-list and filter state.
* `src/components/` contains the interface and its styles; tests live alongside the code they cover.
* `.github/workflows/` builds, tests, and deploys the app to GitHub Pages.

## Available Scripts

Run these commands from the project directory:

### `npm start`

Runs the app in the development mode.
Open [http://localhost:5173](http://localhost:5173) to view it in your browser.

### `npm test`

Runs the test suite.

Run `npx vitest` for watch mode.

### `npm run build`

Creates an optimized production build in the `build` directory.
The production base path is `/dnd-spell-list/` for the project's GitHub Pages site.

## Used Technologies

* JavaScript
* HTML
* CSS
* React
* Vite and Vitest
* D&D 5e 2024 REST API
* Axios
* Firebase Authentication
* Firebase Firestore

## Desktop view
<img src="./src/img/readme/desktop1.png" alt="Logo" width="100%" height="100%">
<img src="./src/img/readme/desktop2.png" alt="Logo" width="100%" height="100%">
<img src="./src/img/readme/desktop3.png" alt="Logo" width="100%" height="100%">

## Mobile view
<img src="./src/img/readme/mobile1.jpg" alt="Logo" width="30%" height="auto"> <img src="./src/img/readme/mobile3.jpg" alt="Logo" width="30%" height="auto"> <img src="./src/img/readme/mobile2.jpg" alt="Logo" width="30%" height="auto">      


<!-- CONTACT -->
## Contact

Artur Bieniek
* e-mail: artur9724@gmail.com
* linkedIn: https://www.linkedin.com/in/artur-bieniek-8406a9245/

Project Link: [https://henek123.github.io/dnd-spell-list/](https://henek123.github.io/dnd-spell-list/)
