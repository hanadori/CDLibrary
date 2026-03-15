export const BORROW_DAYS = 7;       // loan period in days
export const PENALTY_PER_DAY = 2;  // PHP 2 per day overdue

/**
 * Returns today at midnight for consistent date arithmetic.
 */
export const today = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

/**
 * Given a borrow date string (ISO), return the due date ISO string.
 */
export const calcDueDate = (borrowDateISO) => {
  const d = new Date(borrowDateISO);
  d.setDate(d.getDate() + BORROW_DAYS);
  return d.toISOString();
};

/**
 * Calculate penalty from a due date ISO string.
 * Returns PHP amount (0 if not overdue).
 */
export const calcPenalty = (dueDateISO) => {
  const due = new Date(dueDateISO);
  due.setHours(0, 0, 0, 0);
  const now = today();
  const diffMs = now - due;
  if (diffMs <= 0) return 0;
  const daysOverdue = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return daysOverdue * PENALTY_PER_DAY;
};

/**
 * Format a date ISO string to a readable short date.
 */
export const formatDate = (isoString) => {
  const d = new Date(isoString);
  return d.toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/**
 * Generate a unique ID.
 */
export const generateId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2);
