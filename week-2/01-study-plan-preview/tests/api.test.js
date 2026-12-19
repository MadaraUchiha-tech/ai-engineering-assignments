import assert from 'node:assert/strict';
import { createApp } from '../server/index.js';
import { connectDatabase, disconnectDatabase } from '../server/db.js';
import { inclusiveDaysBetween, assertPlanWindow } from '../server/services/datePlan.js';
import { Plan } from '../server/models/Plan.js';

const results = [];
const httpLog = [];
function record(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const day = (offset) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString();
};

async function main() {
  await connectDatabase();
  const server = createApp().listen(0);
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;

  const call = async (method, path, body) => {
    const response = await fetch(`${base}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await response.text();
    httpLog.push(`${method} ${path} request=${body === undefined ? '-' : JSON.stringify(body).slice(0, 400)} -> ${response.status} response=${text.slice(0, 400)}`);
    return { status: response.status, body: text ? JSON.parse(text) : null };
  };

  // --- deterministic date logic ---
  const now = new Date('2026-12-19T10:00:00.000Z');
  record('inclusive days: deadline today = 1', inclusiveDaysBetween(now, new Date('2026-12-19T23:00:00.000Z')) === 1);
  record('inclusive days: 4 days ahead = 5', inclusiveDaysBetween(now, new Date('2026-12-23T00:00:00.000Z')) === 5);
  record('past deadline rejected', assertPlanWindow(new Date('2026-12-18T00:00:00.000Z'), now).ok === false);
  record('over 30 days rejected', assertPlanWindow(new Date('2027-02-01T00:00:00.000Z'), now).ok === false);

  // --- validation without any model call ---
  let r = await call('POST', '/api/goals', { title: 'x', topics: [], deadline: day(4), hoursPerDay: 1.5, proficiency: 'Beginner' });
  record('create goal: empty topics -> 400', r.status === 400, `status ${r.status}`);

  r = await call('POST', '/api/goals', { title: 'Frontend interview prep', topics: ['Hooks', 'Routing', 'Redux'], deadline: day(4), hoursPerDay: 1.5, proficiency: 'Beginner' });
  record('create goal: valid -> 201', r.status === 201, `status ${r.status}`);
  const goalId = r.body?._id;

  r = await call('POST', '/api/plans/preview', { goalId: 'not-an-id' });
  record('preview: invalid id -> 400', r.status === 400, `status ${r.status}`);

  r = await call('POST', '/api/plans/preview', { goalId: '507f1f77bcf86cd799439011' });
  record('preview: unknown goal -> 404', r.status === 404, `status ${r.status}`);

  const pastGoal = await call('POST', '/api/goals', { title: 'Past', topics: ['A'], deadline: day(-2), hoursPerDay: 1, proficiency: 'Beginner' });
  r = await call('POST', '/api/plans/preview', { goalId: pastGoal.body._id });
  record('preview: past deadline -> 400', r.status === 400, `status ${r.status}`);

  const longGoal = await call('POST', '/api/goals', { title: 'Long', topics: ['A'], deadline: day(40), hoursPerDay: 1, proficiency: 'Beginner' });
  r = await call('POST', '/api/plans/preview', { goalId: longGoal.body._id });
  record('preview: over 30 days -> 400', r.status === 400, `status ${r.status}`);

  r = await call('POST', '/api/plans/confirm', { goalId, goalVersion: new Date().toISOString(), generatedPlan: '   ' });
  record('confirm: blank text -> 400', r.status === 400, `status ${r.status}`);

  r = await call('POST', '/api/plans/confirm', { goalId, goalVersion: new Date().toISOString(), generatedPlan: 'Day 1: Hooks' });
  record('confirm: stale goal version -> 409', r.status === 409, `status ${r.status}`);

  r = await call('POST', '/api/plans/confirm', { goalId: '507f1f77bcf86cd799439011', goalVersion: new Date().toISOString(), generatedPlan: 'Day 1' });
  record('confirm: unknown goal -> 404', r.status === 404, `status ${r.status}`);

  const before = await Plan.countDocuments({ goalId });
  record('no plan was written by any failed call', before === 0, `plans ${before}`);

  // --- live model scenarios, only when a provider is configured ---
  if (process.env.GROQ_API_KEY || process.env.GEMINI_API_KEY || process.env.COHERE_API_KEY) {
    r = await call('POST', '/api/plans/preview', { goalId });
    const preview = r.body;
    record('live preview -> 200', r.status === 200, `status ${r.status}`);
    record('live preview: 5 inclusive days', preview?.days === 5, `days ${preview?.days}`);
    record('live preview: 7.5 hour budget', preview?.availableHours === 7.5, `hours ${preview?.availableHours}`);
    record('live preview: plain text plan returned', typeof preview?.generatedPlan === 'string' && preview.generatedPlan.length > 20);
    record('live preview wrote nothing to Mongo', (await Plan.countDocuments({ goalId })) === 0);

    r = await call('POST', '/api/plans/confirm', { goalId, goalVersion: preview.goalVersion, generatedPlan: preview.generatedPlan });
    record('live confirm -> 201', r.status === 201, `status ${r.status}`);
    record('live confirm: source ai + matching goalId', r.body?.source === 'ai' && String(r.body?.goalId) === String(goalId));
    record('live confirm: exactly one saved plan', (await Plan.countDocuments({ goalId })) === 1);

    const edited = await call('POST', '/api/goals', { title: 'Frontend interview prep v2', topics: ['Hooks', 'Routing', 'Redux', 'Testing'], deadline: day(4), hoursPerDay: 1.5, proficiency: 'Intermediate' });
    record('second goal for stale test created', edited.status === 201);
  } else {
    console.log('SKIP  live model scenarios: no GROQ_API_KEY or GEMINI_API_KEY configured');
  }

  server.close();
  await disconnectDatabase();
  const fs = await import('node:fs');
  fs.mkdirSync('evidence', { recursive: true });
  fs.writeFileSync('evidence/http-log.txt', httpLog.join('\n') + '\n');
  const failed = results.filter((item) => !item.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  process.exit(failed.length ? 1 : 0);
}

main().catch(async (error) => {
  console.error('Test run crashed:', error);
  await disconnectDatabase().catch(() => {});
  process.exit(1);
});
