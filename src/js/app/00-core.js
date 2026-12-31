const $ = (s, el) => (el || document).querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const parseNum = v => { const x = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(x) ? null : x; };
const byDate = (a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
const newId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function todayIso() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function fmt1(x) { return (Math.round(x * 10) / 10).toFixed(1); }
function signed(x, digits) { const v = x.toFixed(digits == null ? 1 : digits); return (x > 0 ? '+' : x < 0 ? '−' : '±') + v.replace('-', ''); }

const UNIT_SUFFIX = { db: ' each', carry: '/hand' };
const PLATE_SET = { kg: [25, 20, 15, 10, 5, 2.5, 1.25], lb: [45, 35, 25, 10, 5, 2.5] };
const LS_MEMBER = 'recomp-profile-v1';
// Drafts saved by earlier versions (weights filled in automatically, no reps) carry no version mark and are ignored.

const state = {
  user: null, role: null, mode: 'loading', readonly: false, uid: null,
  profile: null, sessions: {}, body: {},
  view: 'log', day: null, dayManual: false, date: todayIso(), dateManual: false, today: todayIso(), progressEx: null, progressGroup: 'all', loaded: {},
};
const ui = { active: {}, expanded: {}, editEx: null, openDays: {}, goalOpen: false, swapNotes: {}, focusName: false, barOpen: {}, padOpen: {}, appOpen: false, howOpen: false, helpOpen: false, pendingFocus: null, more: {}, fId: null, wrap: false, remOpen: false, focus: false, fIdx: 0, finished: false, flash: '', authPage: 'start', authBusy: false, migrated: false };
let db = null;
let R = { days: PLAN, ex: EXERCISES, retired: [] };
let G = OWNER_GOAL;
let logSig = '', logStale = false, loadTimer = null;
