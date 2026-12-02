// Day Planner — home-screen widget for the free Scriptable app (iPhone).
// Shows the next prayer, when the last third of the night begins, Friday's last hour,
// a Monday/Thursday fasting reminder, and a short dhikr for the time of day.
//
// Set your location: edit the line below, or long-press the widget → Edit Widget →
// Parameter, and type:  latitude,longitude,method,school   e.g.  30.0444,31.2357,5,0
// Methods (AlAdhan): 1 Karachi · 2 ISNA · 3 MWL · 4 Umm al-Qura · 5 Egypt · 8 Gulf · 9 Kuwait
// 10 Qatar · 11 Singapore · 12 France · 13 Turkey · 16 Dubai · 20 Indonesia · 21 Morocco · 23 Jordan
// School: 0 standard Asr, 1 Hanafi Asr.
const DEFAULT = { lat: 30.0444, lng: 31.2357, method: 5, school: 0 }; // Cairo

const [pLat, pLng, pMethod, pSchool] = (args.widgetParameter || '').split(',').map(s => s.trim());
const lat = +pLat || DEFAULT.lat, lng = +pLng || DEFAULT.lng;
const method = pMethod !== undefined && pMethod !== '' ? +pMethod : DEFAULT.method;
const school = pSchool !== undefined && pSchool !== '' ? +pSchool : DEFAULT.school;

const pad = n => String(n).padStart(2, '0');
const NAMES = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
const fm = FileManager.local(), cacheDir = fm.joinPath(fm.cacheDirectory(), 'day-planner');
if (!fm.fileExists(cacheDir)) fm.createDirectory(cacheDir);

async function timings(d) {
  const key = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${lat}_${lng}_${method}_${school}`;
  const file = fm.joinPath(cacheDir, key + '.json');
  let t;
  if (fm.fileExists(file)) t = JSON.parse(fm.readString(file));
  else {
    const url = `https://api.aladhan.com/v1/timings/${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}` +
      `?latitude=${lat}&longitude=${lng}&method=${method}&school=${school}`;
    t = (await new Request(url).loadJSON()).data.timings;
    fm.writeString(file, JSON.stringify(t));
  }
  const out = {};
  for (const n of NAMES) {
    const [h, m] = String(t[n]).slice(0, 5).split(':').map(Number);
    out[n] = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m);
  }
  return out;
}

const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const yday = new Date(today.getTime() - 864e5), tmrw = new Date(today.getTime() + 864e5);
const [Y, T, N] = await Promise.all([timings(yday), timings(today), timings(tmrw)]);

// Next prayer (Sunrise shown as a marker, not a prayer)
const order = [...NAMES.map(n => [n, T[n]]), ['Fajr', N.Fajr]];
const [nextName, nextAt] = order.find(([, d]) => d > now);
const label = (n, d) => (n === 'Dhuhr' && d.getDay() === 5) ? 'Jumuʿah' : n;

// Last third of the night
const [mg, fj] = now < T.Fajr ? [Y.Maghrib, T.Fajr] : [T.Maghrib, N.Fajr];
const lastThird = new Date(fj - (fj - mg) / 3);
const inLastThird = now >= lastThird && now < fj;

// Time of day → colours and dhikr
const phase = (now < T.Fajr || now >= T.Isha) ? 'night'
  : now < new Date(T.Sunrise.getTime() + 3 * 36e5) ? 'morning' : now < T.Asr ? 'day' : 'evening';
const SKY = { night: ['#0d1733', '#2a3866'], morning: ['#9fc0e4', '#f3d3bf'], day: ['#6fb2ea', '#cfe6f8'], evening: ['#7e78ad', '#e6b48f'] };
const INK = phase === 'night' ? Color.white() : new Color('#1c2a3a');
const DHIKR = {
  morning: ['أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ', 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ'],
  day: ['أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ'],
  evening: ['أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ', 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ'],
  night: ['بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', 'سُبْحَانَ اللَّهِ • الْحَمْدُ لِلَّهِ • اللَّهُ أَكْبَرُ']
};
const dhikr = DHIKR[phase][now.getHours() % DHIKR[phase].length];

// Special note
let note = `Last third of the night begins ${fmt(lastThird)}`;
if (inLastThird) note = 'Last third of the night — Allah descends; make duʿa';
else if (today.getDay() === 5 && now >= new Date(T.Maghrib - 36e5) && now < T.Maghrib) note = 'Last hour of Friday — duʿa is answered';
else if ((today.getDay() === 0 || today.getDay() === 3) && now >= T.Asr) note = `Tomorrow is ${today.getDay() === 0 ? 'Monday' : 'Thursday'} — a Sunnah fast`;

function fmt(d) { return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }
function until(d) { const m = Math.max(0, Math.round((d - now) / 6e4)), h = Math.floor(m / 60); return h ? `${h} h ${m % 60} min` : `${m} min`; }

// Build the widget
const w = new ListWidget();
const g = new LinearGradient(); g.colors = SKY[phase].map(c => new Color(c)); g.locations = [0, 1]; w.backgroundGradient = g;
w.setPadding(14, 16, 14, 16);
const fam = config.widgetFamily || 'medium';

const head = w.addText(label(nextName, nextAt).toUpperCase()); head.font = Font.semiboldSystemFont(12); head.textColor = INK; head.textOpacity = 0.8;
const time = w.addText(fmt(nextAt)); time.font = Font.boldRoundedSystemFont(fam === 'small' ? 28 : 32); time.textColor = INK;
const inT = w.addText('in ' + until(nextAt)); inT.font = Font.systemFont(13); inT.textColor = INK; inT.textOpacity = 0.85;
w.addSpacer();
const n = w.addText(note); n.font = Font.mediumSystemFont(fam === 'small' ? 11 : 13); n.textColor = INK; n.lineLimit = 2;
if (fam !== 'small') {
  w.addSpacer(6);
  const a = w.addText(dhikr); a.font = new Font('GeezaPro', 15); a.textColor = INK; a.rightAlignText(); a.lineLimit = 1; a.minimumScaleFactor = 0.7;
}
w.refreshAfterDate = new Date(Math.min(nextAt.getTime() + 60e3, now.getTime() + 15 * 60e3));

if (config.runsInWidget) Script.setWidget(w); else await w.presentMedium();
Script.complete();
