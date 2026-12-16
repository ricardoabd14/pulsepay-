import test from 'node:test';
import assert from 'node:assert/strict';
import {
  JAVA_PROJECTS,
  filterProjects,
  resolveNextTheme
} from './projects';

test('resolveNextTheme toggles cleanly between light and dark', () => {
  assert.equal(resolveNextTheme('light'), 'dark');
  assert.equal(resolveNextTheme('dark'), 'light');
});

test('filterProjects filters by status and search query', () => {
  const implemented = filterProjects(JAVA_PROJECTS, '', 'implemented');
  assert.equal(implemented.length, 1);
  assert.equal(implemented[0].id, 'pulsepay');

  const redisMatches = filterProjects(JAVA_PROJECTS, 'Redis', 'all');
  assert.equal(redisMatches.length, 1);
  assert.equal(redisMatches[0].id, 'urlpulse');

  const empty = filterProjects(JAVA_PROJECTS, 'nonexistent-tech-xyz', 'all');
  assert.equal(empty.length, 0);
});
