import React from 'react';
import { Bell, BellOff, Clock } from 'lucide-react';

export default function ChecklistItemCard({
  itemNumber,
  title,
  category,
  points,
  maxPoints,
  description,
  children,
  isOffDayDisabled = false,
  schedule,
  onScheduleChange,
}) {
  const categoryColors = {
    Academic: 'bg-blue-50 text-blue-700 border-blue-200',
    Personal: 'bg-purple-50 text-purple-700 border-purple-200',
    Physical: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Social: 'bg-amber-50 text-amber-700 border-amber-200',
    Skill: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  const badgeColor = categoryColors[category] || 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <div
      className={`rounded-2xl border transition-all p-5 sm:p-6 ${
        isOffDayDisabled
          ? 'bg-slate-50/80 border-slate-200 opacity-60 pointer-events-none'
          : 'bg-white border-slate-200/90 hover:border-slate-300 shadow-sm'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
            {itemNumber}
          </span>
          <h4 className="text-base font-bold text-slate-900 leading-tight">
            {title}
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {schedule && onScheduleChange && (
            <div
              className={`flex items-center gap-1.5 px-2 py-1 rounded-full border text-[11px] font-semibold transition-colors ${
                schedule.enabled
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-slate-50 border-slate-200 text-slate-500'
              }`}
            >
              <button
                type="button"
                onClick={() =>
                  onScheduleChange({ ...schedule, enabled: !schedule.enabled })
                }
                title={schedule.enabled ? 'Alarm ON (click to mute)' : 'Alarm OFF (click to enable)'}
                className="flex items-center gap-1 hover:opacity-80"
              >
                {schedule.enabled ? (
                  <Bell className="w-3.5 h-3.5 text-amber-600" />
                ) : (
                  <BellOff className="w-3.5 h-3.5 text-slate-400" />
                )}
                <span>{schedule.enabled ? 'Alarm ON' : 'Alarm'}</span>
              </button>
              <Clock className="w-3 h-3 opacity-60" />
              <input
                type="time"
                value={schedule.time || '08:00'}
                onChange={(e) =>
                  onScheduleChange({
                    time: e.target.value,
                    enabled: true,
                  })
                }
                aria-label={`Reminder time for ${title}`}
                className="bg-transparent text-[11px] font-bold focus:outline-none cursor-pointer w-[68px]"
              />
            </div>
          )}
          {category && (
            <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${badgeColor}`}>
              {category}
            </span>
          )}
          <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700">
            {points ?? 0} / {maxPoints} pts
          </span>
        </div>
      </div>

      {description && (
        <p className="text-xs text-slate-500 mb-4 leading-relaxed">
          {description}
        </p>
      )}

      {isOffDayDisabled ? (
        <div className="py-2 text-xs font-semibold text-slate-500 italic">
          Excluded from today's scoring (University Off-Day).
        </div>
      ) : (
        <div className="mt-3">{children}</div>
      )}
    </div>
  );
}
