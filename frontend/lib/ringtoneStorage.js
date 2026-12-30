'use client';

const DB_NAME = 'studentlife_ringtone_db';
const STORE_NAME = 'ringtones';
const RINGTONE_KEY = 'custom_task_ringtone';

export const CHECKLIST_TASK_META = [
  { key: 'item1_earlyMorning', number: 1, title: 'Early Morning Wake-up', defaultTime: '06:30' },
  { key: 'item2_universityAttendance', number: 2, title: 'University Attendance', defaultTime: '08:30' },
  { key: 'item3_classParticipation', number: 3, title: 'Class Participation Rate', defaultTime: '10:00' },
  { key: 'item4_personalDiscipline', number: 4, title: 'Personal Discipline & Room Order', defaultTime: '07:15' },
  { key: 'item5_socialInteractions', number: 5, title: 'Meaningful Social Interactions', defaultTime: '14:00' },
  { key: 'item6_dailyLearning', number: 6, title: 'Daily Learning Note', defaultTime: '18:00' },
  { key: 'item7_physicalActivity', number: 7, title: 'Physical Fitness & Exercise', defaultTime: '17:00' },
  { key: 'item8_skillDevelopment', number: 8, title: 'Skill Development & Self-Study', defaultTime: '19:30' },
  { key: 'item9_classWorkRecap', number: 9, title: 'Lecture Recap & Coursework Review', defaultTime: '20:30' },
  { key: 'item10_socialMediaControl', number: 10, title: 'Social Media Self-Control', defaultTime: '21:15' },
  { key: 'item11_selfReflection', number: 11, title: 'Daily Self-Reflection Journal', defaultTime: '22:00' },
  { key: 'item12_sleepingOnTime', number: 12, title: 'Sleeping on Target Schedule', defaultTime: '23:00' },
];

export function buildDefaultSchedules(existing = {}) {
  const result = {};
  for (const item of CHECKLIST_TASK_META) {
    const saved = existing?.[item.key];
    result[item.key] = {
      time: saved?.time || item.defaultTime,
      enabled: saved?.enabled ?? false,
    };
  }
  return result;
}

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveRingtoneFile(file) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put({ name: file.name, type: file.type, blob: file }, RINGTONE_KEY);
    tx.oncomplete = () => resolve({ name: file.name, type: file.type });
    tx.onerror = () => reject(tx.error);
  });
}

export async function getStoredRingtone() {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(RINGTONE_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function clearStoredRingtone() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(RINGTONE_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function playDefaultChime({ loop = false } = {}) {
  if (typeof window === 'undefined') return { stop: () => {} };
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return { stop: () => {} };

  const ctx = new AudioCtx();
  let stopped = false;
  let timer = null;

  const playNoteSequence = () => {
    if (stopped) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.14);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + idx * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.14 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.14);
      osc.stop(ctx.currentTime + idx * 0.14 + 0.48);
    });
  };

  playNoteSequence();
  if (loop) {
    timer = setInterval(playNoteSequence, 2400);
  }

  return {
    stop: () => {
      stopped = true;
      if (timer) clearInterval(timer);
      ctx.close().catch(() => {});
    },
  };
}

export async function playRingtone({ loop = true } = {}) {
  const stored = await getStoredRingtone();
  if (stored?.blob) {
    const objectUrl = URL.createObjectURL(stored.blob);
    const audio = new Audio(objectUrl);
    audio.loop = loop;
    try {
      await audio.play();
      return {
        name: stored.name,
        stop: () => {
          audio.pause();
          audio.currentTime = 0;
          URL.revokeObjectURL(objectUrl);
        },
      };
    } catch {
      URL.revokeObjectURL(objectUrl);
    }
  }
  const fallback = playDefaultChime({ loop });
  return { name: 'Default Gentle Chime', stop: fallback.stop };
}
