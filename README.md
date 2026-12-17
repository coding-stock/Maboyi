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

## Update 1 (corrections, categories, password admin)

1. In Supabase open **SQL Editor → New query**, paste `supabase/update-1.sql` and **Run** it once.
   Run it *before* uploading the new site files.
2. Upload the new files (`js/`, `css/styles.css`, `.gitignore`).
3. Run the check query at the bottom of `update-1.sql` to see old expenses whose category is not in the new list,
   and give each a category the next time you edit it.

What changed in how the app behaves:
- Expense categories are a fixed list (Taxes: Income tax, Property tax, Trading tax, Patante, Debt tax.
  Other costs: Legal fees, EBM, Bank charges, Repairs). Only **Debt tax** payments count toward the tax debt bar.
- The person who recorded something can edit or delete it freely for 30 minutes (nothing is logged).
  After that it can only be corrected or voided with a reason; the old values are kept and shown under the "Corrected" tag.
- Managers can mark a payment as sent, but only the beneficiary can confirm it.
- Only beneficiary 17 (Ali) can reset passwords, and each reset is logged.
- Managers can no longer edit profile rows; change a role in the SQL editor instead.
- "Set reserve" and "Set tax to clear" are gone from the Manage menu. The reserve is what is left (bank balance minus
  payments promised but not yet sent). The tax debt total is edited by hand in Supabase (`app_settings.tax_target`).
