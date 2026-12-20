/**
 * Cosa notificare e quando — funzioni pure, senza moduli nativi (testate in
 * test/notificationPlan.test.mjs).
 *
 * INVARIANTE — vedi CLAUDE.md "Regole intoccabili": ogni valore è la media delle
 * fonti che hanno il dato, e il testo dice sempre su quante fonti si basa.
 * Testi anti-claim: "media di N fonti", mai "previsione nostra" o "allerta".
 */
import { buildAggregateDays, buildAggregateHourly, toUtcEpoch, hourKey } from './weatherAggregator.js';

const MORNING_HOUR = 7;
const RAIN_THRESHOLD = 60; // probabilità % media
const LEAD_MS = 60 * 60 * 1000;
const QUIET_FROM = 22;
const QUIET_TO = 7;

const PROVIDER_KEYS = [
  'openMeteo', 'openWeather', 'weatherApi', 'metNorway',
  'brightsky', 'visualCrossing', 'sevenTimer', 'tomorrowIo',
];

const pad = n => String(n).padStart(2, '0');
const stamp = d => `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
const sources = n => (n === 1 ? '1 fonte' : `${n} fonti`);

/** Fonti che hanno la probabilità di pioggia per quell'ora. */
const countRainSources = (weather, key, offset) => PROVIDER_KEYS.filter(k =>
  weather[k]?.hourly?.some(h => h.precipProb != null && hourKey(h.time, offset) === key)
).length;

/** Riepilogo alle 7:00 dei prossimi due giorni non ancora passati. */
function morningNotifications(weather, city, now) {
  const out = [];
  for (const day of buildAggregateDays(weather)) {
    if (out.length === 2) break;
    const [y, m, d] = String(day.date).slice(0, 10).split('-').map(Number);
    const date = new Date(y, m - 1, d, MORNING_HOUR, 0, 0);
    if (!(date > now) || day.tempMax == null || day.tempMin == null || !day.providerCount) continue;
    const likelyRain = day.precipProbability >= RAIN_THRESHOLD;
    const rain = day.precipProbability != null ? ` · pioggia fino al ${Math.round(day.precipProbability)}%` : '';
    out.push({
      id: `morning-${day.date}`,
      date,
      title: `${city.name} oggi: ${day.tempMin}° → ${day.tempMax}°${likelyRain ? ', pioggia probabile ☔' : ''}`,
      body: `Media di ${sources(day.providerCount)}${rain} · agg. ${stamp(now)}`,
    });
  }
  return out;
}

/** Un solo avviso: la prima ora, nelle prossime 24, in cui inizia la pioggia. */
function rainNotification(weather, city, now) {
  const offset = weather.utcOffsetSeconds ?? 0;
  const hours = buildAggregateHourly(weather);
  for (let i = 1; i < hours.length; i++) {
    const h = hours[i];
    const at = toUtcEpoch(h.time, offset);
    if (at <= now.getTime()) continue;
    if (at > now.getTime() + 24 * LEAD_MS) break;
    if (!(h.precipProb >= RAIN_THRESHOLD) || hours[i - 1].precipProb >= RAIN_THRESHOLD) continue;
    const date = new Date(at - LEAD_MS);
    const quiet = date.getHours() >= QUIET_FROM || date.getHours() < QUIET_TO;
    const n = countRainSources(weather, hourKey(h.time, offset), offset);
    if (date <= now || quiet || !n) continue;
    const cityHour = hourKey(h.time, offset).slice(11, 13);
    return [{
      id: 'rain',
      date,
      title: `${city.name}: porta l'ombrello, pioggia dalle ${cityHour}:00 ☔`,
      body: `Media di ${sources(n)} · probabilità ${Math.round(h.precipProb)}% · agg. ${stamp(now)}`,
    }];
  }
  return [];
}

/** Senza rete fetchAll ritorna un oggetto vuoto invece di fallire. */
export const hasForecast = weather => PROVIDER_KEYS.some(
  k => weather?.[k]?.daily?.length || weather?.[k]?.hourly?.length
);

export function buildNotificationPlan({ weather, city, prefs, now = new Date() }) {
  if (!weather || !city?.name) return [];
  return [
    ...(prefs?.morning ? morningNotifications(weather, city, now) : []),
    ...(prefs?.rain ? rainNotification(weather, city, now) : []),
  ];
}
