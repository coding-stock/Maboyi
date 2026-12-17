/* Login, sign-up, logout and starting the app.
   People type just their name; the app turns it into name@LOGIN_DOMAIN for Supabase. */

let loginMode = 'login';   // 'login' | 'signup'
let signupRole = 'ben';    // chosen on the sign-up screen: 'ben' | 'mgt'

// "ali" → "ali@gmail.com". Anything that already contains @ is used as typed.
function loginEmail(input) {
  const v = input.trim().toLowerCase();
  return v.includes('@') ? v : v.replace(/\s+/g, '') + '@' + LOGIN_DOMAIN;
}

// ---------- Loading screen ----------
let loaderTimer = null;

function showLoader() {
  const el = $('#loader');
  clearTimeout(loaderTimer);
  el.style.display = 'flex';
  el.classList.remove('hide');
}

function hideLoader() {
  const el = $('#loader');
  el.classList.add('hide');
  loaderTimer = setTimeout(() => { el.style.display = 'none'; }, 350);   // after the fade-out
}

// ---------- Login / sign-up screen ----------
function paintLogin(message) {
  const signup = SIGNUP_OPEN && loginMode === 'signup';
  $('#login-sub').textContent = t(signup ? 'signupSub' : 'loginSub');
  $('#l-name').textContent = t('loginName');
  $('#l-pass').textContent = t('password');

  $('#l-role-wrap').style.display = signup ? 'block' : 'none';
  $('#l-role-label').textContent = t('iAm');
  $('#l-role-ben').textContent = t('ben');
  $('#l-role-mgt').textContent = t('mgt');
  $('#l-role-ben').className = signupRole === 'ben' ? 'on' : '';
  $('#l-role-mgt').className = signupRole === 'mgt' ? 'on' : '';

  $('#l-btn').textContent = t(signup ? 'createAccount' : 'login');
  $('#l-switch').style.display = SIGNUP_OPEN ? '' : 'none';
  $('#l-switch').textContent = t(signup ? 'haveAccount' : 'noAccount');
  $('#l-lang').textContent = lang === 'en' ? 'EN · RW' : 'RW · EN';
  $('#login-err').textContent = message || '';
}

function showLogin(errorKey) {
  profile = null;
  role = 'ben';
  myIndex = null;
  document.body.classList.add('out');
  closeSh();
  paintLogin(errorKey ? t(errorKey) : '');
  hideLoader();
}

function toggleLoginMode() {
  loginMode = loginMode === 'login' ? 'signup' : 'login';
  paintLogin();
}

function setSignupRole(r) {
  signupRole = r;
  paintLogin();
}

function submitLogin() {
  return SIGNUP_OPEN && loginMode === 'signup' ? signUp() : signIn();
}

function setLoginBusy(isBusy, messageKey) {
  $('#l-btn').disabled = isBusy;
  $('#login-err').textContent = isBusy ? t(messageKey) : '';
}

// Turn an error from Supabase into a readable message.
// Anything unrecognised is shown as-is, so the real cause is never hidden.
function friendlyAuthError(error) {
  const message = (error && error.message) || String(error);
  console.error(error);

  if (/invalid login credentials/i.test(message)) return t('loginFailed');
  if (/already registered|already been registered/i.test(message)) return t('alreadyReg');
  if (/password should be at least|weak password/i.test(message)) return t('pwShort');
  if (/not confirmed/i.test(message)) return t('emailUnconfirmed');
  if (/rate limit|too many/i.test(message)) return t('rateLimit');
  if (/sign.?ups? (are |is )?(not allowed|disabled)/i.test(message)) return t('signupOff');
  if ((error && error.code === '23505') || /duplicate key/i.test(message)) return t('nameTaken');
  return message;
}

// ---------- Log in ----------
async function signIn() {
  const name = $('#login-name').value;
  const password = $('#password').value;
  if (!name.trim() || !password) return;

  setLoginBusy(true, 'signingIn');
  const { data, error } = await sb.auth.signInWithPassword({ email: loginEmail(name), password });
  setLoginBusy(false);

  if (error) return paintLogin(friendlyAuthError(error));

  $('#password').value = '';
  await enterApp(data.user);
}

// ---------- Sign up ----------
// The name must be one of the 17 (it decides the beneficiary number).
async function signUp() {
  const typed = $('#login-name').value.trim().toLowerCase();
  const password = $('#password').value;

  const no = NAMES.findIndex(n => n.toLowerCase() === typed);
  if (no < 0) return paintLogin(t('nameNotInList'));
  if (password.length < 6) return paintLogin(t('pwShort'));

  const email = loginEmail(NAMES[no]);
  setLoginBusy(true, 'creating');

  let { data, error } = await sb.auth.signUp({ email, password });

  // The account may already exist (for example an earlier try that failed halfway):
  // log in with the same password and carry on.
  if (error && /already registered|already been registered/i.test(error.message)) {
    ({ data, error } = await sb.auth.signInWithPassword({ email, password }));
  }

  if (error) {
    setLoginBusy(false);
    return paintLogin(friendlyAuthError(error));
  }

  // No session means Supabase is still waiting for an email confirmation
  if (!data.session) {
    setLoginBusy(false);
    return paintLogin(t('emailUnconfirmed'));
  }

  const user = data.user;
  const existing = await sb.from('profiles').select('id').eq('id', user.id).maybeSingle();

  if (!existing.data) {
    const { error: profileError } = await sb.from('profiles').insert({
      id: user.id, name: NAMES[no], role: signupRole, beneficiary_no: no + 1   // numbers run 1..17
    });
    if (profileError) {
      await sb.auth.signOut();
      setLoginBusy(false);
      return paintLogin(friendlyAuthError(profileError));
    }
  }

  setLoginBusy(false);
  $('#password').value = '';
  await enterApp(user);
}

async function signOut() {
  await sb.auth.signOut();
  showLogin();
}

// ---------- Entering the app ----------
// Find this person's profile (name, role, beneficiary number), then load the data.
// The loading screen stays up until everything is ready.
async function enterApp(user) {
  showLoader();
  try {
    const { data, error } = await sb.from('profiles').select('*').eq('id', user.id).maybeSingle();

    if (error || !data) {
      await sb.auth.signOut();
      return showLogin('noProfile');
    }

    profile = data;
    role = data.role;
    myIndex = data.beneficiary_no - 1;   // list position (0..16); everyone is a beneficiary, managers included
    document.body.classList.remove('out');

    try {
      await loadAll();
    } catch (e) {
      $('#main').innerHTML = `<div class="card"><div class="empty">${t('loadError')}<br><small>${esc(e.message || '')}</small></div></div>`;
      return;
    }
    render();
  } finally {
    hideLoader();
  }
}

// Reload the data whenever the person comes back to the tab, so they see other people's changes
async function refreshData() {
  if (!profile) return;
  try {
    await loadAll();
    render();
  } catch (e) { /* keep showing what we have */ }
}

async function startApp() {
  try {
    const { data } = await sb.auth.getSession();
    if (!data.session) return showLogin();
    await enterApp(data.session.user);
  } finally {
    hideLoader();   // never leave the loading screen up, whatever happens
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') refreshData();
});
