import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { readQueueTelemetry, sanitizeQueueError } from '../src/lib/ops/queueTelemetry.ts';

function withTempDb(setupSql, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pr-queue-test-'));
  const dbPath = path.join(dir, 'content_queue.sqlite');
  const db = new DatabaseSync(dbPath);
  db.exec(setupSql);
  db.close();
  try {
    return fn(dbPath);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

describe('ops queue telemetry', () => {
  it('redacts secrets and truncates lastError to <= 160 chars', () => {
    const raw = `Telegram failed bot123456:ABCdef_12345 Bearer secret.jwt.token token=xyz999 ${'x'.repeat(200)}`;
    const out = sanitizeQueueError(raw);
    assert.ok(out);
    assert.ok(out.length <= 160, `Expected <= 160 chars, got ${out.length}`);
    assert.ok(!out.includes('ABCdef_12345'));
    assert.ok(!out.includes('secret.jwt.token'));
    assert.ok(!out.includes('xyz999'));
    assert.ok(out.includes('[REDACTED]'));
  });

  it('aggregates counts, channels, 24h posted, and syndication from content_queue_v2', () => {
    const now = Date.now();
    const recent = now - 2 * 3600_000;
    const old = now - 72 * 3600_000;
    const nextSched = now + 3600_000;

    withTempDb(
      `
      CREATE TABLE content_queue_v2 (
        id TEXT PRIMARY KEY,
        status TEXT NOT NULL,
        target_platform TEXT,
        last_error TEXT,
        scheduled_at INTEGER,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
      INSERT INTO content_queue_v2 VALUES
        ('1', 'PENDING_APPROVAL', 'SOCIAL_SNIPPET', NULL, NULL, ${old}, ${old}),
        ('2', 'APPROVED', 'SOCIAL_SNIPPET', NULL, ${nextSched}, ${old}, ${old}),
        ('3', 'APPROVED', 'REDDIT', NULL, NULL, ${old}, ${old}),
        ('4', 'DISPATCHED', 'SOCIAL_SNIPPET', NULL, NULL, ${old}, ${recent}),
        ('5', 'POSTED', 'BLOG_POST', NULL, NULL, ${old}, ${old}),
        ('6', 'FAILED', 'SOCIAL_SNIPPET', 'Timeout token=supersecret123', NULL, ${old}, ${recent});
      `,
      (dbPath) => {
        const res = readQueueTelemetry(dbPath, now);
        assert.ok(res.queue);
        assert.equal(res.queue.pending, 1);
        assert.equal(res.queue.approved, 2);
        assert.equal(res.queue.dispatched, 2);
        assert.equal(res.queue.postedTotal, 2);
        assert.equal(res.queue.posted24h, 1);
        assert.equal(res.queue.failed, 1);
        assert.equal(res.queue.total, 6);
        assert.equal(res.queue.channels.SOCIAL_SNIPPET, 1);
        assert.equal(res.queue.channels.REDDIT, 1);
        assert.equal(res.queue.nextScheduledAt, new Date(nextSched).toISOString());
        assert.equal(res.queue.lastPostedAt, new Date(recent).toISOString());
        assert.equal(res.queue.lastError, 'Timeout [REDACTED]');
        assert.equal(res.syndication.syndicatedTotal, 1);
        assert.equal(res.syndication.syndicated24h, 1);
        assert.equal(res.syndication.lastSyndicatedAt, new Date(recent).toISOString());
      }
    );
  });

  it('gracefully handles older schema without optional columns', () => {
    const now = Date.now();
    withTempDb(
      `
      CREATE TABLE content_queue_v2 (
        id TEXT PRIMARY KEY,
        status TEXT NOT NULL,
        created_at INTEGER NOT NULL
      );
      INSERT INTO content_queue_v2 VALUES ('a', 'APPROVED', ${now});
      `,
      (dbPath) => {
        const res = readQueueTelemetry(dbPath, now);
        assert.ok(res.queue);
        assert.equal(res.queue.approved, 1);
        assert.equal(res.queue.lastError, null);
        assert.equal(res.queue.nextScheduledAt, null);
        assert.deepEqual(res.queue.channels, {});
      }
    );
  });
});

