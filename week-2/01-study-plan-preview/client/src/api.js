async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const text = await response.text();
  const body = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const error = new Error(body?.error || `Request failed with ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return body;
}

export const api = {
  listGoals: () => request('/goals'),
  createGoal: (goal) => request('/goals', { method: 'POST', body: JSON.stringify(goal) }),
  previewPlan: (goalId) => request('/plans/preview', { method: 'POST', body: JSON.stringify({ goalId }) }),
  confirmPlan: (payload) => request('/plans/confirm', { method: 'POST', body: JSON.stringify(payload) }),
  listPlans: (goalId) => request(`/plans?goalId=${goalId}`),
};
