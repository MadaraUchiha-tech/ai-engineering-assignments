import React, { useEffect, useState } from 'react';
import { api } from './api.js';

const EMPTY_GOAL = {
  title: 'Frontend interview prep',
  topics: 'Hooks, Routing, Redux',
  deadline: '',
  hoursPerDay: 1.5,
  proficiency: 'Beginner',
};

function isoDaysFromNow(days) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export default function App() {
  const [goals, setGoals] = useState([]);
  const [goalForm, setGoalForm] = useState({ ...EMPTY_GOAL, deadline: isoDaysFromNow(4) });
  const [selectedGoalId, setSelectedGoalId] = useState('');
  const [preview, setPreview] = useState(null);
  const [plans, setPlans] = useState([]);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function refreshGoals() {
    const list = await api.listGoals();
    setGoals(list);
    if (!selectedGoalId && list.length) setSelectedGoalId(list[0]._id);
  }

  async function refreshPlans(goalId) {
    if (!goalId) return setPlans([]);
    setPlans(await api.listPlans(goalId));
  }

  useEffect(() => { refreshGoals().catch((e) => setError(e.message)); }, []);
  useEffect(() => { refreshPlans(selectedGoalId).catch((e) => setError(e.message)); }, [selectedGoalId]);

  async function onCreateGoal(event) {
    event.preventDefault();
    setError(''); setNotice(''); setBusy('create');
    try {
      const goal = await api.createGoal({
        title: goalForm.title,
        topics: goalForm.topics.split(',').map((t) => t.trim()).filter(Boolean),
        deadline: new Date(`${goalForm.deadline}T00:00:00.000Z`).toISOString(),
        hoursPerDay: Number(goalForm.hoursPerDay),
        proficiency: goalForm.proficiency,
      });
      await refreshGoals();
      setSelectedGoalId(goal._id);
      setPreview(null);
      setNotice('Goal saved.');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy('');
    }
  }

  async function onPreview() {
    if (!selectedGoalId) return;
    setError(''); setNotice(''); setBusy('preview');
    try {
      const result = await api.previewPlan(selectedGoalId);
      setPreview(result);
      setNotice('Preview generated. Nothing was saved yet.');
    } catch (e) {
      setPreview(null);
      setError(e.message);
    } finally {
      setBusy('');
    }
  }

  async function onConfirm() {
    if (!preview) return;
    setError(''); setNotice(''); setBusy('confirm');
    try {
      await api.confirmPlan({
        goalId: preview.goalId,
        goalVersion: preview.goalVersion,
        generatedPlan: preview.generatedPlan,
      });
      setNotice('Plan saved.');
      setPreview(null);
      await refreshPlans(preview.goalId);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy('');
    }
  }

  return (
    <main>
      <h1>StudyPilot - AI Study Plan</h1>
      <p className="lede">Preview a day-wise plan, then save it only if you are happy with it.</p>

      <section className="card">
        <h2>1. Study goal</h2>
        <form onSubmit={onCreateGoal} className="grid">
          <label>Title<input value={goalForm.title} onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })} /></label>
          <label>Topics (comma separated)<input value={goalForm.topics} onChange={(e) => setGoalForm({ ...goalForm, topics: e.target.value })} /></label>
          <label>Deadline<input type="date" value={goalForm.deadline} onChange={(e) => setGoalForm({ ...goalForm, deadline: e.target.value })} /></label>
          <label>Hours per day<input type="number" step="0.5" min="0.5" max="12" value={goalForm.hoursPerDay} onChange={(e) => setGoalForm({ ...goalForm, hoursPerDay: e.target.value })} /></label>
          <label>Proficiency
            <select value={goalForm.proficiency} onChange={(e) => setGoalForm({ ...goalForm, proficiency: e.target.value })}>
              <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
            </select>
          </label>
          <button type="submit" disabled={busy === 'create'}>{busy === 'create' ? 'Saving...' : 'Save goal'}</button>
        </form>
        <label className="select-row">Saved goals
          <select value={selectedGoalId} onChange={(e) => { setSelectedGoalId(e.target.value); setPreview(null); }}>
            <option value="">Select a goal</option>
            {goals.map((g) => <option key={g._id} value={g._id}>{g.title} - {g.hoursPerDay}h/day</option>)}
          </select>
        </label>
      </section>

      <section className="card">
        <h2>2. Preview the plan</h2>
        <div className="row">
          <button onClick={onPreview} disabled={!selectedGoalId || busy === 'preview'}>{busy === 'preview' ? 'Generating...' : 'Generate preview'}</button>
          <button className="secondary" onClick={onPreview} disabled={!selectedGoalId || busy === 'preview'}>Regenerate</button>
        </div>
        {preview && (
          <div className="preview">
            <p className="meta">{preview.days} days - {preview.availableHours} hours - goal version {preview.goalVersion.slice(0, 19)}Z</p>
            <pre data-testid="preview-text">{preview.generatedPlan}</pre>
            <button onClick={onConfirm} disabled={busy === 'confirm'}>{busy === 'confirm' ? 'Saving...' : 'Confirm and save this plan'}</button>
          </div>
        )}
      </section>

      <section className="card">
        <h2>3. Saved plans</h2>
        {plans.length === 0 ? <p className="muted">No saved plans for this goal yet.</p> : (
          <ul className="plans">
            {plans.map((plan) => (
              <li key={plan._id}>
                <strong>{new Date(plan.createdAt).toLocaleString()}</strong> - {plan.days} days, {plan.availableHours} hours
                <pre>{plan.planText}</pre>
              </li>
            ))}
          </ul>
        )}
      </section>

      {notice && <p className="notice" role="status">{notice}</p>}
      {error && <p className="error" role="alert">{error}</p>}
    </main>
  );
}
