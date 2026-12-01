/** Central configuration & storage keys for TagSci Student Hub. */

export const GRADES = ['G7', 'G8', 'G9', 'G10', 'G11', 'G12'];

export const PATHS = {
  manifest: './data/manifest.json',
  sslg: './data/sslg.json',
  searchIndex: './data/search-index.json',
  grade: (grade) => `./data/grades/${grade.toLowerCase()}.json`,
};

export const ADMIN_WORKER_URL = 'https://student-hub.tagsci.workers.dev';

export const STORAGE_KEYS = {
  grade: 'tsh_grade',
  theme: 'tsh_theme',
  bookmarks: 'tsh_bookmarks',
  completedEvents: 'tsh_completed_events',
  srsProgress: 'tsh_srs_progress',
  testResults: 'tsh_test_results',
  adminToken: 'tsh_admin_token',
};

export const IDB_CONFIG = {
  dbName: 'tagsci_student_hub',
  version: 1,
  store: 'shards',
};
