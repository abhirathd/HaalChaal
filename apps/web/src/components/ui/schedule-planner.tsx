// Restyled to HaalChaal tokens from the shadcn registries.
import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  Reorder,
  motion,
  useDragControls,
  type HTMLMotionProps,
} from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Check,
  CloudCheck,
  GripVertical,
  Plus,
  Timer,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "../../lib/utils";
import { motionTransitions } from "../../lib/motion-tokens";

/* ---------------- Types ---------------- */

export type ScheduleViewMode = "day" | "week" | "month";

export type ScheduleTaskColor =
  "sky" | "indigo" | "violet" | "pink" | "rose" | "orange" | "amber" | "emerald" | "teal" | "slate";

export interface ScheduleTask {
  id: string;
  title: string;
  /** YYYY-MM-DD in local time */
  date: string;
  /** Minutes from midnight; null = all-day */
  start: number | null;
  /** Duration in minutes */
  duration: number;
  done: boolean;
  color?: ScheduleTaskColor;
  /** Optional tracked focus time in minutes (shown as a badge in the agenda) */
  loggedMinutes?: number;
  /** Optional flag to mark an uncompleted task as overdue in the overview */
  overdue?: boolean;
}

export interface SchedulePlannerProps extends Omit<HTMLMotionProps<"div">, "onChange"> {
  /** Controlled list of tasks */
  tasks?: ScheduleTask[];
  /** Initial tasks when used uncontrolled */
  defaultTasks?: ScheduleTask[];
  /** Callback fired whenever tasks are added, edited, reordered, moved, or deleted */
  onTasksChange?: (tasks: ScheduleTask[]) => void;
  /** Initial anchor date (YYYY-MM-DD) */
  initialDate?: string;
  /** Initial calendar view mode */
  initialView?: ScheduleViewMode;
  /** Sync status label shown in the toolbar */
  syncLabel?: string;
  className?: string;
}

/* ---------------- Color Tokens ---------------- */

/** Task colours map onto the four HaalChaal accents; several names share one accent. */
const TASK_COLORS: Record<
  ScheduleTaskColor,
  { label: string; event: string; swatch: string; dot: string }
> = {
  sky: {
    label: "Blue",
    event: "bg-neel-soft text-ink ring-1 ring-inset ring-neel/40",
    swatch: "bg-neel",
    dot: "bg-neel",
  },
  indigo: {
    label: "Indigo",
    event: "bg-neel-soft text-ink ring-1 ring-inset ring-neel/40",
    swatch: "bg-neel",
    dot: "bg-neel",
  },
  violet: {
    label: "Violet",
    event: "bg-neel-soft text-ink ring-1 ring-inset ring-neel/40",
    swatch: "bg-neel",
    dot: "bg-neel",
  },
  pink: {
    label: "Pink",
    event: "bg-sindoor-soft text-ink ring-1 ring-inset ring-sindoor/40",
    swatch: "bg-sindoor",
    dot: "bg-sindoor",
  },
  rose: {
    label: "Rose",
    event: "bg-sindoor-soft text-ink ring-1 ring-inset ring-sindoor/40",
    swatch: "bg-sindoor",
    dot: "bg-sindoor",
  },
  orange: {
    label: "Orange",
    event: "bg-haldi-soft text-ink ring-1 ring-inset ring-haldi/40",
    swatch: "bg-haldi",
    dot: "bg-haldi",
  },
  amber: {
    label: "Amber",
    event: "bg-haldi-soft text-ink ring-1 ring-inset ring-haldi/40",
    swatch: "bg-haldi",
    dot: "bg-haldi",
  },
  emerald: {
    label: "Green",
    event: "bg-tulsi-soft text-ink ring-1 ring-inset ring-tulsi/40",
    swatch: "bg-tulsi",
    dot: "bg-tulsi",
  },
  teal: {
    label: "Teal",
    event: "bg-tulsi-soft text-ink ring-1 ring-inset ring-tulsi/40",
    swatch: "bg-tulsi",
    dot: "bg-tulsi",
  },
  slate: {
    label: "Gray",
    event: "bg-muted text-ink ring-1 ring-inset ring-line",
    swatch: "bg-ink-soft",
    dot: "bg-ink-soft",
  },
};

const COLOR_ORDER = Object.keys(TASK_COLORS) as ScheduleTaskColor[];

/* ---------------- Date & Layout Helpers ---------------- */

const MINUTES_PER_DAY = 24 * 60;
const DEFAULT_START_MINUTE = 9 * 60;
const SNAP_MINUTES = 15;
const HOUR_PX = 56;
const PX_PER_MIN = HOUR_PX / 60;
// A card never renders shorter than this, so layout treats short tasks as this long
const MIN_CARD_PX = 24;
const MIN_CARD_MINUTES = MIN_CARD_PX / PX_PER_MIN;
const DRAG_THRESHOLD_PX = 4;

const pad = (n: number) => String(n).padStart(2, "0");
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const snap = (m: number, step = SNAP_MINUTES) => Math.round(m / step) * step;

const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromISO = (iso: string) => {
  const [y = 1970, m = 1, d = 1] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const addDays = (iso: string, days: number) => {
  const d = fromISO(iso);
  d.setDate(d.getDate() + days);
  return toISO(d);
};

const addMonths = (iso: string, months: number) => {
  const d = fromISO(iso);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return toISO(d);
};

const startOfWeek = (iso: string) => addDays(iso, -fromISO(iso).getDay());
const weekDays = (iso: string) => Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(iso), i));

const monthGridDays = (iso: string) => {
  const d = fromISO(iso);
  const first = toISO(new Date(d.getFullYear(), d.getMonth(), 1));
  const start = startOfWeek(first);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
};

const isoWeekNumber = (iso: string) => {
  const [y = 1970, m = 1, d = 1] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = Date.UTC(date.getUTCFullYear(), 0, 1);
  return Math.ceil(((date.getTime() - yearStart) / 86400000 + 1) / 7);
};

const sameMonth = (a: string, b: string) => a.slice(0, 7) === b.slice(0, 7);

const monthYearFmt = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });
const monthDayFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const weekdayShortFmt = new Intl.DateTimeFormat("en-US", { weekday: "short" });
const weekdayLongFmt = new Intl.DateTimeFormat("en-US", { weekday: "long" });

const formatMonthYear = (iso: string) => monthYearFmt.format(fromISO(iso)).replace(" ", ", ");
const formatMonthDay = (iso: string) => monthDayFmt.format(fromISO(iso));
const formatWeekdayShort = (iso: string) => weekdayShortFmt.format(fromISO(iso)).toUpperCase();
const formatWeekdayLong = (iso: string) => weekdayLongFmt.format(fromISO(iso));
const dayOfMonth = (iso: string) => fromISO(iso).getDate();
const formatTime = (minutes: number) =>
  `${pad(Math.floor(minutes / 60) % 24)}:${pad(minutes % 60)}`;
const formatRange = (start: number, duration: number) =>
  `${formatTime(start)} – ${formatTime(start + duration)}`;
const formatDuration = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h ? `${h}h` : "", m ? `${m}m` : ""].filter(Boolean).join(" ") || "0m";
};

const tasksOn = (tasks: ScheduleTask[], date: string) =>
  tasks.filter((t) => t.date === date).sort((a, b) => (a.start ?? -1) - (b.start ?? -1));

interface PlacedTask {
  task: ScheduleTask;
  col: number;
  cols: number;
}

function layoutDay(dayTasks: ScheduleTask[]): PlacedTask[] {
  const sorted = dayTasks
    .flatMap((task) => (task.start === null ? [] : [{ task, start: task.start }]))
    .sort((a, b) => a.start - b.start || b.task.duration - a.task.duration);

  const placed: PlacedTask[] = [];
  let cluster: PlacedTask[] = [];
  let clusterEnd = -1;
  let colEnds: number[] = [];

  const flush = () => {
    const total = Math.max(1, colEnds.length);
    for (const p of cluster) p.cols = total;
    cluster = [];
    colEnds = [];
  };

  for (const { task, start } of sorted) {
    const end = start + Math.max(MIN_CARD_MINUTES, task.duration);
    if (cluster.length && start >= clusterEnd) flush();
    let col = colEnds.findIndex((e) => e <= start);
    if (col === -1) {
      col = colEnds.length;
      colEnds.push(end);
    } else {
      colEnds[col] = end;
    }
    clusterEnd = Math.max(clusterEnd, end);
    const item: PlacedTask = { task, col, cols: 1 };
    cluster.push(item);
    placed.push(item);
  }
  flush();
  return placed;
}

/* ---------------- Default Demo Tasks ---------------- */

export const DEFAULT_SCHEDULE_TASKS: ScheduleTask[] = [
  {
    id: "t-1",
    title: "Tree revn",
    date: "2026-11-22",
    start: 12 * 60 + 30,
    duration: 105,
    done: true,
    color: "sky",
    loggedMinutes: 30,
  },
  {
    id: "t-2",
    title: "Trees qns",
    date: "2026-11-22",
    start: 15 * 60,
    duration: 135,
    done: true,
    color: "emerald",
  },
  {
    id: "t-3",
    title: "Algohunt v2 final checks",
    date: "2026-11-22",
    start: 17 * 60 + 15,
    duration: 75,
    done: true,
    color: "sky",
  },
  {
    id: "t-4",
    title: "System design article",
    date: "2026-11-22",
    start: 22 * 60,
    duration: 90,
    done: true,
    color: "pink",
    loggedMinutes: 240,
  },
  {
    id: "t-5",
    title: "Tree qns contd.",
    date: "2026-11-23",
    start: 11 * 60 + 30,
    duration: 180,
    done: true,
    color: "sky",
  },
  {
    id: "t-6",
    title: "Project",
    date: "2026-11-23",
    start: 18 * 60,
    duration: 105,
    done: false,
    color: "orange",
    overdue: true,
  },
  {
    id: "t-7",
    title: "System design",
    date: "2026-11-24",
    start: 11 * 60 + 15,
    duration: 120,
    done: true,
    color: "orange",
  },
  {
    id: "t-8",
    title: "DSA",
    date: "2026-11-24",
    start: 13 * 60 + 30,
    duration: 195,
    done: false,
    color: "sky",
    overdue: true,
  },
];

/* ---------------- Main Component ---------------- */

const VIEWS: { id: ScheduleViewMode; label: string }[] = [
  { id: "day", label: "Day" },
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
];

export const SchedulePlanner: React.FC<SchedulePlannerProps> = ({
  tasks: controlledTasks,
  defaultTasks = DEFAULT_SCHEDULE_TASKS,
  onTasksChange,
  initialDate = "2026-11-22",
  initialView = "week",
  syncLabel = "Synced",
  className,
  ...props
}) => {
  const tabLayoutId = useId();
  const [internalTasks, setInternalTasks] = useState<ScheduleTask[]>(defaultTasks);
  const tasks = controlledTasks ?? internalTasks;

  const commitTasks = (updater: (prev: ScheduleTask[]) => ScheduleTask[]) => {
    const next = updater(tasks);
    if (controlledTasks === undefined) setInternalTasks(next);
    onTasksChange?.(next);
  };

  const [view, setView] = useState<ScheduleViewMode>(initialView);
  const [cursor, setCursor] = useState<string>(initialDate);
  const [selected, setSelected] = useState<string>(initialDate);
  const [composer, setComposer] = useState<{
    task?: ScheduleTask;
    date: string;
    start: number | null;
    duration?: number;
  } | null>(null);

  const today = initialDate;
  const days = view === "day" ? [cursor] : weekDays(cursor);

  const step = (dir: 1 | -1) => {
    const next =
      view === "day"
        ? addDays(cursor, dir)
        : view === "week"
          ? addDays(cursor, 7 * dir)
          : addMonths(cursor, dir);
    setCursor(next);
    setSelected(
      view === "month"
        ? sameMonth(next, today)
          ? today
          : `${next.slice(0, 8)}01`
        : view === "week"
          ? addDays(selected, 7 * dir)
          : next,
    );
  };

  const goToday = () => {
    setCursor(today);
    setSelected(today);
  };

  const updateTask = (id: string, patch: Partial<ScheduleTask>) => {
    commitTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const updateMany = (patches: { id: string; patch: Partial<ScheduleTask> }[]) => {
    const map = new Map(patches.map((p) => [p.id, p.patch]));
    commitTasks((prev) => prev.map((t) => ({ ...t, ...map.get(t.id) })));
  };

  const addTask = (task: Omit<ScheduleTask, "id">) => {
    const id = `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    commitTasks((prev) => [...prev, { ...task, id }]);
  };

  const removeTask = (id: string) => {
    commitTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const weekNum = isoWeekNumber(addDays(startOfWeek(cursor), 1));
  const subtitle =
    view === "day"
      ? `Week ${weekNum} · ${formatWeekdayLong(cursor)}, ${formatMonthDay(cursor)}`
      : view === "week"
        ? (() => {
            const first = days[0] ?? cursor;
            const last = days[6] ?? cursor;
            const end = sameMonth(first, last)
              ? String(Number(last.slice(8)))
              : formatMonthDay(last);
            return `Week ${weekNum} · ${formatMonthDay(first)} – ${end}`;
          })()
        : (() => {
            const inMonth = monthGridDays(cursor).filter((d) => sameMonth(d, cursor));
            return `${formatMonthDay(inMonth[0] ?? cursor)} – ${Number((inMonth[inMonth.length - 1] ?? cursor).slice(8))}`;
          })();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={motionTransitions.springSnappy}
      className={cn(
        "overflow-hidden rounded-xl border border-line bg-paper text-ink shadow-sm",
        className,
      )}
      {...props}
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
        <div className="mr-auto min-w-0">
          <h2 className="text-[19px] font-semibold tracking-tight">{formatMonthYear(cursor)}</h2>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <p className="text-[13px] text-ink-soft">{subtitle}</p>
            {syncLabel && (
              <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-tulsi">
                <CloudCheck className="h-3.5 w-3.5" />
                {syncLabel}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={goToday}
          className="h-9 cursor-pointer rounded-lg border border-line bg-paper px-3.5 text-[13px] font-medium text-ink shadow-xs transition hover:bg-wall active:scale-[0.97]"
        >
          Today
        </button>

        <div className="flex h-9 overflow-hidden rounded-lg border border-line">
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => step(dir)}
              aria-label={dir < 0 ? `Previous ${view}` : `Next ${view}`}
              className="flex w-9 cursor-pointer items-center justify-center bg-paper text-ink-soft transition first:border-r first:border-line hover:bg-wall hover:text-ink"
            >
              {dir < 0 ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
            </button>
          ))}
        </div>

        <div
          role="tablist"
          aria-label="Calendar view"
          className="flex h-9 gap-0.5 rounded-lg bg-muted p-[3px]"
        >
          {VIEWS.map((v) => {
            const active = view === v.id;
            return (
              <button
                key={v.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setView(v.id)}
                className={cn(
                  "relative cursor-pointer rounded-md px-3 text-[13px] font-medium transition-colors",
                  active ? "text-ink" : "text-ink-soft hover:text-ink",
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`schedule-view-tab-${tabLayoutId}`}
                    transition={motionTransitions.springSnappy}
                    className="absolute inset-0 rounded-md bg-paper shadow-xs ring-1 ring-line/80"
                  />
                )}
                <span className="relative z-10">{v.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setComposer({ date: selected, start: 9 * 60 })}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-neel px-3.5 text-[13px] font-medium text-paper shadow-sm transition hover:bg-neel/90 active:scale-[0.97]"
        >
          <Plus className="h-4 w-4" />
          Add task
        </button>
      </div>

      {/* Main Split: Calendar Grid + Agenda Sidebar */}
      <div className="flex flex-col xl:flex-row">
        <div className="flex min-w-0 flex-1 flex-col">
          {view === "month" ? (
            <MonthGrid
              cursor={cursor}
              today={today}
              selectedDate={selected}
              tasks={tasks}
              onSelectDate={setSelected}
              onOpenDay={(d) => {
                setCursor(d);
                setSelected(d);
                setView("day");
              }}
              onCreateAt={(date, start) => setComposer({ date, start })}
              onOpenTask={(task) => setComposer({ task, date: task.date, start: task.start })}
            />
          ) : (
            <TimeGrid
              days={days}
              today={today}
              selectedDate={selected}
              tasks={tasks}
              onSelectDate={(d) => (view === "day" ? setCursor(d) : setSelected(d))}
              onCreateAt={(date, start, duration) => setComposer({ date, start, duration })}
              onOpenTask={(task) => setComposer({ task, date: task.date, start: task.start })}
              onUpdateTask={updateTask}
            />
          )}
        </div>

        <aside className="border-t border-line xl:w-[316px] xl:shrink-0 xl:border-t-0 xl:border-l">
          <AgendaPanel
            date={selected}
            today={today}
            tasks={tasks}
            onAdd={() => setComposer({ date: selected, start: 9 * 60 })}
            onOpenTask={(task) => setComposer({ task, date: task.date, start: task.start })}
            onUpdateTask={updateTask}
            onUpdateMany={updateMany}
          />
        </aside>
      </div>

      {/* Task Composer Modal */}
      <AnimatePresence>
        {composer && (
          <TaskComposerModal
            draft={composer}
            onClose={() => setComposer(null)}
            onSave={(payload) => {
              if (composer.task) updateTask(composer.task.id, payload);
              else addTask(payload);
              setSelected(payload.date);
              setComposer(null);
            }}
            onDelete={
              composer.task
                ? () => {
                    removeTask(composer.task!.id);
                    setComposer(null);
                  }
                : undefined
            }
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

/* ---------------- TimeGrid ---------------- */

interface DragState {
  id: string;
  mode: "move" | "resize";
  grabOffset: number;
  originX: number;
  originY: number;
  start: number;
  duration: number;
  dayIdx: number;
  moved: boolean;
}

const TimeGrid: React.FC<{
  days: string[];
  today: string;
  selectedDate: string;
  tasks: ScheduleTask[];
  onSelectDate: (iso: string) => void;
  onCreateAt: (date: string, start: number | null, duration?: number) => void;
  onOpenTask: (task: ScheduleTask) => void;
  onUpdateTask: (id: string, patch: Partial<ScheduleTask>) => void;
}> = ({ days, today, selectedDate, tasks, onSelectDate, onCreateAt, onOpenTask, onUpdateTask }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const colsRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const starts = tasks
      .filter((t) => days.includes(t.date) && t.start !== null)
      .flatMap((t) => (t.start === null ? [] : [t.start]));
    const target = starts.length ? Math.min(...starts) - 90 : 8 * 60;
    el.scrollTop = Math.max(0, target * PX_PER_MIN);
  }, [days[0], days.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const beginDrag = (e: React.PointerEvent, task: ScheduleTask, mode: DragState["mode"]) => {
    if (e.button !== 0 || task.start === null || !colsRef.current) return;
    e.stopPropagation();
    const cols = colsRef.current;
    const rect = cols.getBoundingClientRect();
    const initial: DragState = {
      id: task.id,
      mode,
      grabOffset: (e.clientY - rect.top) / PX_PER_MIN - task.start,
      originX: e.clientX,
      originY: e.clientY,
      start: task.start,
      duration: task.duration,
      dayIdx: Math.max(0, days.indexOf(task.date)),
      moved: false,
    };
    dragRef.current = initial;

    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      const s = dragRef.current;
      if (!s) return;
      if (
        !s.moved &&
        Math.hypot(ev.clientX - s.originX, ev.clientY - s.originY) < DRAG_THRESHOLD_PX
      )
        return;
      const r = cols.getBoundingClientRect();
      const pointerMin = (ev.clientY - r.top) / PX_PER_MIN;
      const next: DragState =
        s.mode === "move"
          ? {
              ...s,
              moved: true,
              start: clamp(snap(pointerMin - s.grabOffset), 0, MINUTES_PER_DAY - s.duration),
              dayIdx: clamp(
                Math.floor(((ev.clientX - r.left) / r.width) * days.length),
                0,
                days.length - 1,
              ),
            }
          : {
              ...s,
              moved: true,
              duration: clamp(snap(pointerMin), s.start + SNAP_MINUTES, MINUTES_PER_DAY) - s.start,
            };
      dragRef.current = next;
      setDrag(next);
    };

    const stopListening = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
    };

    // A cancelled gesture (for example the browser takes over for scrolling) edits nothing
    const onCancel = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      stopListening();
      dragRef.current = null;
      setDrag(null);
    };

    const onUp = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      stopListening();
      const s = dragRef.current;
      dragRef.current = null;
      setDrag(null);
      if (!s) return;
      if (s.moved)
        onUpdateTask(s.id, { start: s.start, duration: s.duration, date: days[s.dayIdx] });
      else onOpenTask(task);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
  };

  const hours = Array.from({ length: 24 }, (_, h) => h);

  return (
    <div ref={scrollRef} className="max-h-[600px] overflow-y-auto">
      {/* Day Headers */}
      <div className="sticky top-0 z-20 flex border-b border-line bg-paper">
        <div className="w-16 shrink-0 border-r border-line" />
        <div
          className="grid flex-1"
          style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}
        >
          {days.map((d) => {
            const isSelected = d === selectedDate;
            const isToday = d === today;
            return (
              <button
                key={d}
                type="button"
                onClick={() => onSelectDate(d)}
                className={cn(
                  "flex cursor-pointer items-center gap-2 border-l border-line px-3 py-3 text-left transition-colors first:border-l-0",
                  isSelected ? "bg-neel-soft/70" : "hover:bg-wall",
                )}
              >
                <span
                  className={cn(
                    "text-[11px] font-medium tracking-[0.06em]",
                    isToday ? "text-neel" : "text-ink-soft",
                  )}
                >
                  {formatWeekdayShort(d)}
                </span>
                <span
                  className={cn(
                    "text-[15px] font-semibold tabular-nums",
                    isToday ? "text-neel" : "text-ink",
                  )}
                >
                  {dayOfMonth(d)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ALL DAY Strip */}
      <div className="flex border-b border-line bg-wall/60">
        <div className="flex w-16 shrink-0 items-center justify-end border-r border-line px-2 py-2 text-[10px] font-medium tracking-wider text-ink-soft">
          ALL DAY
        </div>
        <div
          className="grid flex-1"
          style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}
        >
          {days.map((d) => {
            const allDay = tasksOn(tasks, d).filter((t) => t.start === null);
            return (
              <div
                key={d}
                onClick={() => onCreateAt(d, null)}
                className="min-h-[34px] cursor-pointer border-l border-line p-1 first:border-l-0"
              >
                {allDay.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenTask(t);
                    }}
                    className={cn(
                      "mb-1 block w-full truncate rounded-md px-2 py-0.5 text-left text-[11px] font-medium",
                      TASK_COLORS[t.color ?? "sky"].event,
                      t.done && "line-through opacity-60",
                    )}
                  >
                    {t.title}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* Hourly Grid */}
      <div className="relative flex" style={{ height: 24 * HOUR_PX }}>
        {/* Time Gutter */}
        <div className="w-16 shrink-0 border-r border-line">
          {hours.map((h) => (
            <div
              key={h}
              style={{ height: HOUR_PX }}
              className="relative pr-2 text-right text-[11px] text-ink-soft tabular-nums"
            >
              <span className="relative -top-2">{h === 0 ? "" : `${pad(h)}:00`}</span>
            </div>
          ))}
        </div>

        {/* Columns */}
        <div
          ref={colsRef}
          className="relative grid flex-1"
          style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}
        >
          {/* Horizontal hour lines */}
          <div className="pointer-events-none absolute inset-0">
            {hours.map((h) => (
              <div key={h} style={{ height: HOUR_PX }} className="border-b border-line" />
            ))}
          </div>

          {days.map((d, dayIdx) => {
            const placed = layoutDay(
              tasks
                .filter((t) => t.date === d && t.start !== null && t.id !== drag?.id)
                .concat(
                  drag && drag.dayIdx === dayIdx
                    ? tasks
                        .filter((t) => t.id === drag.id)
                        .map((t) => ({ ...t, start: drag.start, duration: drag.duration, date: d }))
                    : [],
                ),
            );

            return (
              <div
                key={d}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const mins = snap(
                    clamp((e.clientY - rect.top) / PX_PER_MIN, 0, MINUTES_PER_DAY - 60),
                  );
                  onCreateAt(d, mins, 60);
                }}
                className={cn(
                  "relative border-l border-line first:border-l-0",
                  d === selectedDate && "bg-neel-soft/20",
                )}
              >
                {placed.map(({ task, col, cols }) => {
                  const style = TASK_COLORS[task.color ?? "sky"];
                  const startMinute = task.start ?? 0;
                  const top = startMinute * PX_PER_MIN;
                  const height = Math.max(MIN_CARD_PX, task.duration * PX_PER_MIN);
                  const widthPct = 100 / cols;
                  return (
                    <div
                      key={task.id}
                      onPointerDown={(e) => beginDrag(e, task, "move")}
                      style={{
                        top: top + 1,
                        height: height - 2,
                        left: `calc(${col * widthPct}% + 3px)`,
                        width: `calc(${widthPct}% - 6px)`,
                      }}
                      className={cn(
                        "group absolute z-10 flex cursor-grab flex-col overflow-hidden rounded-xl px-2.5 py-1.5 select-none active:cursor-grabbing",
                        style.event,
                        task.done && "opacity-75",
                      )}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <span
                          className={cn(
                            "truncate text-[12px] leading-tight font-semibold",
                            task.done && "line-through opacity-75",
                          )}
                        >
                          {task.title}
                        </span>
                        <button
                          type="button"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateTask(task.id, { done: !task.done });
                          }}
                          aria-label={task.done ? "Mark incomplete" : "Mark complete"}
                          className={cn(
                            "flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-full transition",
                            task.done
                              ? "bg-ink-soft/60 text-paper"
                              : "border border-current/30 opacity-0 group-hover:opacity-100",
                          )}
                        >
                          {task.done && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                        </button>
                      </div>
                      {height >= 38 && (
                        <span className="mt-0.5 text-[11px] tabular-nums opacity-75">
                          {formatRange(startMinute, task.duration)}
                        </span>
                      )}
                      {/* Resize handle */}
                      <div
                        onPointerDown={(e) => beginDrag(e, task, "resize")}
                        className="absolute inset-x-0 bottom-0 h-2 cursor-ns-resize"
                      />
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ---------------- MonthGrid ---------------- */

const MonthGrid: React.FC<{
  cursor: string;
  today: string;
  selectedDate: string;
  tasks: ScheduleTask[];
  onSelectDate: (iso: string) => void;
  onOpenDay: (iso: string) => void;
  onCreateAt: (date: string, start: number | null) => void;
  onOpenTask: (task: ScheduleTask) => void;
}> = ({ cursor, today, selectedDate, tasks, onSelectDate, onOpenDay, onCreateAt, onOpenTask }) => {
  const days = monthGridDays(cursor);
  return (
    <div className="flex flex-1 flex-col">
      <div className="grid grid-cols-7 border-b border-line">
        {days.slice(0, 7).map((d) => (
          <div
            key={d}
            className="border-l border-line px-3 py-2.5 text-[11px] font-medium tracking-[0.06em] text-ink-soft first:border-l-0"
          >
            {formatWeekdayShort(d)}
          </div>
        ))}
      </div>
      <div className="grid flex-1 grid-cols-7 grid-rows-6">
        {days.map((d) => {
          const inMonth = sameMonth(d, cursor);
          const dayTasks = tasksOn(tasks, d);
          return (
            <div
              key={d}
              onClick={() => onSelectDate(d)}
              onDoubleClick={() => onCreateAt(d, 9 * 60)}
              className={cn(
                "min-h-[96px] cursor-pointer border-b border-l border-line p-1.5 transition-colors first:border-l-0",
                !inMonth && "bg-wall/60 opacity-50",
                d === selectedDate && "bg-neel-soft/50",
              )}
            >
              <div className="mb-1 flex items-center justify-between">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenDay(d);
                  }}
                  className={cn(
                    "flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[12px] font-medium tabular-nums",
                    d === today ? "bg-neel text-paper" : "text-ink hover:bg-muted/70",
                  )}
                >
                  {dayOfMonth(d)}
                </button>
              </div>
              <div className="space-y-1">
                {dayTasks.slice(0, 3).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenTask(t);
                    }}
                    className={cn(
                      "block w-full truncate rounded px-1.5 py-0.5 text-left text-[11px] font-medium",
                      TASK_COLORS[t.color ?? "sky"].event,
                      t.done && "line-through opacity-60",
                    )}
                  >
                    {t.title}
                  </button>
                ))}
                {dayTasks.length > 3 && (
                  <p className="px-1 text-[10.5px] text-ink-soft">+{dayTasks.length - 3} more</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ---------------- AgendaPanel & WeekInsights ---------------- */

const STRIPES =
  "repeating-linear-gradient(135deg, color-mix(in srgb, var(--paper) 34%, transparent) 0 2px, transparent 2px 7px)";

const AgendaPanel: React.FC<{
  date: string;
  today: string;
  tasks: ScheduleTask[];
  onAdd: () => void;
  onOpenTask: (task: ScheduleTask) => void;
  onUpdateTask: (id: string, patch: Partial<ScheduleTask>) => void;
  onUpdateMany: (patches: { id: string; patch: Partial<ScheduleTask> }[]) => void;
}> = ({ date, today, tasks, onAdd, onOpenTask, onUpdateTask, onUpdateMany }) => {
  const dayTasks = tasksOn(tasks, date);
  const allDay = dayTasks.filter((t) => t.start === null);
  const timed = dayTasks.filter((t) => t.start !== null);
  const doneCount = dayTasks.filter((t) => t.done).length;

  const handleReorder = (ids: string[]) => {
    const slots = timed.flatMap((t) => (t.start === null ? [] : [t.start])).sort((a, b) => a - b);
    onUpdateMany(ids.map((id, i) => ({ id, patch: { start: slots[i] } })));
  };

  const dayLabel =
    date === today ? "Today" : date === addDays(today, 1) ? "Tomorrow" : formatWeekdayLong(date);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="min-w-0">
          <p className="text-[15px] font-semibold tracking-tight">
            {dayLabel}
            <span className="font-normal text-ink-soft">, {formatMonthDay(date)}</span>
          </p>
          <p className="mt-0.5 text-[12px] text-ink-soft">
            {dayTasks.length === 0
              ? "Nothing planned"
              : `${dayTasks.length} planned · ${doneCount} done`}
          </p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          aria-label="Add a task to this day"
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line bg-wall text-ink-soft transition hover:text-ink"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
        {dayTasks.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-10 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-wall text-ink-soft">
              <CalendarClock className="h-5 w-5" strokeWidth={1.6} />
            </span>
            <p className="mt-3 text-[13px] font-medium">A free day</p>
            <p className="mt-1 text-[12px] text-ink-soft">
              Click the + button or any slot on the grid to schedule a task.
            </p>
          </div>
        ) : (
          <>
            {allDay.length > 0 && (
              <ul className="mb-2 space-y-1.5">
                {allDay.map((t) => (
                  <li key={t.id}>
                    <AgendaRow task={t} onOpenTask={onOpenTask} onUpdateTask={onUpdateTask} />
                  </li>
                ))}
              </ul>
            )}
            <MotionConfig reducedMotion="never">
              <Reorder.Group
                axis="y"
                values={timed.map((t) => t.id)}
                onReorder={handleReorder}
                className="space-y-1.5"
              >
                {timed.map((t) => (
                  <DraggableAgendaRow
                    key={t.id}
                    task={t}
                    onOpenTask={onOpenTask}
                    onUpdateTask={onUpdateTask}
                  />
                ))}
              </Reorder.Group>
            </MotionConfig>
            {timed.length > 1 && (
              <p className="mt-3 px-2 text-[11px] text-ink-soft">
                Drag by the handle to reorder; tasks swap time slots.
              </p>
            )}
          </>
        )}
      </div>

      <WeekOverview date={date} today={today} tasks={tasks} />
    </div>
  );
};

const DraggableAgendaRow: React.FC<{
  task: ScheduleTask;
  onOpenTask: (task: ScheduleTask) => void;
  onUpdateTask: (id: string, patch: Partial<ScheduleTask>) => void;
}> = (props) => {
  const controls = useDragControls();
  return (
    <Reorder.Item
      value={props.task.id}
      dragListener={false}
      dragControls={controls}
      className="relative"
      whileDrag={{ scale: 1.02, zIndex: 10 }}
      transition={motionTransitions.springSnappy}
    >
      <AgendaRow {...props} onGrab={(e) => controls.start(e)} />
    </Reorder.Item>
  );
};

const AgendaRow: React.FC<{
  task: ScheduleTask;
  onOpenTask: (task: ScheduleTask) => void;
  onUpdateTask: (id: string, patch: Partial<ScheduleTask>) => void;
  onGrab?: (e: React.PointerEvent) => void;
}> = ({ task, onOpenTask, onUpdateTask, onGrab }) => {
  const color = TASK_COLORS[task.color ?? "sky"];
  return (
    <div className="flex items-center gap-2 rounded-xl border border-line bg-paper px-2 py-2">
      {onGrab ? (
        <button
          type="button"
          onPointerDown={onGrab}
          aria-label={`Reorder ${task.title}`}
          className="flex h-7 w-4 shrink-0 cursor-grab touch-none items-center justify-center text-ink-soft hover:text-ink active:cursor-grabbing"
        >
          <GripVertical className="h-4 w-4" />
        </button>
      ) : (
        <span className="w-4 shrink-0" />
      )}
      <button
        type="button"
        onClick={() => onUpdateTask(task.id, { done: !task.done })}
        aria-label={task.done ? `Mark ${task.title} as not done` : `Mark ${task.title} as done`}
        className={cn(
          "flex h-[18px] w-[18px] shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors",
          task.done ? "bg-neel text-paper" : "border border-line hover:border-neel",
        )}
      >
        {task.done && <Check className="h-3 w-3" strokeWidth={3} />}
      </button>
      <button
        type="button"
        onClick={() => onOpenTask(task)}
        className="min-w-0 flex-1 cursor-pointer text-left"
      >
        <p
          className={cn(
            "truncate text-[13px] font-medium",
            task.done && "text-ink-soft line-through",
          )}
        >
          {task.title}
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-ink-soft">
          <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", color.dot)} />
          {task.start === null ? "All day" : formatRange(task.start, task.duration)}
          {task.loggedMinutes ? (
            <span className="inline-flex items-center gap-0.5 rounded bg-neel/10 px-1.5 py-px text-[10.5px] font-medium text-neel tabular-nums">
              <Timer className="h-2.5 w-2.5" />
              {formatDuration(task.loggedMinutes)}
            </span>
          ) : null}
        </p>
      </button>
    </div>
  );
};

const WeekOverview: React.FC<{
  date: string;
  today: string;
  tasks: ScheduleTask[];
}> = ({ date, today, tasks }) => {
  const days = weekDays(date);
  const weekStart = days[0] ?? date;
  const weekEnd = days[6] ?? date;
  const week = new Set(days);
  const inWeek = tasks.filter((t) => week.has(t.date));

  const counts = useMemo(() => {
    let notStarted = 0;
    let inProgress = 0;
    let overdue = 0;
    let completed = 0;
    for (const t of inWeek) {
      if (t.done) completed++;
      else if (t.overdue || t.date < today) overdue++;
      else if (t.loggedMinutes) inProgress++;
      else notStarted++;
    }
    return [
      { id: "todo", label: "Not started", color: "bg-neel", count: notStarted },
      { id: "doing", label: "In progress", color: "bg-haldi", count: inProgress },
      { id: "late", label: "Overdue", color: "bg-sindoor", count: overdue },
      { id: "done", label: "Completed", color: "bg-tulsi", count: completed },
    ];
  }, [inWeek, today]);

  return (
    <div className="border-t border-line p-3">
      <section className="rounded-xl border border-line bg-paper px-4 pt-3.5 pb-2">
        <div className="flex items-baseline justify-between">
          <p className="text-[11.5px] text-ink-soft">Tasks overview</p>
          <p className="text-[11px] text-ink-soft tabular-nums">
            {formatMonthDay(weekStart)} –{" "}
            {sameMonth(weekStart, weekEnd) ? dayOfMonth(weekEnd) : formatMonthDay(weekEnd)}
          </p>
        </div>
        <h3 className="mt-0.5 text-[15px] font-semibold tracking-tight">Everything at a glance</h3>

        <div className="mt-3 flex h-2.5 gap-[3px]">
          {inWeek.length === 0 ? (
            <span className="h-full flex-1 rounded-full border border-line bg-muted" />
          ) : (
            counts
              .filter((c) => c.count > 0)
              .map((c) => (
                <span
                  key={c.id}
                  className={cn(
                    "h-full min-w-2.5 rounded-full transition-[flex-grow] duration-500 ease-out",
                    c.color,
                  )}
                  style={{ flexGrow: c.count, backgroundImage: STRIPES }}
                />
              ))
          )}
        </div>

        <ul className="mt-2">
          {counts.map((c, i) => (
            <li
              key={c.id}
              className={cn(
                "flex h-8 items-center gap-2.5 text-[12.5px]",
                i > 0 && "border-t border-line",
                !c.count && "opacity-55",
              )}
            >
              <span className={cn("h-2 w-2 rounded-full", c.color)} />
              <span className="flex-1">{c.label}</span>
              <span className="text-ink-soft tabular-nums">
                {c.count} {c.count === 1 ? "task" : "tasks"}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

/* ---------------- TaskComposerModal ---------------- */

const TaskComposerModal: React.FC<{
  draft: { task?: ScheduleTask; date: string; start: number | null; duration?: number };
  onClose: () => void;
  onSave: (task: Omit<ScheduleTask, "id">) => void;
  onDelete?: () => void;
}> = ({ draft, onClose, onSave, onDelete }) => {
  const [title, setTitle] = useState(draft.task?.title ?? "");
  const [date, setDate] = useState(draft.task?.date ?? draft.date);
  // null means all day; it stays null unless the user picks a time
  const [start, setStart] = useState<number | null>(draft.task ? draft.task.start : draft.start);
  const [duration, setDuration] = useState<number>(draft.task?.duration ?? draft.duration ?? 60);
  const [color, setColor] = useState<ScheduleTaskColor>(draft.task?.color ?? "sky");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      date,
      start,
      duration,
      done: draft.task?.done ?? false,
      color,
      loggedMinutes: draft.task?.loggedMinutes,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4"
    >
      <motion.form
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={motionTransitions.springSnappy}
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        className="w-full max-w-md rounded-xl border border-line bg-paper p-5 shadow-sm"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-[15px] font-semibold">
            {draft.task ? "Edit task" : "Schedule task"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-ink-soft hover:bg-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3.5">
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title (e.g. System design)"
            className="w-full rounded-lg border border-line bg-transparent px-3 py-2 text-[13.5px] outline-none focus:border-ring"
          />

          <div className="grid grid-cols-3 gap-2">
            <label className="text-[11.5px] text-ink-soft">
              Date
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line bg-transparent px-2 py-1.5 text-[12.5px] text-ink"
              />
            </label>
            <label className="text-[11.5px] text-ink-soft">
              Start
              <input
                type="time"
                value={formatTime(start ?? DEFAULT_START_MINUTE)}
                disabled={start === null}
                onChange={(e) => {
                  const [h = 0, m = 0] = e.target.value.split(":").map(Number);
                  setStart(h * 60 + m);
                }}
                className="mt-1 w-full rounded-card border border-line bg-transparent px-2 py-1.5 text-[12.5px] text-ink disabled:opacity-50"
              />
            </label>
            <label className="text-[11.5px] text-ink-soft">
              Duration (m)
              <input
                type="number"
                min={15}
                step={15}
                value={duration}
                onChange={(e) => setDuration(Math.max(15, Number(e.target.value)))}
                className="mt-1 w-full rounded-lg border border-line bg-transparent px-2 py-1.5 text-[12.5px] text-ink"
              />
            </label>
          </div>

          <label className="flex items-center gap-2 text-[12.5px] text-ink">
            <input
              type="checkbox"
              checked={start === null}
              onChange={(e) => setStart(e.target.checked ? null : DEFAULT_START_MINUTE)}
            />
            All day
          </label>

          <div className="flex items-center gap-2 pt-1">
            {COLOR_ORDER.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                aria-label={TASK_COLORS[c].label}
                className={cn(
                  "h-5 w-5 cursor-pointer rounded-full transition-transform",
                  TASK_COLORS[c].swatch,
                  color === c && "scale-110 ring-2 ring-neel ring-offset-2",
                )}
              />
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between">
          {onDelete ? (
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-sindoor hover:bg-sindoor-soft"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-line px-3 py-1.5 text-[13px] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-neel px-3.5 py-1.5 text-[13px] font-medium text-paper hover:bg-neel/90"
            >
              Save
            </button>
          </div>
        </div>
      </motion.form>
    </motion.div>
  );
};
