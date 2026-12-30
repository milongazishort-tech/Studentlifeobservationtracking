'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  CHECKLIST_TASK_META,
  buildDefaultSchedules,
  playRingtone,
} from '@/lib/ringtoneStorage';
import { BellRing, VolumeX, CheckSquare, Clock } from 'lucide-react';

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `fired_task_reminders_${y}-${m}-${d}`;
}

function getCurrentHHMM() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export default function TaskReminderMonitor() {
  const { user } = useAuth();
  const [activeAlarm, setActiveAlarm] = useState(null);
  const playerRef = useRef(null);

  const stopAlarm = () => {
    if (playerRef.current) {
      playerRef.current.stop();
      playerRef.current = null;
    }
    setActiveAlarm(null);
  };

  useEffect(() => {
    if (!user) return undefined;

    const checkSchedules = async () => {
      const schedules = buildDefaultSchedules(user.taskSchedules);
      const currentHHMM = getCurrentHHMM();
      const storageKey = getTodayKey();

      let fired = {};
      try {
        fired = JSON.parse(localStorage.getItem(storageKey) || '{}');
      } catch {
        fired = {};
      }

      for (const task of CHECKLIST_TASK_META) {
        const cfg = schedules[task.key];
        if (!cfg?.enabled || !cfg?.time) continue;
        if (cfg.time === currentHHMM && !fired[task.key]) {
          fired[task.key] = true;
          localStorage.setItem(storageKey, JSON.stringify(fired));

          // Stop any previous alarm before starting new one
          if (playerRef.current) {
            playerRef.current.stop();
          }
          const player = await playRingtone({ loop: true });
          playerRef.current = player;

          setActiveAlarm({
            title: task.title,
            number: task.number,
            time: cfg.time,
            ringtoneName: player.name,
          });

          if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
            new Notification(`Task Reminder (#${task.number})`, {
              body: `Time for: ${task.title} (${cfg.time})`,
              icon: '/favicon.ico',
            });
          }
          break;
        }
      }
    };

    checkSchedules();
    const interval = setInterval(checkSchedules, 10000);
    return () => {
      clearInterval(interval);
    };
  }, [user]);

  useEffect(() => () => stopAlarm(), []);

  if (!activeAlarm) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm w-full bg-slate-900 text-white rounded-2xl p-4 shadow-2xl border border-indigo-500/40 animate-bounce-once">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shrink-0 animate-pulse">
          <BellRing className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider bg-indigo-500/30 text-indigo-200 px-2 py-0.5 rounded-full">
              Task #{activeAlarm.number}
            </span>
            <span className="text-xs text-slate-300 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {activeAlarm.time}
            </span>
          </div>
          <h4 className="text-sm font-bold text-white mt-1 truncate">
            {activeAlarm.title}
          </h4>
          <p className="text-[11px] text-slate-400 mt-0.5 truncate">
            Ringtone: {activeAlarm.ringtoneName}
          </p>
          <div className="flex items-center gap-2 mt-3">
            <button
              type="button"
              onClick={stopAlarm}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors"
            >
              <VolumeX className="w-3.5 h-3.5" />
              Stop Ringtone
            </button>
            <Link
              href="/checklist"
              onClick={stopAlarm}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
            >
              <CheckSquare className="w-3.5 h-3.5" />
              Open Checklist
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
