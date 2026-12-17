/* Translations: English (en) and Kinyarwanda (rw) */
const TRANSLATIONS = {
  en: {
    // categories, corrections and history
    taxes: 'Taxes', otherCosts: 'Other costs', unsorted: 'Not sorted yet', chooseCategory: 'Choose a category',
    cats: {
      'Income tax': 'Income tax', 'Property tax': 'Property tax', 'Trading tax': 'Trading tax', 'Patante': 'Patante',
      'Debt tax': 'Debt tax', 'Legal fees': 'Legal fees', 'EBM': 'EBM', 'Bank charges': 'Bank charges', 'Repairs': 'Repairs'
    },
    edit: 'Edit', void: 'Void', voided: 'Voided', corrected: 'Corrected', reasonLabel: 'Reason',
    needReason: 'Please give a reason.', saveAsk: 'Save this?',
    voidTitle: 'Void this record',
    voidHelp: 'It stays in the list, greyed out, and is left out of the totals. Please say why.',
    voidedDone: 'Voided.', historyTitle: 'What changed', needWhole: 'Enter a whole number of RWF.',
    // Navigation & header
    overview: 'Overview', money: 'Money', expenses: 'Expenses', history: 'History',
    sub: 'Property Management',

    // Overview
    share: 'My share', received: 'Received so far', waiting: 'Waiting for you',
    bank: 'Bank balance', reserved: 'Reserve (what is left)',
    rent: 'Income', spent: 'Expenses', dist: 'Distributed', res: 'Reserves',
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
    rents: 'Rent records', dists: 'Distributions',

    // Management menu & forms
    manage: 'Manage',
    rec_rent: 'Record income', rec_exp: 'Record expense', new_dist: 'Create distribution',
    property: 'Property', general: 'General',
    amount: 'Amount (RWF)', date: 'Date', note: 'Note (optional)',
    category: 'Category', desc: 'Description (optional)',
    total: 'Total amount (RWF)', each: 'Each of 17 receives',
    create: 'Confirm distribution', save: 'Save', cancel: 'Cancel', del: 'Delete',

    // Tax backlog
    taxTitle: 'Tax backlog', taxPaid: 'Paid', taxLeft: 'Left to pay',
    taxNotSet: 'Not set yet.',

    // Login & database
    login: 'Log in', logout: 'Log out', password: 'Password',
    loginSub: 'Sign in to continue', signingIn: 'Signing in…',
    loginFailed: 'Wrong name or password.',
    noProfile: 'This account has no profile yet. Use Sign up with your name.',
    loading: 'Loading…',
    loadError: 'Could not load the data. Check your connection and the database setup.',
    saveError: 'Could not save: ',
     notAllowed: 'Not allowed, or nothing changed.',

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
    confirmDel: 'Delete this record? This changes the balance.',

    // Settings menu
    lang: 'Language', ben: 'Beneficiary', mgt: 'Management'
  },

  rw: {
    // categories, corrections and history
    taxes: 'Imisoro', otherCosts: 'Andi mafaranga yakoreshejwe', unsorted: 'Bitaratondekwa', chooseCategory: 'Hitamo ubwoko',
    cats: {
      'Income tax': 'Umusoro ku musaruro', 'Property tax': 'Umusoro ku mutungo', 'Trading tax': 'Umusoro w’ubucuruzi',
      'Patante': 'Patante', 'Debt tax': 'Umwenda w’imisoro', 'Legal fees': 'Amafaranga y’amategeko', 'EBM': 'EBM',
      'Bank charges': 'Amafaranga ya banki', 'Repairs': 'Gusana'
    },
    edit: 'Hindura', void: 'Kuraho', voided: 'Yakuweho', corrected: 'Yahinduwe', reasonLabel: 'Impamvu',
    needReason: 'Andika impamvu.', saveAsk: 'Wabika iyi nyandiko?',
    voidTitle: 'Kuraho iyi nyandiko',
    voidHelp: 'Izakomeza kugaragara mu rutonde ariko ntizibarwa mu mibare. Andika impamvu.',
    voidedDone: 'Yakuweho.', historyTitle: 'Ibyahindutse', needWhole: 'Andika umubare wuzuye w’amafaranga (RWF).',
    overview: 'Incamake', money: 'Amafaranga', expenses: 'Ibyakoreshejwe', history: 'Amateka',
    sub: 'Imicungire y’Imitungo',

    share: 'Umugabane wanjye', received: 'Maze kubona', waiting: 'Agutegereje',
    bank: 'Amafaranga ari kuri konti', reserved: 'Ubwizigame (ibisigaye)',
    rent: 'Amafaranga yinjiye', spent: 'Ibyakoreshejwe', dist: 'Yagabanyijwe', res: 'Ubwizigame',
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

    rents: 'Ubukode bwakiriwe', dists: 'Igabana',

    manage: 'Gucunga',
    rec_rent: 'Andika amafaranga yinjiye', rec_exp: 'Andika igikorwa cyatwaye amafaranga', new_dist: 'Gabanya amafaranga',
    property: 'Inyubako', general: 'Rusange',
    amount: 'Amafaranga (RWF)', date: 'Itariki', note: 'Icyo wibuka (si ngombwa)',
    category: 'Ubwoko', desc: 'Ibisobanuro (si ngombwa)',
    total: 'Amafaranga yose (RWF)', each: 'Buri wese muri 17 ahabwa',
    create: 'Emeza igabana', save: 'Bika', cancel: 'Reka', del: 'Siba',

    // Tax backlog
    taxTitle: 'Imisoro yirundanyije', taxPaid: 'Yishyuwe', taxLeft: 'Isigaye kwishyurwa',
    taxNotSet: 'Ntirashyirwaho.',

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
    confirmDel: 'Wasiba iyi nyandiko? Bizahindura amafaranga ari kuri konti.',

    lang: 'Ururimi', ben: 'Umugenerwabikorwa', mgt: 'Ubuyobozi'
  }
};
