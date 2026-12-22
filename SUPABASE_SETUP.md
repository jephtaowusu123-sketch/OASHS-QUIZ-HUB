# Enable online accounts and leaderboard

The app uses Supabase Auth for email/password accounts and a private-email, public-username leaderboard. Emails are never selected for or displayed on the leaderboard.

1. Create a Supabase project.
2. In the SQL Editor, run `supabase/schema.sql`.
3. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` from the project's API settings. The publishable/anon key is intended for client apps; never put a `service_role` key in the app.
4. Restart Expo after setting the environment values.
5. To enable online accounts on the published GitHub Pages site, add repository Actions variables named `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`. The deploy workflow injects these while building. Both values are public client configuration; never add a Supabase `service_role` key.

Students can register with a username, email, and password. If email confirmation is enabled in Supabase, they must confirm their address and then sign in. The leaderboard reads usernames and scores ordered by score; the email address remains account-only.

Online account signup is restricted to people aged 13 or older. The app requires new users to confirm their age before creating an account.

## Account deletion

The Profile screen includes a delete-account action for signed-in online users. Deploy its Edge Function; it reads `SUPABASE_SERVICE_ROLE_KEY` from the Supabase Edge Function runtime. Keep this key server-side:

1. Deploy with `npx supabase functions deploy delete-account --project-ref YOUR_PROJECT_REF`.
2. Confirm the Edge Function has access to the project `SUPABASE_SERVICE_ROLE_KEY` secret. Never expose this key in the app, `.env`, or GitHub Actions web-build variables.

The function validates the caller's access token, deletes only that authenticated user, and the foreign key in `supabase/schema.sql` cascades deletion to their leaderboard profile. Offline-preview users have no server account to delete.

This prototype writes scores from the app after correct answers. For a public competition, move score validation to a trusted server so modified clients cannot submit inflated scores.
