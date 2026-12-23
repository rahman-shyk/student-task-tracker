import { Router } from 'express';
import { supabase } from '../db.js';
import { validateTask, isValidId, toApi, STATUSES } from '../validation.js';

const router = Router();
const TABLE = 'tasks';
const notFound = (res) => res.status(404).json({ message: 'Task not found' });

// GET /api/items — all tasks (optional ?status=Pending|Done and ?search=text)
router.get('/', async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = supabase.from(TABLE).select('*').order('created_at', { ascending: false });
    if (status !== undefined && status !== '' && status !== 'All') {
      if (!STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Status filter must be Pending, Done or All' });
      }
      query = query.eq('status', status);
    }
    if (typeof search === 'string' && search.trim()) {
      const term = search.trim().replace(/[%,()]/g, ' ');
      query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%`);
    }
    const { data, error } = await query;
    if (error) throw error;
    return res.status(200).json(data.map(toApi));
  } catch (err) {
    console.error('GET /api/items failed:', err.message);
    return res.status(500).json({ message: 'Could not load tasks. Please try again later.' });
  }
});

// GET /api/items/:id — one task
router.get('/:id', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return notFound(res);
    const { data, error } = await supabase.from(TABLE).select('*').eq('id', req.params.id).maybeSingle();
    if (error) throw error;
    if (!data) return notFound(res);
    return res.status(200).json(toApi(data));
  } catch (err) {
    console.error('GET /api/items/:id failed:', err.message);
    return res.status(500).json({ message: 'Could not load the task. Please try again later.' });
  }
});

// POST /api/items — create a task
router.post('/', async (req, res) => {
  try {
    const { errors, data: payload } = validateTask(req.body);
    if (errors.length) return res.status(400).json({ message: errors.join('. '), errors });
    const { data, error } = await supabase.from(TABLE).insert(payload).select().single();
    if (error) throw error;
    return res.status(201).json(toApi(data));
  } catch (err) {
    console.error('POST /api/items failed:', err.message);
    return res.status(500).json({ message: 'Could not create the task. Please try again later.' });
  }
});

// PUT (full update) and PATCH (partial update, e.g. one-click status toggle)
async function updateTask(req, res, partial) {
  try {
    if (!isValidId(req.params.id)) return notFound(res);
    const { errors, data: payload } = validateTask(req.body, { partial });
    if (errors.length) return res.status(400).json({ message: errors.join('. '), errors });
    const { data, error } = await supabase
      .from(TABLE).update(payload).eq('id', req.params.id).select().maybeSingle();
    if (error) throw error;
    if (!data) return notFound(res);
    return res.status(200).json(toApi(data));
  } catch (err) {
    console.error(`${req.method} /api/items/:id failed:`, err.message);
    return res.status(500).json({ message: 'Could not update the task. Please try again later.' });
  }
}
router.put('/:id', (req, res) => updateTask(req, res, false));
router.patch('/:id', (req, res) => updateTask(req, res, true));

// DELETE /api/items/:id — delete a task
router.delete('/:id', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) return notFound(res);
    const { data, error } = await supabase.from(TABLE).delete().eq('id', req.params.id).select().maybeSingle();
    if (error) throw error;
    if (!data) return notFound(res);
    return res.status(200).json({ message: 'Task deleted successfully', task: toApi(data) });
  } catch (err) {
    console.error('DELETE /api/items/:id failed:', err.message);
    return res.status(500).json({ message: 'Could not delete the task. Please try again later.' });
  }
});

export default router;
