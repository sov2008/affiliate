import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { DatabaseSync } from 'node:sqlite';

const require = createRequire(import.meta.url);
const { auditContentQueue, formatSummaryLine } = require('../../scripts/audit_content_queue.cjs');
const blogSyndication = require('../../scripts/blog_syndication_worker.cjs');
const { loadIndexNowKey } = require('../../scripts/submit_promoradar_indexnow.cjs');

test('audit_content_queue quarantines only flirtcheck.site rows and is idempotent', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-queue-audit-'));
  const dbPath = path.join(dir, 'content_queue.sqlite');
  try {
    const db = new DatabaseSync(dbPath);
    db.exec(`
      CREATE TABLE content_queue_v2 (
        id TEXT PRIMARY KEY,
        target_platform TEXT,
        platform TEXT,
        target_url TEXT,
        tracking_url TEXT,
        payload TEXT,
        status TEXT,
        last_error TEXT,
        updated_at INTEGER
      );
    `);
    const ins = db.prepare(`
      INSERT INTO content_queue_v2 (id, target_platform, platform, target_url, tracking_url, payload, status, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    ins.run('ok-1', 'SOCIAL_SNIPPET', 'SOCIAL_SNIPPET', 'https://promoradar.store/blog/vpn/', '', '', 'APPROVED', 1000);
    ins.run('fc-1', 'SOCIAL_SNIPPET', 'TWITTER', 'https://flirtcheck.site/legacy/', '', '', 'APPROVED', 1000);
    ins.run('fc-2', 'TWITTER', 'TWITTER', '', '', JSON.stringify({ url: 'https://flirtcheck.site/other/' }), 'APPROVED', 1000);
    ins.run('other-1', 'BLUESKY', 'BLUESKY', 'https://example.org/post', '', '', 'APPROVED', 1000);
    ins.run('none-1', 'MASTODON', 'MASTODON', '', '', '', 'APPROVED', 1000);
    db.close();

    const first = auditContentQueue(dbPath);
    assert.equal(first.totalApproved, 5);
    assert.equal(first.promoradar, 1);
    assert.equal(first.flirtcheck, 2);
    assert.equal(first.otherDomain, 1);
    assert.equal(first.noUrl, 1);
    assert.equal(first.quarantined, 2);
    assert.match(formatSummaryLine(first), /^\[queue-audit\] totalApproved=5 promoradar=1 flirtcheck=2 otherDomain=1 noUrl=1 quarantined=2 /);

    const verifyDb = new DatabaseSync(dbPath, { readOnly: true });
    const statuses = Object.fromEntries(verifyDb.prepare('SELECT id, status FROM content_queue_v2').all().map((r) => [r.id, r.status]));
    const fcErr = verifyDb.prepare('SELECT last_error FROM content_queue_v2 WHERE id = ?').get('fc-1');
    verifyDb.close();
    assert.equal(statuses['ok-1'], 'APPROVED');
    assert.equal(statuses['fc-1'], 'REJECTED');
    assert.equal(statuses['fc-2'], 'REJECTED');
    assert.equal(statuses['other-1'], 'APPROVED');
    assert.equal(statuses['none-1'], 'APPROVED');
    assert.match(String(fcErr.last_error), /flirtcheck\.site/);

    const second = auditContentQueue(dbPath);
    assert.equal(second.totalApproved, 3);
    assert.equal(second.flirtcheck, 0);
    assert.equal(second.quarantined, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('blog_syndication_worker reads published blog.sqlite posts and enforces anti-burst', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-blog-syn-'));
  const dbPath = path.join(dir, 'blog.sqlite');
  try {
    const db = new DatabaseSync(dbPath);
    db.exec(`
      CREATE TABLE blog_posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT UNIQUE,
        title TEXT,
        excerpt TEXT,
        content_md TEXT,
        status TEXT,
        published_at TEXT
      );
    `);
    const ins = db.prepare(`INSERT INTO blog_posts (slug, title, excerpt, content_md, status, published_at) VALUES (?, ?, ?, ?, ?, ?)`);
    ins.run('best-vpn-deals', 'Best VPN Deals', 'Top savings', 'Markdown body', 'published', '2026-12-20T10:00:00Z');
    ins.run('draft-post', 'Draft Post', 'Hidden', 'Draft body', 'draft', '2026-12-21T10:00:00Z');
    db.close();

    const posts = blogSyndication.loadPublishedPostsFromSqlite(dbPath);
    assert.equal(posts.length, 1);
    assert.equal(posts[0].slug, 'best-vpn-deals');
    assert.equal(blogSyndication.MAX_PER_RUN, 1);
    assert.equal(blogSyndication.isValidPromoradarBlogUrl('https://promoradar.store/blog/best-vpn-deals/'), true);
    assert.equal(blogSyndication.isValidPromoradarBlogUrl('https://flirtcheck.site/blog/best-vpn-deals/'), false);
    assert.equal(blogSyndication.canRunSyndication({ lastRunAt: Date.now() }, Date.now(), 60000).allowed, false);
    assert.equal(blogSyndication.canRunSyndication({ lastRunAt: Date.now() - 120000 }, Date.now(), 60000).allowed, true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('IndexNow key file is 32-char lowercase hex and matches verification txt', () => {
  const key = loadIndexNowKey();
  assert.match(key, /^[0-9a-f]{32}$/);
  assert.notEqual(key, 'e2d6b384a51e44f8b03046f890cf51a2');
  const keyFile = path.resolve('deals-portal/public', `${key}.txt`);
  assert.equal(fs.existsSync(keyFile), true);
  const raw = fs.readFileSync(keyFile, 'utf8');
  assert.equal(raw, key);
  assert.equal(Buffer.byteLength(raw, 'utf8'), 32);
  assert.equal(fs.existsSync(path.resolve('deals-portal/public/e2d6b384a51e44f8b03046f890cf51a2.txt')), false);
});

