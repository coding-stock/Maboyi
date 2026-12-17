/* Supabase connection. The publishable key is safe in the browser:
   what each person can read or change is controlled by the database's
   row-level security rules (see supabase/schema.sql). */
const SUPABASE_URL = 'https://mhraqegymfaggpshyans.supabase.co';
const SUPABASE_KEY = 'sb_publishable_sDcRiHHMb_ozZeO-z42vPg_b9pCSo9J';

// People type just their name ("ali"). The app adds this domain to make the email Supabase requires.
// Nobody receives email at these addresses: email confirmation must be switched off in Supabase.
const LOGIN_DOMAIN = 'gmail.com';

// Set to false once all 17 people have signed up: the sign-up option disappears from the app.
// (Also switch off "Allow new users to sign up" in Supabase so nobody can sign up any other way.)
const SIGNUP_OPEN = true;

// Only this beneficiary number (17 = Ali) sees "Reset a password" in the Manage menu.
// Note: this only hides the button. The database rule that really enforces it is a separate step.
const PASSWORD_ADMIN_NO = 17;

// A manager can fix or delete a record they recorded themselves for this many minutes, no questions asked.
// After that a reason is required and the old values are kept. (The database enforces the same rule.)
const CORRECTION_WINDOW_MINUTES = 30;
