import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { destinations } from '../lib/hevy-routes.js';

const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url)));
const root = new URL('../public/', import.meta.url);
const read = file => readFileSync(new URL(file.slice(1), root), 'utf8');
const routes = new Map(config.rewrites.map(rule => [rule.source, rule.destination]));

test('all historical HTML entry points lead to stable, non-cached app routes', () => {
  const links = new Map([['/', '/app'], ['/index.html', '/app'], ['/coach.html', '/app']]);
  for (const file of readdirSync(root)) {
    const match = /^(coach|feedback|motion)-v\d+\.html$/.exec(file);
    if (!match) continue;
    const type = match[1];
    links.set('/' + type + '-v:version(\\d+).html', type === 'coach' ? '/app' : '/app/' + type);
  }
  for (const [source, destination] of links) {
    const rule = config.redirects.find(item => item.source === source);
    assert.equal(rule?.destination, destination, source);
    assert.equal(rule.permanent, false);
    assert.ok(routes.has(destination));
  }
  for (const value of destinations.values()) {
    assert.ok(routes.has(value.split(/[?#]/)[0]), value);
  }
  assert.ok(config.headers.find(rule => rule.source === '/app/:path*').headers
    .some(header => header.key === 'Cache-Control' && header.value.includes('no-store')));
  assert.match(read(routes.get('/app/history')), /Your five most recent workouts/);
});

test('app, motion and feedback share the version shown in Profile', () => {
  const shell = read('/app-shell.js');
  const version = shell.match(/H\/FORM · (\d+\.\d+\.\d+) · MOTION/)[1];
  for (const route of ['/app','/app/motion','/app/feedback']) {
    const page = read(routes.get(route));
    assert.ok(page.includes('/interface.js?v=' + version), route);
    if (route === '/app') assert.ok(page.includes('/app-shell.js?v=' + version));
    if (route === '/app/feedback') assert.ok(page.includes("version:'" + version + "'"));
  }
  assert.doesNotMatch(shell, /\/(coach|motion|feedback)-v\d+\.html/);
});
