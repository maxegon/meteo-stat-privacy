/**
 * Notifiche LOCALI: calcolate e programmate sul telefono. Nessun token push,
 * nessun dato salvato su server. L'aggiornamento ad app chiusa usa il
 * background task di sistema: l'orario NON è garantito (soprattutto su iOS).
 *
 * L'ultima località viene salvata sul telefono solo se almeno un avviso è
 * attivo, ed è cancellata quando si spengono tutti.
 */
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import * as BackgroundTask from 'expo-background-task';
import { fetchAll } from './aggregator';
import { buildNotificationPlan, hasForecast } from './notificationPlan';
import { logError } from '../utils/errorLogger';

const PREFS_STORE = 'notif_prefs_v1';
const CITY_KEY = 'notif_city_v1';
const TASK = 'solo1meteo-refresh-notifications';
const CHANNEL = 'meteo';
const DEFAULT_PREFS = { morning: false, rain: false };

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true,
    shouldPlaySound: false, shouldSetBadge: false,
  }),
});

const readJson = async (key, fallback) => {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export const loadNotificationPrefs = () => readJson(PREFS_STORE, DEFAULT_PREFS);

async function reschedule(weather, city, prefs) {
  // Senza dati restano le notifiche già programmate.
  if (!hasForecast(weather)) return;
  const plan = buildNotificationPlan({ weather, city, prefs });
  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const n of plan) {
    await Notifications.scheduleNotificationAsync({
      identifier: n.id,
      content: { title: n.title, body: n.body },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: n.date,
        channelId: CHANNEL,
      },
    });
  }
}

// Ultimi dati visti dalla home, solo in memoria: servono quando gli avvisi
// vengono attivati dalle impostazioni.
let last = null;

async function apply(prefs) {
  if (!last) return;
  await AsyncStorage.setItem(CITY_KEY, JSON.stringify(last.city));
  await reschedule(last.weather, last.city, prefs);
}

/** Chiamata quando la home ha dati nuovi. Non programma nulla se gli avvisi sono spenti. */
export async function syncNotifications(weather, city) {
  try {
    if (!weather || city?.lat == null || city?.lon == null) return;
    last = { weather, city: { lat: city.lat, lon: city.lon, name: city.name } };
    const prefs = await loadNotificationPrefs();
    if (prefs.morning || prefs.rain) await apply(prefs);
  } catch (e) {
    logError('notifications:sync', e, '', { skipSentry: true });
  }
}

/** Salva le scelte. Ritorna false se il sistema ha negato il permesso. */
export async function saveNotificationPrefs(prefs) {
  const active = prefs.morning || prefs.rain;
  const prev = await loadNotificationPrefs();
  // Il permesso serve solo per accendere: spegnere deve riuscire sempre.
  if ((prefs.morning && !prev.morning) || (prefs.rain && !prev.rain)) {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL, {
        name: 'Meteo', importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
    const { granted } = await Notifications.requestPermissionsAsync();
    if (!granted) return false;
  }
  await AsyncStorage.setItem(PREFS_STORE, JSON.stringify(prefs));
  if (active) {
    await BackgroundTask.registerTaskAsync(TASK, { minimumInterval: 180 }); // minuti
    await apply(prefs);
  } else {
    await AsyncStorage.removeItem(CITY_KEY);
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (await TaskManager.isTaskRegisteredAsync(TASK)) await BackgroundTask.unregisterTaskAsync(TASK);
  }
  return true;
}

// Va definito al caricamento del modulo (importato da App.js).
TaskManager.defineTask(TASK, async () => {
  try {
    const prefs = await loadNotificationPrefs();
    const city = await readJson(CITY_KEY, null);
    if (city && (prefs.morning || prefs.rain)) {
      // Se il download fallisce restano le notifiche già programmate, che
      // riportano data e ora dell'ultimo aggiornamento.
      await reschedule(await fetchAll(city.lat, city.lon), city, prefs);
    }
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch (e) {
    logError('notifications:task', e, '', { skipSentry: true });
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});
