// Turns a plain message into an order. Simple rules, no AI service: see the note in index.html.
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const KINDS = { rose: /\broses?\b/, lily: /\b(lily|lilies|lillies)\b/, tulip: /\btulips?\b/, anemone: /\banemones?\b/, gerbera: /\b(gerberas?|daisy|daisies)\b/, billy: /\bbilly buttons?\b/ };
const COLOURS = { pink: /\bpinks?\b/, white: /\b(white|cream|ivory)\b/, yellow: /\b(yellow|sunny|gold|golden)\b/, red: /\breds?\b/, purple: /\b(purple|lilac|violet|lavender)\b/ };
const OCC = [[/birthday|b-?day/, 'Birthday'], [/anniversar/, 'Anniversary'], [/wedding/, 'Wedding'], [/sorry|apolog/, 'Apology'], [/thank/, 'Thank you'], [/get well|hospital|surgery/, 'Get well'], [/new baby|newborn|baby (girl|boy)/, 'New baby'], [/funeral|sympath|condolence|passed away/, 'Sympathy'], [/new home|housewarming|moved/, 'New home'], [/congrat|graduat|promotion/, 'Congratulations'], [/valentine/, "Valentine's"]];
const PRICE = /(?:€|£|\$|\beur(?:o|os)?\b)\s*(\d{2,3})\b|\b(\d{2,3})\s*(?:€|£|\$|eur(?:o|os)?\b|pounds?\b|quid\b|bucks\b)|\b(?:around|about|budget(?: is| of)?|up to|max(?:imum)?|under)\s+(\d{2,3})\b/;
export function parse(raw, now = new Date()) {
  const t = raw.toLowerCase().replace(/[’]/g, "'"), o = { raw: raw.trim(), avoid: [], only: [], tones: [] };
  const m = t.match(PRICE); if (m) o.budget = Math.min(90, Math.max(10, +(m[1] || m[2] || m[3])));
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate()); let hit = false;
  const md = t.match(/\b(\d{1,2})(?:st|nd|rd|th)?(?: of)? (jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/) || (x => x && [x[0], x[2], x[1]])(t.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* (\d{1,2})(?:st|nd|rd|th)?\b/));
  const wd = DAYS.findIndex(x => new RegExp('\\b' + x + '\\b').test(t));
  if (md && +md[1] <= 31) { const e = new Date(d.getFullYear(), MON.indexOf(md[2]), +md[1]); if (e < d) e.setFullYear(e.getFullYear() + 1); d.setTime(+e); hit = true; }
  else if (/\btomorrow\b/.test(t)) { d.setDate(d.getDate() + 1); hit = true; }
  else if (/\b(today|tonight|this (morning|afternoon|evening))\b/.test(t)) hit = true;
  else if (wd >= 0) { d.setDate(d.getDate() + ((wd - d.getDay() + 7) % 7 || 7)); hit = true; }
  if (hit) o.day = d;
  const h = t.match(/\b(?:by|before|at|around|after)\s+(\d{1,2})(?::(\d\d))?\s*(am|pm)\b/) || t.match(/\b(?:by|before|at|after)\s+(\d{1,2}):(\d\d)\b/); if (h) o.time = h[0].replace(/\s+(am|pm)/, '$1'); else { const w = t.match(/\b(morning|afternoon|evening|noon)\b/); if (w) o.time = w[1]; }
  // what to leave out: everything named after no / without / allergic to, up to the next stop
  const no = [...t.matchAll(/\b(?:no|not|without|allergic to|hates?|avoid|except|don't (?:want|like)|doesn't like)\b([^.!?;]*?)(?=[.!?;]|,? but\b|$)/g)].map(x => x[1].split(/,? (?:around|for|by|please|budget|deliver)/)[0]).join(' | ');
  for (const k in KINDS) if (KINDS[k].test(no)) o.avoid.push(k); else if (KINDS[k].test(t)) o.only.push(k);
  const noC = c => COLOURS[c].test(no); o.tones = Object.keys(COLOURS).filter(c => COLOURS[c].test(t) && !noC(c));
  for (const [r, n] of OCC) if (r.test(t)) { o.occasion = n; break; }
  const who = (t.match(/\bfor (?:my|our) (?!(?:wedding|anniversary|birthday|home|house|office|party|new)\b)([a-z]+(?: [a-z]+)?)/) || t.match(/\bfor (mum|mom|mother|dad|father|grandma|gran|nana)\b/)); if (who) { const w = who[1].split(' '), stop = /^(on|around|about|by|who|and|this|next|tomorrow|today|at|in|with|please|birthday|is|for)$/; const n = w.filter((x, i) => !(i && stop.test(x)) && x !== 'birthday')[0]; if (n) o.who = n.replace(/'s$/, ''); }
  if (!o.who) { const w = t.match(/\bmy ([a-z]+)'s (?:birthday|b-?day|wedding|anniversary)/); if (w) o.who = w[1]; }
  if (/\b(pick ?up|collect|pick (?:it|them) up|come by)\b/.test(t)) o.way = 'Pick up'; else if (/\bdeliver|\bsend (?:it|them)\b/.test(t)) o.way = 'Delivery';
  const ad = raw.match(/\b(?:to|at)\s+(\d+[a-z]?\s+[A-Z][\w']+(?:\s+[A-Z][\w']+)*)/) || raw.match(/\b(?:to|at)\s+([A-Z][\w']+(?:\s+[A-Z][\w']+)*\s+\d+[a-z]?)\b/); if (ad) { o.address = ad[1]; o.way ||= 'Delivery'; }
  const card = raw.match(/card[^"“]*["“]([^"”]+)["”]/i); if (card) o.card = card[1];
  o.ask = []; if (!o.budget) o.ask.push('budget'); if (!o.day) o.ask.push('day'); if (o.way !== 'Pick up' && !o.address) o.ask.push('address');
  return o;
}
export const dayName = d => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
export function reply(o) {
  const q = { budget: 'How much would you like to spend?', day: 'Which day do you need it?', address: o.way === 'Delivery' ? 'Where should we deliver it?' : 'Should we deliver it, or will you pick it up?' };
  const what = `${o.budget ? '€' + o.budget + ' ' : ''}${o.occasion ? o.occasion.toLowerCase() + ' ' : ''}bouquet`;
  return `Thank you! We have noted ${/^(€8|[aeiou])/.test(what) ? 'an' : 'a'} ${what}${o.day ? ' for ' + dayName(o.day) : ''}.${o.ask.length ? ' ' + o.ask.map(k => q[k]).join(' ') : ' We will send a photo when it is ready.'}`;
}
