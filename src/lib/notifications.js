import * as Notifications from "expo-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

const KEY = "amber.reminders.v1";

export const FREQUENCIES = [
  { key: "daily", label: "Every day" },
  { key: "few", label: "Every few days" },
  { key: "weekly", label: "Weekly" },
  { key: "monthly", label: "Monthly" },
];

export const TIMES = [
  { key: "morning", label: "Morning", hour: 9 },
  { key: "afternoon", label: "Afternoon", hour: 14 },
  { key: "evening", label: "Evening", hour: 19 },
];

const DEFAULTS = { enabled: false, frequency: "weekly", time: "evening" };

export async function getPrefs() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : { ...DEFAULTS };
  } catch {
    return { ...DEFAULTS };
  }
}

export async function savePrefs(p) {
  const merged = { ...DEFAULTS, ...p };
  try { await AsyncStorage.setItem(KEY, JSON.stringify(merged)); } catch {}
  return merged;
}

// Call once at app startup: sets how notifications present + Android channel.
export function configureHandler() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      // include both legacy and current keys so it works across SDK versions
      shouldShowAlert: true,
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === "android") {
    Notifications.setNotificationChannelAsync("reminders", {
      name: "Reminders",
      importance: Notifications.AndroidImportance.DEFAULT,
    }).catch(() => {});
  }
}

export async function ensurePermission() {
  try {
    const current = await Notifications.getPermissionsAsync();
    if (current.status === "granted") return true;
    const req = await Notifications.requestPermissionsAsync();
    return req.status === "granted";
  } catch {
    return false;
  }
}

const hourFor = (timeKey) => (TIMES.find((t) => t.key === timeKey) || TIMES[2]).hour;

const NUDGES = [
  "A quiet moment — is there something you'd like to preserve today?",
  "A memory worth keeping? Amber is here whenever you are.",
  "Your voice, a photo, a few words — leave something lasting.",
  "Who came to mind today? Their memory could live here.",
];
const pickNudge = () => NUDGES[Math.floor(Math.random() * NUDGES.length)];

async function scheduleNudge(prefs) {
  const T = Notifications.SchedulableTriggerInputTypes;
  const hour = hourFor(prefs.time);
  const content = { title: "Amber", body: pickNudge(), channelId: "reminders" };
  let trigger;
  if (prefs.frequency === "daily") trigger = { type: T.DAILY, hour, minute: 0 };
  else if (prefs.frequency === "weekly") trigger = { type: T.WEEKLY, weekday: 1, hour, minute: 0 };
  else if (prefs.frequency === "few") trigger = { type: T.TIME_INTERVAL, seconds: 3 * 24 * 60 * 60, repeats: true };
  else if (prefs.frequency === "monthly") trigger = { type: T.TIME_INTERVAL, seconds: 30 * 24 * 60 * 60, repeats: true };
  else trigger = { type: T.WEEKLY, weekday: 1, hour, minute: 0 };
  await Notifications.scheduleNotificationAsync({ content, trigger });
}

async function scheduleReleaseReminders(messages) {
  const T = Notifications.SchedulableTriggerInputTypes;
  const now = Date.now();
  for (const m of messages || []) {
    if (m.trigger !== "date" || !m.releaseDate) continue;
    const d = new Date(`${m.releaseDate}T09:00:00`);
    if (isNaN(d.getTime()) || d.getTime() <= now) continue;
    await Notifications.scheduleNotificationAsync({
      content: { title: "A message is ready to share", body: m.title, channelId: "reminders" },
      trigger: { type: T.DATE, date: d },
    });
  }
}

// Cancels everything and re-schedules from saved prefs + current scheduled messages.
export async function syncReminders(messages) {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    const prefs = await getPrefs();
    if (!prefs.enabled) return;
    await scheduleNudge(prefs);
    await scheduleReleaseReminders(messages);
  } catch {
    // never let reminder scheduling crash the app
  }
}

// Fire a one-off reminder shortly, so the user can confirm it works.
export async function sendPreview() {
  try {
    const T = Notifications.SchedulableTriggerInputTypes;
    await Notifications.scheduleNotificationAsync({
      content: { title: "Amber", body: "This is how a gentle reminder will feel.", channelId: "reminders" },
      trigger: { type: T.TIME_INTERVAL, seconds: 3, repeats: false },
    });
    return true;
  } catch {
    return false;
  }
}
