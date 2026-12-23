export const PRIORITIES = ['Low', 'Medium', 'High'];
export const STATUSES = ['Pending', 'Done'];

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isValidId = (id) => UUID_RE.test(id);

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/**
 * Validates a task payload.
 * partial = true is used for PATCH: only the fields that are sent are checked,
 * but at least one valid field must be present.
 * Returns { errors: string[], data: object } where data uses database column names.
 */
export function validateTask(body, { partial = false } = {}) {
  const errors = [];
  const data = {};
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: ['Request body must be a JSON object'], data };
  }
  const has = (k) => body[k] !== undefined;

  if (!partial || has('title')) {
    if (typeof body.title !== 'string' || body.title.trim() === '') errors.push('Title is required');
    else if (body.title.trim().length > 150) errors.push('Title must be 150 characters or fewer');
    else data.title = body.title.trim();
  }

  if (has('description')) {
    if (typeof body.description !== 'string') errors.push('Description must be text');
    else if (body.description.length > 1000) errors.push('Description must be 1000 characters or fewer');
    else data.description = body.description.trim();
  } else if (!partial) {
    data.description = '';
  }

  if (!partial || has('priority')) {
    if (!PRIORITIES.includes(body.priority)) errors.push('Priority must be one of: Low, Medium, High');
    else data.priority = body.priority;
  }

  if (!partial || has('dueDate')) {
    if (!body.dueDate) errors.push('Due date is required');
    else if (!isValidDate(body.dueDate)) errors.push('Due date must be a valid date in YYYY-MM-DD format');
    else data.due_date = body.dueDate;
  }

  if (has('status')) {
    if (!STATUSES.includes(body.status)) errors.push('Status must be either Pending or Done');
    else data.status = body.status;
  } else if (!partial) {
    data.status = 'Pending';
  }

  if (partial && errors.length === 0 && Object.keys(data).length === 0) {
    errors.push('Provide at least one field to update: title, description, priority, dueDate or status');
  }
  return { errors, data };
}

// Convert a database row (snake_case) into the API shape (camelCase)
export const toApi = (row) => ({
  id: row.id,
  title: row.title,
  description: row.description,
  priority: row.priority,
  dueDate: row.due_date,
  status: row.status,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});
