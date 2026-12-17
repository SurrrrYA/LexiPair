export type LearningState = {
  done: string[];
  wrong: string[];
  notes: Record<string, string>;
  lastDay: string;
  streak: number;
};

const KEY = "lexipair-learning-v1";
const empty = (): LearningState => ({ done: [], wrong: [], notes: {}, lastDay: "", streak: 0 });

export function readLearning(): LearningState {
  if (typeof window === "undefined") return empty();
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) || "{}") as Partial<LearningState>;
    return {
      done: Array.isArray(raw.done) ? raw.done.filter((x): x is string => typeof x === "string") : [],
      wrong: Array.isArray(raw.wrong) ? raw.wrong.filter((x): x is string => typeof x === "string") : [],
      notes: raw.notes && typeof raw.notes === "object" ? raw.notes : {},
      lastDay: typeof raw.lastDay === "string" ? raw.lastDay : "",
      streak: typeof raw.streak === "number" ? raw.streak : 0,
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

export function markQuiz(slug: string, correct: boolean) {
  const state = readLearning();
  if (correct) {
    if (!state.done.includes(slug)) state.done.push(slug);
    state.wrong = state.wrong.filter(item => item !== slug);
  } else if (!state.wrong.includes(slug)) {
    state.wrong.push(slug);
  }
  save(state);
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
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const state = readLearning();
  if (state.lastDay === today) return state;
  const yesterday = new Date(now.getTime() - 86400000);
  const ymd = `${yesterday.getFullYear()}-${pad(yesterday.getMonth() + 1)}-${pad(yesterday.getDate())}`;
  state.streak = state.lastDay === ymd ? state.streak + 1 : 1;
  state.lastDay = today;
  save(state);
  return state;
}
