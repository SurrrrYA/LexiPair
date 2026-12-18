export type SrsCard = { due: string; interval: number; reps: number };
export type LearningState = {
  done: string[];
  wrong: string[];
  notes: Record<string, string>;
  srs: Record<string, SrsCard>;
  activity: Record<string, number>;
  lastDay: string;
  streak: number;
};

const KEY = "lexipair-learning-v1";
const empty = (): LearningState => ({ done: [], wrong: [], notes: {}, srs: {}, activity: {}, lastDay: "", streak: 0 });
const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const todayKey = () => ymd(new Date());
export const dayKey = (offset = 0) => { const d = new Date(); d.setDate(d.getDate() + offset); return ymd(d); };

function calcStreak(activity: Record<string, number>) {
  const cursor = new Date();
  if (!(activity[ymd(cursor)] > 0)) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while ((activity[ymd(cursor)] || 0) > 0) {
    count++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

export function readLearning(): LearningState {
  if (typeof window === "undefined") return empty();
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) || "{}") as Partial<LearningState>;
    const notes = raw.notes && typeof raw.notes === "object" && !Array.isArray(raw.notes) ? raw.notes : {};
    const srs = raw.srs && typeof raw.srs === "object" && !Array.isArray(raw.srs) ? raw.srs : {};
    const activity = raw.activity && typeof raw.activity === "object" && !Array.isArray(raw.activity) ? raw.activity : {};
    return {
      done: Array.isArray(raw.done) ? raw.done.filter((x): x is string => typeof x === "string") : [],
      wrong: Array.isArray(raw.wrong) ? raw.wrong.filter((x): x is string => typeof x === "string") : [],
      notes, srs, activity,
      lastDay: typeof raw.lastDay === "string" ? raw.lastDay : "",
      streak: typeof raw.streak === "number" ? raw.streak : calcStreak(activity),
    };
  } catch {
    return empty();
  }
}

function save(state: LearningState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
    window.dispatchEvent(new Event("lexipair-learning"));
  } catch { /* storage optional */ }
}

function bumpActivity(state: LearningState) {
  const today = todayKey();
  state.activity = { ...state.activity, [today]: (state.activity[today] || 0) + 1 };
}

export function markQuiz(slug: string, correct: boolean) {
  const state = readLearning();
  if (correct) {
    if (!state.done.includes(slug)) state.done.push(slug);
    state.wrong = state.wrong.filter(item => item !== slug);
    bumpActivity(state);
  } else if (!state.wrong.includes(slug)) {
    state.wrong.push(slug);
  }
  state.streak = calcStreak(state.activity);
  save(state);
}

export function reviewFlash(slug: string, correct: boolean) {
  const state = readLearning();
  const prev = state.srs[slug];
  if (correct) {
    const reps = (prev?.reps || 0) + 1;
    const interval = reps <= 1 ? 1 : reps === 2 ? 3 : reps === 3 ? 7 : reps === 4 ? 14 : 30;
    state.srs = { ...state.srs, [slug]: { due: dayKey(interval), interval, reps } };
    if (!state.done.includes(slug)) state.done.push(slug);
    state.wrong = state.wrong.filter(item => item !== slug);
    bumpActivity(state);
  } else {
    const reps = prev?.reps || 0;
    state.srs = { ...state.srs, [slug]: { due: dayKey(1), interval: 1, reps } };
    if (!state.wrong.includes(slug)) state.wrong.push(slug);
  }
  state.streak = calcStreak(state.activity);
  save(state);
}

export function duePairSlugs(state: LearningState) {
  const today = todayKey();
  const due = new Set<string>();
  state.wrong.forEach(slug => due.add(slug));
  Object.entries(state.srs).forEach(([slug, card]) => { if (card && card.due <= today) due.add(slug); });
  return due;
}

export function saveNote(slug: string, note: string) {
  const state = readLearning();
  if (note.trim()) state.notes = { ...state.notes, [slug]: note.trim() };
  else {
    const next = { ...state.notes };
    delete next[slug];
    state.notes = next;
  }
  save(state);
}

export function resetLearning() {
  save(empty());
}

export function recordVisit() {
  const state = readLearning();
  state.streak = calcStreak(state.activity);
  const today = todayKey();
  if (state.lastDay !== today) {
    state.lastDay = today;
    save(state);
  }
  return state;
}

export function exportLearning() {
  return JSON.stringify(readLearning(), null, 2);
}

export function importLearning(raw: string): { ok: boolean; error?: string } {
  try {
    const data = JSON.parse(raw) as Partial<LearningState>;
    if (!data || typeof data !== "object" || (!Array.isArray(data.done) && !data.notes && !data.srs)) return { ok: false, error: "Format tidak dikenali." };
    const clean: LearningState = {
      done: Array.isArray(data.done) ? data.done.filter((x): x is string => typeof x === "string") : [],
      wrong: Array.isArray(data.wrong) ? data.wrong.filter((x): x is string => typeof x === "string") : [],
      notes: data.notes && typeof data.notes === "object" ? data.notes : {},
      srs: data.srs && typeof data.srs === "object" ? data.srs : {},
      activity: data.activity && typeof data.activity === "object" ? data.activity : {},
      lastDay: typeof data.lastDay === "string" ? data.lastDay : "",
      streak: typeof data.streak === "number" ? data.streak : 0,
    };
    clean.streak = calcStreak(clean.activity);
    save(clean);
    return { ok: true };
  } catch {
    return { ok: false, error: "File JSON tidak valid." };
  }
}
