"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] as const } },
};

interface CalendarEvent {
  id: string;
  title: string;
  type: "meeting" | "deadline" | "reminder" | "review" | "deployment";
  dayIndex: number;
  startHour: number;
  endHour: number;
}

const typeColors: Record<string, { bg: string; border: string; text: string }> = {
  meeting: {
    bg: "bg-violet-500/15",
    border: "border-violet-500/25",
    text: "text-violet-300/90",
  },
  deadline: {
    bg: "bg-red-500/15",
    border: "border-red-500/25",
    text: "text-red-300/90",
  },
  reminder: {
    bg: "bg-amber-500/15",
    border: "border-amber-500/25",
    text: "text-amber-300/90",
  },
  review: {
    bg: "bg-cyan-500/15",
    border: "border-cyan-500/25",
    text: "text-cyan-300/90",
  },
  deployment: {
    bg: "bg-emerald-500/15",
    border: "border-emerald-500/25",
    text: "text-emerald-300/90",
  },
};

const HOURS = Array.from({ length: 13 }, (_, i) => i + 8);
const HOUR_HEIGHT = 48;

function getWeekDays(): { date: Date; label: string; dayName: string; isToday: boolean }[] {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(now);
  monday.setDate(now.getDate() + mondayOffset);

  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    const isToday = date.toDateString() === now.toDateString();
    return {
      date,
      label: date.toLocaleDateString("ar-SA", { month: "short", day: "numeric" }),
      dayName: date.toLocaleDateString("ar-SA", { weekday: "short" }),
      isToday,
    };
  });
}

const SAMPLE_EVENTS: CalendarEvent[] = [
  { id: "1", title: "اجتماع يومي", type: "meeting", dayIndex: 0, startHour: 9, endHour: 9.5 },
  { id: "2", title: "مراجعة السبرنت", type: "review", dayIndex: 0, startHour: 14, endHour: 15 },
  { id: "3", title: "نشر v2.4", type: "deployment", dayIndex: 1, startHour: 10, endHour: 11 },
  { id: "4", title: "مكالمة عميل", type: "meeting", dayIndex: 1, startHour: 15, endHour: 16 },
  { id: "5", title: "موعد تسليم المحتوى", type: "deadline", dayIndex: 2, startHour: 12, endHour: 12.5 },
  { id: "6", title: "مراجعة الكود", type: "review", dayIndex: 2, startHour: 14, endHour: 15.5 },
  { id: "7", title: "اجتماع يومي", type: "meeting", dayIndex: 3, startHour: 9, endHour: 9.5 },
  { id: "8", title: "تقييم النموذج", type: "review", dayIndex: 3, startHour: 11, endHour: 13 },
  { id: "9", title: "تذكير بالشحن", type: "reminder", dayIndex: 4, startHour: 10, endHour: 10.5 },
  { id: "10", title: "نشر v2.5", type: "deployment", dayIndex: 4, startHour: 16, endHour: 17 },
  { id: "11", title: "استعراض", type: "meeting", dayIndex: 4, startHour: 14, endHour: 15 },
];

export function CalendarView() {
  const weekDays = useMemo(() => getWeekDays(), []);

  let events: CalendarEvent[] = SAMPLE_EVENTS;
  let isLoading = false;

  // Convex integration available when `npx convex dev` is running
  void isLoading;

  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show">
      <GlassCard index={0} padding="md">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-white/40" />
            <h2 className="text-xs font-medium text-white/60 uppercase tracking-wider">
              التقويم الأسبوعي
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {/* Legend */}
            <div className="hidden sm:flex items-center gap-2.5 mr-3">
              {Object.entries(typeColors).map(([type, colors]) => (
                <div key={type} className="flex items-center gap-1">
                  <div
                    className={cn(
                      "w-1.5 h-1.5 rounded-full",
                      type === "meeting"
                        ? "bg-violet-500/50"
                        : type === "deadline"
                          ? "bg-red-500/50"
                          : type === "reminder"
                            ? "bg-amber-500/50"
                            : type === "review"
                              ? "bg-cyan-500/50"
                              : "bg-emerald-500/50"
                    )}
                  />
                  <span className="text-[9px] text-white/25 capitalize">{{ meeting: "اجتماع", deadline: "موعد نهائي", reminder: "تذكير", review: "مراجعة", deployment: "نشر" }[type] ?? type}</span>
                </div>
              ))}
            </div>
            <button className="p-1 rounded-md hover:bg-white/[0.04] transition-colors">
              <ChevronLeft className="w-3.5 h-3.5 text-white/30" />
            </button>
            <button className="p-1 rounded-md hover:bg-white/[0.04] transition-colors">
              <ChevronRight className="w-3.5 h-3.5 text-white/30" />
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto -mx-2">
            <div className="min-w-[700px] px-2">
              {/* Day Headers */}
              <div className="grid grid-cols-[48px_repeat(7,1fr)] gap-px mb-1">
                <div />
                {weekDays.map((day) => (
                  <div
                    key={day.label}
                    className={cn(
                      "text-center py-2 rounded-lg",
                      day.isToday ? "bg-white/[0.04]" : ""
                    )}
                  >
                    <div
                      className={cn(
                        "text-[10px] font-medium uppercase tracking-wider",
                        day.isToday ? "text-cyan-400/80" : "text-white/30"
                      )}
                    >
                      {day.dayName}
                    </div>
                    <div
                      className={cn(
                        "text-[12px] font-semibold mt-0.5",
                        day.isToday ? "text-white/90" : "text-white/50"
                      )}
                    >
                      {day.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Time Grid */}
              <div
                className="grid grid-cols-[48px_repeat(7,1fr)] gap-px relative"
                style={{ height: HOURS.length * HOUR_HEIGHT }}
              >
                {/* Time Labels */}
                <div className="relative">
                  {HOURS.map((hour) => (
                    <div
                      key={hour}
                      className="absolute left-0 right-0 flex items-start"
                      style={{ top: (hour - 8) * HOUR_HEIGHT }}
                    >
                      <span className="text-[9px] font-mono text-white/20 -translate-y-1/2">
                        {hour <= 12 ? `${hour}am` : `${hour - 12}pm`}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Day Columns */}
                {weekDays.map((day, dayIdx) => (
                  <div
                    key={day.label}
                    className={cn(
                      "relative border-s border-white/[0.03]",
                      day.isToday ? "bg-white/[0.015]" : ""
                    )}
                  >
                    {/* Hour lines */}
                    {HOURS.map((hour) => (
                      <div
                        key={hour}
                        className="absolute left-0 right-0 border-t border-white/[0.03]"
                        style={{ top: (hour - 8) * HOUR_HEIGHT }}
                      />
                    ))}

                    {/* Events */}
                    {events
                      .filter((e) => e.dayIndex === dayIdx)
                      .map((event) => {
                        const colors = typeColors[event.type] ?? typeColors.meeting;
                        const top = (event.startHour - 8) * HOUR_HEIGHT;
                        const height = (event.endHour - event.startHour) * HOUR_HEIGHT;

                        return (
                          <motion.div
                            key={event.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.2, delay: 0.02 * parseInt(event.id) }}
                            className={cn(
                              "absolute left-0.5 right-0.5 rounded-md border px-1.5 py-1 overflow-hidden cursor-pointer",
                              "hover:brightness-125 transition-all",
                              colors.bg,
                              colors.border
                            )}
                            style={{ top, height: Math.max(height, 20) }}
                          >
                            <span
                              className={cn(
                                "text-[10px] font-medium leading-tight block truncate",
                                colors.text
                              )}
                            >
                              {event.title}
                            </span>
                            {height >= 36 && (
                              <span className="text-[9px] text-white/25 block mt-0.5">
                                {Math.floor(event.startHour)}:
                                {event.startHour % 1 === 0 ? "00" : "30"}
                                {" - "}
                                {Math.floor(event.endHour)}:
                                {event.endHour % 1 === 0 ? "00" : "30"}
                              </span>
                            )}
                          </motion.div>
                        );
                      })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </GlassCard>
    </motion.div>
  );
}
