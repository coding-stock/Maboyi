# MABOYI FAMILY: setup

## 1. Database
- First time: run all of `supabase/schema.sql` in Supabase → **SQL Editor**.
- Already ran the first schema: run `supabase/signup.sql` and `supabase/reset-password.sql`.

## 2. Supabase sign-in settings
**Authentication → Sign In / Providers → Email**
- **Allow new users to sign up**: ON
- **Confirm email**: OFF (people use made-up emails like `ali@gmail.com`; nobody can confirm them)

## 3. Everyone signs up
Open the app → **No account yet? Sign up** → type your name (one of the 17, e.g. `ali`), a password (min 6) and choose **Beneficiary** or **Manager**.
To log in later, type the name and the password.

## 4. When all 17 have signed up
- In `js/config.js` set `SIGNUP_OPEN = false` (the sign-up option disappears), and
- turn **Allow new users to sign up** OFF in Supabase.

## 5. Open the app
Host the folder (Netlify, GitHub Pages, any web host), or run `python3 -m http.server` inside it and open http://localhost:8000.

## Notes
- The login screen shows Supabase's real error for anything unexpected.
- Forgotten password: passwords are stored scrambled and can't be read back. A manager opens **Manage → Reset a password**, picks the person, sets a new password and tells them. (Needs `supabase/reset-password.sql` to be run once.)
- Wrong role chosen at sign-up: `update profiles set role = 'mgt' where name = 'Saadi';` (or `'ben'`).
