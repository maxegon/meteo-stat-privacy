// Test dell'INVARIANTE media + contatore (vedi CLAUDE.md "Regole intoccabili").
// Esecuzione: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAggregateHourly,
  buildAggregateDays,
  buildAggregateData,
} from '../src/services/weatherAggregator.js';

// Date lontane nel futuro: lo slot "ora corrente" non coincide mai con i dati
// di prova, quindi i risultati non dipendono da quando girano i test.
const D1 = '2099-07-01';
const D2 = '2099-07-02';

const hour = (time, temp, extra = {}) => ({
  time, temp, humidity: 50, precipProb: 10, windspeed: 10,
  icon: 'weather-sunny', description: 'Sereno', ...extra,
});
const day = (date, tempMax, tempMin, extra = {}) => ({
  date, tempMax, tempMin, precipProbability: 20, precipitation: 0, uvIndex: 4,
  icon: 'weather-sunny', description: 'Sereno', ...extra,
});

// ─── buildAggregateHourly ────────────────────────────────────────────────────

test('orario: è la media dei provider, non il valore di Open-Meteo', () => {
  const [h] = buildAggregateHourly({
    openMeteo:   { hourly: [hour(`${D1}T12:00`, 20, { humidity: 40, precipProb: 10, windspeed: 6 })] },
    weatherApi:  { hourly: [hour(`${D1}T12:00`, 23, { humidity: 50, precipProb: 20, windspeed: 9 })] },
    openWeather: { hourly: [hour(`${D1}T12:00:00Z`, 26, { humidity: 60, precipProb: 60, windspeed: 15 })] },
  });
  assert.equal(h.temp, 23);
  assert.equal(h.humidity, 50);
  assert.equal(h.precipProb, 30);
  assert.equal(h.windspeed, 10);
});

test("orario: chi non ha quell'ora non entra nella media", () => {
  const hours = buildAggregateHourly({
    openMeteo:  { hourly: [hour(`${D1}T12:00`, 20), hour(`${D1}T13:00`, 21)] },
    weatherApi: { hourly: [hour(`${D1}T12:00`, 30)] },
  });
  assert.equal(hours[0].temp, 25);
  assert.equal(hours[1].temp, 21);
});

test('orario: un campo mancante non abbassa la media', () => {
  const [h] = buildAggregateHourly({
    openMeteo:  { hourly: [hour(`${D1}T12:00`, 20)] },
    weatherApi: { hourly: [hour(`${D1}T12:00`, null)] },
    metNorway:  { hourly: [hour(`${D1}T12:00`, 30)] },
  });
  assert.equal(h.temp, 25);
});

test('orario: timestamp UTC e locali della stessa ora reale vengono uniti', () => {
  // Offset +2h: le 10:00Z sono le 12:00 locali.
  const hours = buildAggregateHourly({
    utcOffsetSeconds: 7200,
    openMeteo:   { hourly: [hour(`${D1}T12:00`, 20)] },
    openWeather: { hourly: [hour(`${D1}T10:00:00Z`, 30)] },
  });
  assert.equal(hours.length, 1);
  assert.equal(hours[0].temp, 25);
});

test('orario: senza Open-Meteo la media usa gli altri provider', () => {
  const hours = buildAggregateHourly({
    weatherApi: { hourly: [hour(`${D1}T12:00`, 20), hour(`${D1}T13:00`, 22)] },
    metNorway:  { hourly: [hour(`${D1}T12:00`, 24)] },
  });
  assert.deepEqual(hours.map(h => h.temp), [22, 22]);
});

test('orario: i mm di pioggia sono la media di chi li fornisce', () => {
  const [h] = buildAggregateHourly({
    openMeteo: { hourly: [hour(`${D1}T12:00`, 20)] },
    metNorway: { hourly: [hour(`${D1}T12:00`, 20, { precipitation: 1 })] },
    brightsky: { hourly: [hour(`${D1}T12:00`, 20, { precipitation: 3 })] },
  });
  assert.equal(h.precipMm, 2);
});

test('orario: 1% resta 1%, non diventa 100%', () => {
  const source = { hourly: [hour(`${D1}T12:00`, 20, { humidity: 1, precipProb: 1 })] };
  const [h] = buildAggregateHourly({
    openMeteo: source,
    weatherApi: { hourly: [...source.hourly] },
  });
  assert.equal(h.precipProb, 1);
  assert.equal(h.humidity, 1);
});

test('orario: nessun provider, lista vuota', () => {
  assert.deepEqual(buildAggregateHourly({}), []);
});

// ─── buildAggregateDays ──────────────────────────────────────────────────────

test('giorni: media dei provider e contatore corretto', () => {
  const [d] = buildAggregateDays({
    openMeteo:  { daily: [day(D1, 30, 20, { precipProbability: 10, precipitation: 1, uvIndex: 4 })] },
    weatherApi: { daily: [day(D1, 33, 23, { precipProbability: 20, precipitation: 2, uvIndex: 5 })] },
    metNorway:  { daily: [day(D1, 36, 26, { precipProbability: 60, precipitation: 6, uvIndex: 6 })] },
  });
  assert.equal(d.tempMax, 33);
  assert.equal(d.tempMin, 23);
  assert.equal(d.precipProbability, 30);
  assert.equal(d.precipitation, 3);
  assert.equal(d.uvIndex, 5);
  assert.equal(d.providerCount, 3);
});

test('giorni: chi non ha il giorno è escluso da media e contatore', () => {
  const days = buildAggregateDays({
    openMeteo:  { daily: [day(D1, 30, 20), day(D2, 28, 18)] },
    weatherApi: { daily: [day(D1, 34, 24)] },
  });
  assert.equal(days[0].tempMax, 32);
  assert.equal(days[0].providerCount, 2);
  assert.equal(days[1].tempMax, 28);
  assert.equal(days[1].providerCount, 1);
});

test('giorni: abbinamento per data, non per posizione', () => {
  const days = buildAggregateDays({
    openMeteo:  { daily: [day(D1, 30, 20), day(D2, 20, 10)] },
    weatherApi: { daily: [day(D2, 24, 14)] },
  });
  assert.equal(days[0].tempMax, 30);
  assert.equal(days[1].tempMax, 22);
  assert.equal(days[1].providerCount, 2);
});

test('giorni: con ore sufficienti max/min vengono dalla serie oraria mediata', () => {
  const [d] = buildAggregateDays({
    openMeteo: {
      daily:  [day(D1, 99, -99)],
      hourly: [hour(`${D1}T06:00`, 18), hour(`${D1}T14:00`, 28)],
    },
    weatherApi: {
      daily:  [day(D1, 99, -99)],
      hourly: [hour(`${D1}T06:00`, 20), hour(`${D1}T14:00`, 32)],
    },
  });
  assert.equal(d.tempMax, 30);
  assert.equal(d.tempMin, 19);
  assert.equal(d.providerCount, 2);
});

test('giorni: con ore da meno di metà dei provider si usa la media giornaliera', () => {
  const [d] = buildAggregateDays({
    openMeteo:  { daily: [day(D1, 30, 20)], hourly: [hour(`${D1}T14:00`, 99)] },
    weatherApi: { daily: [day(D1, 32, 22)] },
    metNorway:  { daily: [day(D1, 34, 24)] },
  });
  assert.equal(d.tempMax, 32);
  assert.equal(d.tempMin, 22);
  assert.equal(d.providerCount, 3);
});

// ─── buildAggregateData ──────────────────────────────────────────────────────

const consensus = {
  temperature: 25, feelsLike: 26, humidity: 55, windspeed: 8,
  description: 'Sereno', icon: 'weather-sunny',
};

test('dati completi: i valori attuali sono quelli del consensus', () => {
  const data = buildAggregateData({
    consensus,
    openMeteo: { hourly: [hour(`${D1}T12:00`, 20)], daily: [day(D1, 30, 20)] },
  });
  assert.deepEqual(data.current, consensus);
  assert.equal(data.hourly.length, 1);
  assert.equal(data.daily.length, 1);
  assert.equal(data.daily[0].providerCount, 1);
});

test('dati completi: il radar cambia la condizione ma non i numeri', () => {
  const { current } = buildAggregateData({ consensus }, { isRainingNow: true, intensity: 'heavy' });
  assert.equal(current.description, 'Pioggia forte');
  assert.equal(current.icon, 'weather-pouring');
  assert.equal(current.temperature, 25);
  assert.equal(current.humidity, 55);
});

test('dati completi: l\'ora in corso mostra la stessa condizione di "attuale"', (t) => {
  // Orologio bloccato: il risultato non dipende da quando gira il test.
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse(`${D1}T12:30:00Z`) });
  const data = buildAggregateData(
    { consensus, openMeteo: { hourly: [hour(`${D1}T12:00`, 20)] } },
    { isRainingNow: true },
  );
  assert.equal(data.current.description, 'Pioggia');
  assert.equal(data.hourly[0].description, 'Pioggia');
  assert.equal(data.hourly[0].temp, 20);
});

test('dati completi: senza consensus "current" è null', () => {
  assert.equal(buildAggregateData({}).current, null);
});
