import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildNotificationPlan, hasForecast } from '../src/services/notificationPlan.js';

const DATE = '2099-07-01';
const hour = (h, precipProb) => ({
  time: `${DATE}T${String(h).padStart(2, '0')}:00`, temp: 20, humidity: 50, precipProb,
  windspeed: 10, icon: 'weather-sunny', description: 'Sereno',
});
const day = { date: DATE, tempMax: 25, tempMin: 15, precipProbability: 80, precipitation: 2, uvIndex: 4, icon: 'weather-rainy', description: 'Pioggia' };
const weather = {
  utcOffsetSeconds: 0,
  openMeteo: { hourly: [hour(10, 10), hour(11, 10), hour(12, 70), hour(13, 80)], daily: [day] },
  openWeather: { hourly: [hour(10, 20), hour(11, 20), hour(12, 90), hour(13, 80)], daily: [day] },
};
const city = { name: 'Roma' };
const now = new Date(Date.UTC(2099, 6, 1, 9, 0));

test('avvisi spenti o dati mancanti: nessuna notifica', () => {
  assert.deepEqual(buildNotificationPlan({ weather, city, prefs: { morning: false, rain: false }, now }), []);
  assert.deepEqual(buildNotificationPlan({ weather: null, city, prefs: { morning: true, rain: true }, now }), []);
});

test("pioggia: un solo avviso un'ora prima, con media e numero di fonti", () => {
  const plan = buildNotificationPlan({ weather, city, prefs: { rain: true }, now });
  // Le ore di silenzio dipendono dal fuso del computer che esegue il test.
  const lead = new Date(Date.UTC(2099, 6, 1, 11, 0));
  if (lead.getHours() >= 22 || lead.getHours() < 7) return assert.equal(plan.length, 0);
  assert.equal(plan.length, 1);
  assert.equal(plan[0].date.getTime(), lead.getTime());
  assert.match(plan[0].title, /dalle 12:00/);
  assert.match(plan[0].body, /Media di 2 fonti · probabilità 80%/);
});

test('riepilogo del mattino: alle 7, con numero di fonti', () => {
  const plan = buildNotificationPlan({ weather, city, prefs: { morning: true }, now: new Date(2099, 6, 1, 6, 0) });
  assert.equal(plan.length, 1);
  assert.equal(plan[0].date.getHours(), 7);
  assert.match(plan[0].title, /oggi: \d+° → \d+°/);
  assert.match(plan[0].body, /^Media di 2 fonti/);
});

test('risposta vuota (senza rete): non va riprogrammato nulla', () => {
  assert.equal(hasForecast({ openMeteo: null, consensus: null }), false);
  assert.equal(hasForecast(weather), true);
});
