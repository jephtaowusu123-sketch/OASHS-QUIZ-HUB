# OASHS QUIZ HUB

A cross-platform Expo quiz app for Ghana SHS Biology, Physics, Chemistry, and Mathematics. Each subject has 1,008 questions across multiple choice, true/false, riddles, and daily problems. The daily problem rotates through a 1,008-question bank.

Riddles reveal five clues one at a time and accept typed answers; an incorrect answer reveals the solution.

## Run locally

```sh
npm ci
npm run web
```

For iOS or Android, use `npm start` and open the project in Expo Go, or run the platform-specific Expo command.

## Install on your phone

The deployed website can be added to your home screen as an app:

- **Android:** Open the site in Chrome, tap the menu, then choose **Install app** or **Add to Home screen**.
- **iPhone:** Open the site in Safari, tap **Share**, then choose **Add to Home Screen**. Enable **Open as Web App** if that option appears.

The home-screen app opens without browser controls. It still needs an internet connection to load the site.

## Online accounts and leaderboard

Supabase email/password authentication and a username-ranked score leaderboard are supported. Follow [SUPABASE_SETUP.md](SUPABASE_SETUP.md) to create the required table and configure the app. Without Supabase configuration, the app offers an offline preview; its scores are not synced.

## Deployment

Push to `main` to build and deploy the web app to GitHub Pages. Configure the GitHub Pages source to use GitHub Actions if prompted. The project site is served from `/OASHS-QUIZ-HUB/`.
