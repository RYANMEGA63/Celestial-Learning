import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export const getDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  if (!db) {
    db = await SQLite.openDatabaseAsync('celestial_learning.db');
    await initializeDatabase(db);
  }
  return db;
};

const initializeDatabase = async (database: SQLite.SQLiteDatabase) => {
  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT '#7c3aed',
      icon TEXT NOT NULL DEFAULT 'book',
      coefficient REAL NOT NULL DEFAULT 1.0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS grades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL,
      subject_name TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'exam',
      value REAL NOT NULL,
      base REAL NOT NULL DEFAULT 20,
      coefficient REAL NOT NULL DEFAULT 1.0,
      date TEXT NOT NULL,
      note TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS chapters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      mastered INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS lessons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      chapter_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      summary TEXT,
      mastered INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS lesson_formulas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lesson_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      latex TEXT NOT NULL,
      category TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS lesson_images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lesson_id INTEGER NOT NULL,
      uri TEXT NOT NULL,
      caption TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS lesson_grades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lesson_id INTEGER NOT NULL,
      value REAL NOT NULL,
      base REAL NOT NULL DEFAULT 20,
      date TEXT NOT NULL,
      note TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS remarks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lesson_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'normal',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      subject_id INTEGER,
      subject_name TEXT,
      date_time TEXT NOT NULL,
      repeat_type TEXT NOT NULL DEFAULT 'once',
      priority TEXT NOT NULL DEFAULT 'normal',
      done INTEGER NOT NULL DEFAULT 0,
      notification_id TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Migration: create lesson_formulas to replace old formulas
    -- Drop old tables that used subject_id
    DROP TABLE IF EXISTS subject_images;
  `);
};

// ─── Subjects ───────────────────────────────────────────
export const getSubjects = async () => {
  const database = await getDatabase();
  return database.getAllAsync<Subject>('SELECT * FROM subjects ORDER BY name ASC');
};

export const insertSubject = async (subject: Omit<Subject, 'id' | 'created_at'>) => {
  const database = await getDatabase();
  const result = await database.runAsync(
    'INSERT INTO subjects (name, color, icon, coefficient) VALUES (?, ?, ?, ?)',
    [subject.name, subject.color, subject.icon, subject.coefficient]
  );
  return result.lastInsertRowId;
};

export const updateSubject = async (subject: Subject) => {
  const database = await getDatabase();
  await database.runAsync(
    'UPDATE subjects SET name=?, color=?, icon=?, coefficient=? WHERE id=?',
    [subject.name, subject.color, subject.icon, subject.coefficient, subject.id]
  );
};

export const deleteSubject = async (id: number) => {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM subjects WHERE id=?', [id]);
};

// ─── Grades ─────────────────────────────────────────────
export const getGrades = async () => {
  const database = await getDatabase();
  return database.getAllAsync<Grade>('SELECT * FROM grades ORDER BY date DESC');
};

export const getGradesBySubject = async (subjectId: number) => {
  const database = await getDatabase();
  return database.getAllAsync<Grade>(
    'SELECT * FROM grades WHERE subject_id=? ORDER BY date DESC', [subjectId]
  );
};

export const insertGrade = async (grade: Omit<Grade, 'id' | 'created_at'>) => {
  const database = await getDatabase();
  const result = await database.runAsync(
    'INSERT INTO grades (subject_id, subject_name, type, value, base, coefficient, date, note) VALUES (?,?,?,?,?,?,?,?)',
    [grade.subject_id, grade.subject_name, grade.type, grade.value, grade.base, grade.coefficient, grade.date, grade.note ?? null]
  );
  return result.lastInsertRowId;
};

export const deleteGrade = async (id: number) => {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM grades WHERE id=?', [id]);
};

// ─── Chapters ────────────────────────────────────────────
export const getChaptersBySubject = async (subjectId: number) => {
  const database = await getDatabase();
  return database.getAllAsync<Chapter>(
    'SELECT * FROM chapters WHERE subject_id=? ORDER BY created_at ASC', [subjectId]
  );
};

export const insertChapter = async (subjectId: number, title: string) => {
  const database = await getDatabase();
  const result = await database.runAsync(
    'INSERT INTO chapters (subject_id, title, mastered) VALUES (?,?,0)',
    [subjectId, title]
  );
  return result.lastInsertRowId;
};

export const updateChapterMastered = async (id: number, mastered: boolean) => {
  const database = await getDatabase();
  await database.runAsync('UPDATE chapters SET mastered=? WHERE id=?', [mastered ? 1 : 0, id]);
};

export const deleteChapter = async (id: number) => {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM chapters WHERE id=?', [id]);
};

// ─── Lessons ─────────────────────────────────────────────
export const getLessonsByChapter = async (chapterId: number) => {
  const database = await getDatabase();
  return database.getAllAsync<Lesson>(
    'SELECT * FROM lessons WHERE chapter_id=? ORDER BY created_at ASC', [chapterId]
  );
};

export const insertLesson = async (chapterId: number, title: string, summary?: string) => {
  const database = await getDatabase();
  const result = await database.runAsync(
    'INSERT INTO lessons (chapter_id, title, summary, mastered) VALUES (?,?,?,0)',
    [chapterId, title, summary ?? null]
  );
  return result.lastInsertRowId;
};

export const updateLessonMastered = async (id: number, mastered: boolean) => {
  const database = await getDatabase();
  await database.runAsync('UPDATE lessons SET mastered=? WHERE id=?', [mastered ? 1 : 0, id]);
};

export const deleteLesson = async (id: number) => {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM lessons WHERE id=?', [id]);
};

// ─── Formulas (linked to lessons) ────────────────────────
export const getFormulasByLesson = async (lessonId: number) => {
  const database = await getDatabase();
  return database.getAllAsync<Formula>(
    'SELECT * FROM lesson_formulas WHERE lesson_id=? ORDER BY category ASC, title ASC', [lessonId]
  );
};

export const insertFormula = async (formula: Omit<Formula, 'id' | 'created_at'>) => {
  const database = await getDatabase();
  const result = await database.runAsync(
    'INSERT INTO lesson_formulas (lesson_id, title, latex, category) VALUES (?,?,?,?)',
    [formula.lesson_id, formula.title, formula.latex, formula.category ?? null]
  );
  return result.lastInsertRowId;
};

export const deleteFormula = async (id: number) => {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM lesson_formulas WHERE id=?', [id]);
};

// ─── Lesson Images ───────────────────────────────────────
export const getImagesByLesson = async (lessonId: number) => {
  const database = await getDatabase();
  return database.getAllAsync<LessonImage>(
    'SELECT * FROM lesson_images WHERE lesson_id=? ORDER BY created_at DESC', [lessonId]
  );
};

export const insertImage = async (lessonId: number, uri: string, caption?: string) => {
  const database = await getDatabase();
  const result = await database.runAsync(
    'INSERT INTO lesson_images (lesson_id, uri, caption) VALUES (?,?,?)',
    [lessonId, uri, caption ?? null]
  );
  return result.lastInsertRowId;
};

export const deleteImage = async (id: number) => {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM lesson_images WHERE id=?', [id]);
};

// ─── Lesson Grades (Notes Contrôles) ─────────────────────
export const getLessonGrades = async (lessonId: number) => {
  const database = await getDatabase();
  return database.getAllAsync<LessonGrade>(
    'SELECT * FROM lesson_grades WHERE lesson_id=? ORDER BY date DESC', [lessonId]
  );
};

export const insertLessonGrade = async (grade: Omit<LessonGrade, 'id' | 'created_at'>) => {
  const database = await getDatabase();
  const result = await database.runAsync(
    'INSERT INTO lesson_grades (lesson_id, value, base, date, note) VALUES (?,?,?,?,?)',
    [grade.lesson_id, grade.value, grade.base, grade.date, grade.note ?? null]
  );
  return result.lastInsertRowId;
};

export const deleteLessonGrade = async (id: number) => {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM lesson_grades WHERE id=?', [id]);
};

// ─── Remarks ─────────────────────────────────────────────
export const getRemarksByLesson = async (lessonId: number) => {
  const database = await getDatabase();
  return database.getAllAsync<Remark>(
    'SELECT * FROM remarks WHERE lesson_id=? ORDER BY created_at DESC', [lessonId]
  );
};

export const insertRemark = async (lessonId: number, content: string, priority: string = 'normal') => {
  const database = await getDatabase();
  const result = await database.runAsync(
    'INSERT INTO remarks (lesson_id, content, priority) VALUES (?,?,?)',
    [lessonId, content, priority]
  );
  return result.lastInsertRowId;
};

export const deleteRemark = async (id: number) => {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM remarks WHERE id=?', [id]);
};

// ─── Reminders ───────────────────────────────────────────
export const getReminders = async () => {
  const database = await getDatabase();
  return database.getAllAsync<Reminder>(
    'SELECT * FROM reminders ORDER BY date_time ASC'
  );
};

export const insertReminder = async (reminder: Omit<Reminder, 'id' | 'created_at'>) => {
  const database = await getDatabase();
  const result = await database.runAsync(
    'INSERT INTO reminders (title, description, subject_id, subject_name, date_time, repeat_type, priority, done, notification_id) VALUES (?,?,?,?,?,?,?,?,?)',
    [
      reminder.title, reminder.description ?? null,
      reminder.subject_id ?? null, reminder.subject_name ?? null,
      reminder.date_time, reminder.repeat_type, reminder.priority,
      0, reminder.notification_id ?? null
    ]
  );
  return result.lastInsertRowId;
};

export const updateReminderDone = async (id: number, done: boolean) => {
  const database = await getDatabase();
  await database.runAsync('UPDATE reminders SET done=? WHERE id=?', [done ? 1 : 0, id]);
};

export const deleteReminder = async (id: number) => {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM reminders WHERE id=?', [id]);
};

// ─── Types ───────────────────────────────────────────────
export interface Subject {
  id: number;
  name: string;
  color: string;
  icon: string;
  coefficient: number;
  created_at: string;
}

export interface Grade {
  id: number;
  subject_id: number;
  subject_name: string;
  type: 'exam' | 'test' | 'tp' | 'homework';
  value: number;
  base: number;
  coefficient: number;
  date: string;
  note?: string;
  created_at: string;
}

export interface Chapter {
  id: number;
  subject_id: number;
  title: string;
  mastered: number;
  created_at: string;
}

export interface Lesson {
  id: number;
  chapter_id: number;
  title: string;
  summary?: string;
  mastered: number;
  created_at: string;
}

export interface Formula {
  id: number;
  lesson_id: number;
  title: string;
  latex: string;
  category?: string;
  created_at: string;
}

export interface LessonImage {
  id: number;
  lesson_id: number;
  uri: string;
  caption?: string;
  created_at: string;
}

export interface LessonGrade {
  id: number;
  lesson_id: number;
  value: number;
  base: number;
  date: string;
  note?: string;
  created_at: string;
}

export interface Remark {
  id: number;
  lesson_id: number;
  content: string;
  priority: 'high' | 'normal' | 'low';
  created_at: string;
}

export interface Reminder {
  id: number;
  title: string;
  description?: string;
  subject_id?: number;
  subject_name?: string;
  date_time: string;
  repeat_type: 'once' | 'daily' | 'weekly';
  priority: 'high' | 'normal' | 'low';
  done: number;
  notification_id?: string;
  created_at: string;
}
