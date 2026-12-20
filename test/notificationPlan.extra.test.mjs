import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildNotificationPlan, hasForecast } from '../src/services/notificationPlan.js';

const DATE = '2099-07-01';
const hour = (h, precipProb, date = DATE) => ({
  time: `${date}T${String(h).padStart(2, '0')}:00`, temp: 20, humidity: 50, precipProb,
  windspeed: 10, icon: 'weather-sunny', description: 'Sereno',
});
const day = (date = DATE, overrides = {}) => ({
  date, tempMax: 25, tempMin: 15, precipProbability: 80, precipitation: 2,
  uvIndex: 4, icon: 'weather-rainy', description: 'Pioggia', ...overrides,
});
const makeWeather = ({
  daily = [day()],
  hourly = [], // senza serie oraria i valori del giorno vengono dai campi daily
  providers = ['openMeteo', 'openWeather'],
} = {}) => {
  const result = { utcOffsetSeconds: 0 };
  for (const provider of providers) result[provider] = { hourly, daily };
  return result;
};
const city = { name: 'Roma' };
const morningNow = new Date(2099, 6, 1, 6, 0);
const rainNow = new Date(Date.UTC(2099, 6, 1, 9, 0));

test('mattino: titolo con pioggia probabile alla soglia e senza sotto la soglia', () => {
  const high = buildNotificationPlan({
    weather: makeWeather({ daily: [day(DATE, { precipProbability: 60 })] }),
    city,
    prefs: { morning: true },
    now: morningNow,
  });
  assert.equal(high.length, 1);
  assert.match(high[0].title, /pioggia probabile ☔/);

  const low = buildNotificationPlan({
    weather: makeWeather({ daily: [day(DATE, { precipProbability: 59 })] }),
    city,
    prefs: { morning: true },
    now: morningNow,
  });
  assert.equal(low.length, 1);
  assert.doesNotMatch(low[0].title, /pioggia probabile/);
});

test('mattino: corpo con probabilità arrotondata e singolare per una sola fonte', () => {
  const plan = buildNotificationPlan({
    weather: makeWeather({
      daily: [day(DATE, { precipProbability: 66.6 })],
      providers: ['openMeteo'],
    }),
    city,
    prefs: { morning: true },
    now: morningNow,
  });
  assert.equal(plan.length, 1);
  assert.match(plan[0].body, /^Media di 1 fonte · pioggia fino al 67%/);
});

test('mattino: massimo due giorni anche con quattro giorni nei dati', () => {
  const plan = buildNotificationPlan({
    weather: makeWeather({
      daily: [
        day('2099-07-01'),
        day('2099-07-02'),
        day('2099-07-03'),
        day('2099-07-04'),
      ],
    }),
    city,
    prefs: { morning: true },
    now: morningNow,
  });
  assert.equal(plan.length, 2);
});

test('mattino: nessun dato giornaliero (solo oggetto base): nessuna notifica', () => {
  const plan = buildNotificationPlan({
    weather: { utcOffsetSeconds: 0 },
    city,
    prefs: { morning: true },
    now: morningNow,
  });
  assert.deepEqual(plan, []);
});

test('mattino: temperatura mancante in tutte le fonti: giorno saltato, non "0°"', () => {
  const plan = buildNotificationPlan({
    weather: makeWeather({ daily: [day(DATE, { tempMax: null, tempMin: null })] }),
    city,
    prefs: { morning: true },
    now: morningNow,
  });
  assert.deepEqual(plan, []);
});

test('mattino: giorno già passato saltato', () => {
  const plan = buildNotificationPlan({
    weather: makeWeather({ daily: [day('2099-06-30')] }),
    city,
    prefs: { morning: true },
    now: morningNow,
  });
  assert.deepEqual(plan, []);
});

test('città senza name: nessuna notifica', () => {
  for (const invalidCity of [{}, { name: '' }]) {
    assert.deepEqual(buildNotificationPlan({
      weather: makeWeather(),
      city: invalidCity,
      prefs: { morning: true, rain: true },
      now: morningNow,
    }), []);
  }
});

test('pioggia già in corso: tutte le ore oltre soglia, nessuna notifica', () => {
  const plan = buildNotificationPlan({
    weather: makeWeather({
      daily: [],
      hourly: [hour(10, 70), hour(11, 80), hour(12, 90)],
    }),
    city,
    prefs: { rain: true },
    now: rainNow,
  });
  assert.deepEqual(plan, []);
});

test('pioggia oltre 24 ore da now: nessuna notifica', () => {
  const plan = buildNotificationPlan({
    weather: makeWeather({
      daily: [],
      hourly: [
        hour(10, 10),
        hour(11, 10),
        hour(12, 70, '2099-07-02'),
      ],
    }),
    city,
    prefs: { rain: true },
    now: rainNow,
  });
  assert.deepEqual(plan, []);
});

test('hasForecast: daily o hourly bastano; oggetto vuoto e undefined no', () => {
  assert.equal(hasForecast({ openMeteo: { daily: [day()], hourly: [] } }), true);
  assert.equal(hasForecast({ openWeather: { daily: [], hourly: [hour(10, 10)] } }), true);
  assert.equal(hasForecast({}), false);
  assert.equal(hasForecast(undefined), false);
});