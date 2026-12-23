import { useEffect, useState } from 'react';
import { PlusIcon } from './Icons.jsx';

const EMPTY = { title: '', description: '', priority: 'Medium', dueDate: '', status: 'Pending' };

function validate(values) {
  const errors = {};
  if (!values.title.trim()) errors.title = 'Title is required';
  else if (values.title.trim().length > 150) errors.title = 'Title must be 150 characters or fewer';
  if (values.description.length > 1000) errors.description = 'Description must be 1000 characters or fewer';
  if (!['Low', 'Medium', 'High'].includes(values.priority)) errors.priority = 'Choose a priority';
  if (!values.dueDate) errors.dueDate = 'Due date is required';
  else if (Number.isNaN(new Date(values.dueDate).getTime())) errors.dueDate = 'Enter a valid date';
  return errors;
}

// Used for both "Add task" and "Edit task" (pre-filled when editingTask is set)
export default function TaskForm({ editingTask, onSubmit, onCancel }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    setValues(editingTask ? {
      title: editingTask.title,
      description: editingTask.description || '',
      priority: editingTask.priority,
      dueDate: editingTask.dueDate,
      status: editingTask.status,
    } : EMPTY);
    setErrors({});
    setSubmitError('');
  }, [editingTask]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return; // stop before sending to the API
    setSaving(true);
    setSubmitError('');
    try {
      await onSubmit({ ...values, title: values.title.trim(), description: values.description.trim() });
      if (!editingTask) setValues(EMPTY);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className={`card form ${editingTask ? 'is-editing' : ''}`} onSubmit={handleSubmit} noValidate>
      <div className="form-head">
        <h2>{editingTask ? 'Edit task' : 'Add a new task'}</h2>
        <p>{editingTask ? 'Update the details and save your changes.' : 'Capture an assignment, quiz or deadline.'}</p>
      </div>

      <label htmlFor="title">Title *</label>
      <input id="title" name="title" value={values.title} onChange={handleChange}
        placeholder="e.g. Finish Web Tech assignment" className={errors.title ? 'invalid' : ''} />
      {errors.title && <p className="field-error">{errors.title}</p>}

      <label htmlFor="description">Description</label>
      <textarea id="description" name="description" rows="3" value={values.description}
        onChange={handleChange} placeholder="Optional details" className={errors.description ? 'invalid' : ''} />
      {errors.description && <p className="field-error">{errors.description}</p>}

      <div className="row">
        <div className="col">
          <label htmlFor="priority">Priority *</label>
          <select id="priority" name="priority" value={values.priority} onChange={handleChange}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
          {errors.priority && <p className="field-error">{errors.priority}</p>}
        </div>
        <div className="col">
          <label htmlFor="dueDate">Due date *</label>
          <input id="dueDate" name="dueDate" type="date" value={values.dueDate}
            onChange={handleChange} className={errors.dueDate ? 'invalid' : ''} />
          {errors.dueDate && <p className="field-error">{errors.dueDate}</p>}
        </div>
      </div>

      {editingTask && (
        <>
          <label htmlFor="status">Status</label>
          <select id="status" name="status" value={values.status} onChange={handleChange}>
            <option>Pending</option>
            <option value="Done">Completed</option>
          </select>
        </>
      )}

      {submitError && <p className="alert alert-error">{submitError}</p>}

      <div className="form-actions">
        <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
          {!saving && !editingTask && <PlusIcon width={16} height={16} />}
          {saving ? 'Saving…' : editingTask ? 'Save changes' : 'Add task'}
        </button>
        {editingTask && (
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={saving}>Cancel</button>
        )}
      </div>
    </form>
  );
}
