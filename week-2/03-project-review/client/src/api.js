async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, { headers: { 'Content-Type': 'application/json' }, ...options });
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
  listRubrics: () => request('/rubrics'),
  createRubric: (rubric) => request('/rubrics', { method: 'POST', body: JSON.stringify(rubric) }),
  listSubmissions: () => request('/submissions'),
  createSubmission: (submission) => request('/submissions', { method: 'POST', body: JSON.stringify(submission) }),
  draftReview: (submissionId) => request(`/submissions/${submissionId}/reviews`, { method: 'POST' }),
  listReviews: (submissionId) => request(`/submissions/${submissionId}/reviews`),
  approve: (reviewId, finalFeedback) => request(`/reviews/${reviewId}/approve`, { method: 'PATCH', body: JSON.stringify({ finalFeedback }) }),
};
