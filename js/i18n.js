/* Translations: English (en) and Kinyarwanda (rw) */
const TRANSLATIONS = {
  en: {
    // Navigation & header
    overview: 'Overview', money: 'Money', expenses: 'Expenses', history: 'History',
    sub: 'Property Management',

    // Overview
    share: 'My share', received: 'Received so far', waiting: 'Waiting for you',
    bank: 'Bank balance', reserved: 'Reserved', free: 'Not reserved',
    rent: 'Rent received', spent: 'Expenses', dist: 'Distributed', res: 'Reserves',
    recent: 'Recent activity', all: 'See all', nothing: 'Nothing recorded yet.',

    // Balance breakdown
    avail: 'Available to distribute',

    // Properties
    props: 'Properties',
    last: 'Last payment', next: 'Next expected',
    paid: 'Paid', late: 'Late', noPay: 'No payment yet',
    fMonthly: 'Every month', fTrim: 'Every trimester', fYear: 'Once a year',

    // Distribution status
    pend: 'Not sent', sent: 'Sent, Awaiting confirmation', conf: 'Received and confirmed',
    confirm: 'I received it', markSent: 'Mark sent', undo: 'Undo',
    toPay: 'Still to pay', pendingPay: 'Pending payments',
    of: 'of', sentN: 'sent', confN: 'confirmed',

    // Money page sections
    rents: 'Rent records', dists: 'Distributions', resh: 'Reserve history',

    // Management menu & forms
    manage: 'Manage',
    rec_rent: 'Record rent', rec_exp: 'Record expense', man_res: 'Set reserve', new_dist: 'Create distribution',
    resetAll: 'Erase all data and start from 0', property: 'Property', general: 'General (no property)',
    amount: 'Amount (RWF)', date: 'Date', note: 'Note (optional)',
    category: 'Category', desc: 'Description (optional)',
    reserveNow: 'Current reserve', reserveNew: 'New reserve total (RWF)',
    total: 'Total amount (RWF)', each: 'Each of 17 receives',
    create: 'Confirm distribution', save: 'Save', cancel: 'Cancel', del: 'Delete',

    // Tax backlog
    taxTitle: 'Tax backlog', taxPaid: 'Paid', taxLeft: 'Left to pay',
    taxSet: 'Set tax to clear', taxTotal: 'Total tax to clear (RWF)',
    taxNotSet: 'Not set yet. Management sets the total tax to clear.',
    taxCheck: 'This is a tax payment',

    // Login & database
    login: 'Log in', logout: 'Log out', password: 'Password',
    loginSub: 'Sign in to continue', signingIn: 'Signing in…',
    loginFailed: 'Wrong name or password.',
    noProfile: 'This account has no profile yet. Use Sign up with your name.',
    loading: 'Loading…',
    loadError: 'Could not load the data. Check your connection and the database setup.',
    saveError: 'Could not save: ', notAllowed: 'Not allowed, or nothing changed.',

    // Sign-up
    iAm: 'I am a', loginName: 'Name', signupSub: 'Create your account', createAccount: 'Create account',
    noAccount: 'No account yet? Sign up', haveAccount: 'Already have an account? Log in', creating: 'Creating your account…',
    nameNotInList: 'This name is not on the list of 17. Check the spelling.',
    pwShort: 'Password must be at least 6 characters.',
    nameTaken: 'This name already has an account.',
    alreadyReg: 'This name already has an account. Log in instead.',
    emailUnconfirmed: 'Email confirmation is still on in Supabase. Turn it off, then try again.',
    rateLimit: 'Too many attempts. Wait a little and try again.',
    signupOff: 'Sign-up is turned off in Supabase.',

    resetPw: 'Reset a password', pwFor: 'Person', pwNew: 'New password (min 6)',
    pwReset: 'Password changed. Tell them the new password.',

    // Report
    report: 'Create report', rpTitle: 'Money flow report', rpFrom: 'From date', rpTo: 'To date',
    rpMake: 'Create Excel report', rpPeriod: 'Period', rpType: 'Type', rpDesc: 'Description',
    rpIncome: 'Income', rpExpense: 'Expense', rpRent: 'Rent', rpOther: 'Other',
    rpTotalIncome: 'Total income', rpTotalExpense: 'Total expense', rpRemainder: 'Remainder',
    rpSheet: 'Money flow',
    noRecords: 'No income or expenses in this period.',
    badRange: 'Choose both dates, with "from" before "to".',
    reportDone: 'Report downloaded.', reportError: 'Could not create the report: ',

    // Messages
    warn: 'More than the money available to distribute.',
    made: 'Distribution created.', okc: 'Thank you, receipt confirmed.',
    saved: 'Saved.', deleted: 'Deleted.', needAmount: 'Enter an amount above 0.',
    reserveWarn: 'The reserve cannot be more than the money available.',
    confirmDel: 'Delete this record? This changes the balance.',
    resetConfirm: 'This deletes ALL data for everyone. Type ERASE to confirm.',
    resetDone: 'All data erased.',

    // Settings menu
    lang: 'Language', ben: 'Beneficiary', mgt: 'Management'
  },

  rw: {
    overview: 'Incamake', money: 'Amafaranga', expenses: 'Ibyakoreshejwe', history: 'Amateka',
    sub: 'Imicungire y’Imitungo',

    share: 'Umugabane wanjye', received: 'Maze kubona', waiting: 'Agutegereje',
    bank: 'Amafaranga ari kuri konti', reserved: 'Ubwizigame', free: 'Atari ubwizigame',
    rent: 'Ubukode bwakiriwe', spent: 'Ibyakoreshejwe', dist: 'Yagabanyijwe', res: 'Ubwizigame',
    recent: 'Ibyakozwe vuba', all: 'Reba byose', nothing: 'Nta kintu kiranditswe.',

    avail: 'Ashobora kugabanywa',

    props: 'Inyubako',
    last: 'Ubwishyu bwa nyuma', next: 'Ubuzakurikira',
    paid: 'Yishyuwe', late: 'Yatinze', noPay: 'Nta bwishyu burabaho',
    fMonthly: 'Buri kwezi', fTrim: 'Buri gihembwe', fYear: 'Rimwe mu mwaka',

    pend: 'Ntiyoherejwe', sent: 'Yoherejwe n’ubuyobozi · Itegereje kwemezwa',
    conf: 'Yabonetse kandi yemejwe', confirm: 'Nayabonye', markSent: 'Yoherejwe', undo: 'Subiza inyuma',
    toPay: 'Asigaye kwishyurwa', pendingPay: 'Ayo gutegereza kwishyurwa',
    of: 'muri', sentN: 'yoherejwe', confN: 'yemejwe',

    rents: 'Ubukode bwakiriwe', dists: 'Igabana', resh: 'Amateka y’ubwizigame',

    manage: 'Gucunga',
    rec_rent: 'Andika ubukode', rec_exp: 'Andika igikorwa cyatwaye amafaranga', man_res: 'Shyiraho ubwizigame', new_dist: 'Gabanya amafaranga',
    resetAll: 'Siba byose utangire kuri 0', property: 'Inyubako', general: 'Rusange (nta nyubako)',
    amount: 'Amafaranga (RWF)', date: 'Itariki', note: 'Icyo wibuka (si ngombwa)',
    category: 'Ubwoko', desc: 'Ibisobanuro (si ngombwa)',
    reserveNow: 'Ubwizigame buriho', reserveNew: 'Ubwizigame bushya bwose (RWF)',
    total: 'Amafaranga yose (RWF)', each: 'Buri wese muri 17 ahabwa',
    create: 'Emeza igabana', save: 'Bika', cancel: 'Reka', del: 'Siba',

    // Tax backlog
    taxTitle: 'Imisoro yirundanyije', taxPaid: 'Yishyuwe', taxLeft: 'Isigaye kwishyurwa',
    taxSet: 'Shyiraho imisoro yose yo kwishyura', taxTotal: 'Imisoro yose yo kwishyura (RWF)',
    taxNotSet: 'Ntirashyirwaho. Ubuyobozi bushyiraho imisoro yose yo kwishyura.',
    taxCheck: 'Iyi ni ukwishyura umusoro',

    // Login & database
    login: 'Injira', logout: 'Sohoka', password: 'Ijambo ry’ibanga',
    loginSub: 'Injira kugira ngo ukomeze', signingIn: 'Biraje kwinjira…',
    loginFailed: 'Izina cyangwa ijambo ry’ibanga si byo.',
    noProfile: 'Konti yawe ntiragira umwirondoro. Iyandikishe ukoresheje izina ryawe.',
    loading: 'Birimo gutegurwa…',
    loadError: 'Ntibishobotse gufata amakuru. Genzura interineti n’ububiko bw’amakuru.',
    saveError: 'Ntibyabitswe: ', notAllowed: 'Ntibyemewe, cyangwa nta cyahindutse.',

    // Sign-up
    iAm: 'Ndi', loginName: 'Izina', signupSub: 'Fungura konti yawe', createAccount: 'Fungura konti',
    noAccount: 'Nta konti ufite? Iyandikishe', haveAccount: 'Ufite konti? Injira', creating: 'Konti irimo gufungurwa…',
    nameNotInList: 'Iri zina ntiri ku rutonde rw’abantu 17. Reba uko ryanditse.',
    pwShort: 'Ijambo ry’ibanga rigomba kuba rifite nibura inyuguti 6.',
    nameTaken: 'Iri zina rifite konti.',
    alreadyReg: 'Iri zina rifite konti. Injira aho kwiyandikisha.',
    emailUnconfirmed: 'Kwemeza imeri biracyafunguye muri Supabase. Hagarika, ongera ugerageze.',
    rateLimit: 'Wagerageje kenshi. Tegereza gato wongere ugerageze.',
    signupOff: 'Kwiyandikisha byahagaritswe muri Supabase.',

    resetPw: 'Hindura ijambo ry’ibanga', pwFor: 'Umuntu', pwNew: 'Ijambo ry’ibanga rishya (nibura 6)',
    pwReset: 'Ijambo ry’ibanga ryahinduwe. Rimubwire.',

    // Report
    report: 'Raporo', rpTitle: 'Raporo y’uko amafaranga yagiye n’uko yaje', rpFrom: 'Guhera ku itariki',
    rpTo: 'Kugeza ku itariki', rpMake: 'Kora raporo ya Excel', rpPeriod: 'Igihe', rpType: 'Ubwoko',
    rpDesc: 'Ibisobanuro', rpIncome: 'Yinjiye', rpExpense: 'Yasohotse', rpRent: 'Ubukode', rpOther: 'Ibindi',
    rpTotalIncome: 'Yose yinjiye', rpTotalExpense: 'Yose yasohotse', rpRemainder: 'Asigaye',
    rpSheet: 'Imigendekere y’amafaranga',
    noRecords: 'Nta mafaranga yinjiye cyangwa yasohotse muri iki gihe.',
    badRange: 'Hitamo amatariki yombi; “guhera” ibanze “kugeza”.',
    reportDone: 'Raporo yabitswe.', reportError: 'Ntibyakozwe: ',

    warn: 'Arenze amafaranga ashobora kugabanywa.',
    made: 'Igabana ryakozwe.', okc: 'Murakoze, byemejwe.',
    saved: 'Byabitswe.', deleted: 'Byasibwe.', needAmount: 'Andika amafaranga arenze 0.',
    reserveWarn: 'Ubwizigame ntibushobora kurenga amafaranga ahari.',
    confirmDel: 'Wasiba iyi nyandiko? Bizahindura amafaranga ari kuri konti.',
    resetConfirm: 'Ibi bisiba amakuru YOSE ya buri wese. Andika ERASE kugira ngo wemeze.',
    resetDone: 'Byose byasibwe.',

    lang: 'Ururimi', ben: 'Umugenerwabikorwa', mgt: 'Ubuyobozi'
  }
};
