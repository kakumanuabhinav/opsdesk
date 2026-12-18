import { useState } from 'react';
import Button from '../common/Button.jsx';
import Input from '../common/Input.jsx';

const categories = ['Server', 'Database', 'Network', 'Application', 'Security', 'Other'];
const priorities = ['Critical', 'High', 'Medium', 'Low'];

export default function IncidentForm({ initialValues = {}, onSubmit, onCancel, submitLabel = 'Save incident' }) {
	const [values, setValues] = useState({
		title: initialValues.title || '',
		description: initialValues.description || '',
		category: initialValues.category || 'Application',
		priority: initialValues.priority || 'Medium',
	});
	const [error, setError] = useState('');
	const [saving, setSaving] = useState(false);

	function update(event) {
		setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
	}

	async function submit(event) {
		event.preventDefault();
		setError('');
		setSaving(true);
		try { await onSubmit(values); } catch (requestError) { setError(requestError); }
		finally { setSaving(false); }
	}

	return (
		<form className="form-stack" onSubmit={submit}>
			{error && <div className="alert alert-error" role="alert">{error}</div>}
			<Input label="Title" name="title" value={values.title} onChange={update} required minLength={3} maxLength={160} placeholder="e.g. Production database latency" />
			<div className="field"><label htmlFor="incident-description">Description</label><textarea id="incident-description" name="description" value={values.description} onChange={update} required minLength={5} maxLength={10000} rows={5} placeholder="Describe the impact and what you have observed." /></div>
			<div className="form-grid">
				<div className="field"><label htmlFor="incident-category">Category</label><select id="incident-category" name="category" value={values.category} onChange={update}>{categories.map((category) => <option key={category}>{category}</option>)}</select></div>
				<div className="field"><label htmlFor="incident-priority">Priority</label><select id="incident-priority" name="priority" value={values.priority} onChange={update}>{priorities.map((priority) => <option key={priority}>{priority}</option>)}</select></div>
			</div>
			<div className="form-actions">
				{onCancel && <Button type="button" variant="quiet" onClick={onCancel}>Cancel</Button>}
				<Button type="submit" loading={saving}>{submitLabel}</Button>
			</div>
		</form>
	);
}
