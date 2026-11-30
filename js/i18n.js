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
    howTitle: 'How the balance works',
    paidOut: 'Paid out to beneficiaries',
    promised: 'Promised, not yet sent',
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

    // Messages
    warn: 'More than the money available to distribute.',
    made: 'Distribution created.', okc: 'Thank you, receipt confirmed.',
    saved: 'Saved.', deleted: 'Deleted.', needAmount: 'Enter an amount above 0.',
    reserveWarn: 'The reserve cannot be more than the money available.',
    confirmDel: 'Delete this record? This changes the balance.',
    resetConfirm: 'Erase everything and start again from 0? This cannot be undone.',
    resetDone: 'All data erased.',

    // Settings menu
    lang: 'Language', role: 'View as', ben: 'Beneficiary', mgt: 'Management'
  },

  rw: {
    overview: 'Incamake', money: 'Amafaranga', expenses: 'Ibyakoreshejwe', history: 'Amateka',
    sub: 'Imicungire y’Imitungo',

    share: 'Umugabane wanjye', received: 'Maze kubona', waiting: 'Agutegereje',
    bank: 'Amafaranga ari kuri konti', reserved: 'Ubwizigame', free: 'Atari ubwizigame',
    rent: 'Ubukode bwakiriwe', spent: 'Ibyakoreshejwe', dist: 'Yagabanyijwe', res: 'Ubwizigame',
    recent: 'Ibyakozwe vuba', all: 'Reba byose', nothing: 'Nta kintu kiranditswe.',

    howTitle: 'Uko amafaranga abarwa',
    paidOut: 'Yahawe abagenerwabikorwa',
    promised: 'Yemejwe ariko ntiyoherezwa',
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

    warn: 'Arenze amafaranga ashobora kugabanywa.',
    made: 'Igabana ryakozwe.', okc: 'Murakoze, byemejwe.',
    saved: 'Byabitswe.', deleted: 'Byasibwe.', needAmount: 'Andika amafaranga arenze 0.',
    reserveWarn: 'Ubwizigame ntibushobora kurenga amafaranga ahari.',
    confirmDel: 'Wasiba iyi nyandiko? Bizahindura amafaranga ari kuri konti.',
    resetConfirm: 'Wasiba byose ugatangira kuri 0? Ntibishobora gusubizwa.',
    resetDone: 'Byose byasibwe.',

    lang: 'Ururimi', role: 'Reba nka', ben: 'Umugenerwabikorwa', mgt: 'Ubuyobozi'
  }
};
