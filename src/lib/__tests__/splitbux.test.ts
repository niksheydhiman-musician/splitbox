import { describe, expect, it } from 'vitest';
import {
  computeEqualSplits,
  simplifyGroupDebts,
  validateExactSplits,
} from '../debtSimplifier';
import { detectBrowserEnvironment } from '../browserDetect';
import { formatAmount, getCurrencySymbol, normalizeCurrencyCode } from '../currency';
import { buildPersonalExpensesCsv } from '../format';
import { parseBlogMarkdown } from '../blog';
import {
  computeSplitterSummary,
  decodeSplitterState,
  DEFAULT_SPLITTER_STATE,
  encodeSplitterState,
} from '../billSplitterShare';

describe('debtSimplifier', () => {
  it('simplifies circular and transitive group debts to minimum cash flow', () => {
    const result = simplifyGroupDebts(
      ['A', 'B', 'C'],
      [
        { id: 'e1', paid_by: 'A', amount: 900 },
        { id: 'e2', paid_by: 'B', amount: 600 },
      ],
      [
        { expense_id: 'e1', user_id: 'A', owed_amount: 300 },
        { expense_id: 'e1', user_id: 'B', owed_amount: 300 },
        { expense_id: 'e1', user_id: 'C', owed_amount: 300 },
        { expense_id: 'e2', user_id: 'B', owed_amount: 300 },
        { expense_id: 'e2', user_id: 'C', owed_amount: 300 },
      ],
      [],
    );

    expect(result.transfers).toEqual([
      { fromUserId: 'C', toUserId: 'A', amount: 600 },
    ]);
  });

  it('accounts for recorded settlements', () => {
    const result = simplifyGroupDebts(
      ['A', 'B'],
      [{ id: 'e1', paid_by: 'A', amount: 500 }],
      [
        { expense_id: 'e1', user_id: 'A', owed_amount: 250 },
        { expense_id: 'e1', user_id: 'B', owed_amount: 250 },
      ],
      [{ paid_by: 'B', paid_to: 'A', amount: 250 }],
    );

    expect(result.transfers).toEqual([]);
    expect(result.balances).toEqual([
      { userId: 'A', netBalance: 0 },
      { userId: 'B', netBalance: 0 },
    ]);
  });

  it('distributes odd paise cleanly in equal splits', () => {
    const splits = computeEqualSplits(100, ['u1', 'u2', 'u3']);
    const sum = splits.reduce((acc, s) => acc + Math.round(s.owed_amount * 100), 0);
    expect(sum).toBe(10000);
    expect(splits.map((s) => s.owed_amount)).toEqual([33.34, 33.33, 33.33]);
  });

  it('validates exact splits down to paise', () => {
    expect(validateExactSplits(100.5, { u1: 50.25, u2: 50.25 }).valid).toBe(true);
    expect(validateExactSplits(100, { u1: 40, u2: 50 }).difference).toBe(10);
  });
});

describe('browserDetect', () => {
  it('detects Instagram, Facebook, and WhatsApp in-app browsers', () => {
    expect(
      detectBrowserEnvironment('Mozilla/5.0 Instagram 312.0.0.22.114').inAppSource,
    ).toBe('Instagram');
    expect(
      detectBrowserEnvironment('Mozilla/5.0 [FBAN/FBIOS;FBAV/440.0]').inAppSource,
    ).toBe('Facebook');
    expect(
      detectBrowserEnvironment('Mozilla/5.0 WhatsApp/2.24.1').inAppSource,
    ).toBe('WhatsApp');
  });

  it('detects non-standalone iOS Safari', () => {
    const iosUa =
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
    expect(detectBrowserEnvironment(iosUa, false, false).isIosSafariNonStandalone).toBe(true);
    expect(detectBrowserEnvironment(iosUa, true, false).isIosSafariNonStandalone).toBe(false);
  });
});

describe('currency & format helpers', () => {
  it('formats INR amounts with Indian grouping and omits .00 decimals', () => {
    expect(formatAmount(150000, 'INR')).toBe('₹1,50,000');
    expect(formatAmount(15000, 'INR')).toBe('₹15,000');
    expect(formatAmount(250.5, 'INR')).toBe('₹250.50');
    expect(formatAmount(-250, 'INR')).toBe('-₹250');
  });

  it('formats global currencies using symbols instead of 3-letter ISO codes', () => {
    expect(formatAmount(250, 'USD')).toBe('$250');
    expect(formatAmount(250, 'EUR')).toBe('€250');
    expect(formatAmount(250, 'GBP')).toBe('£250');
    expect(formatAmount(250, 'AED')).toBe('د.إ250');
    expect(formatAmount(250, 'JPY')).toBe('¥250');
    expect(formatAmount(250, 'SGD')).toBe('S$250');
    expect(formatAmount(250, 'AUD')).toBe('A$250');
    expect(formatAmount(250, 'CAD')).toBe('C$250');
    expect(formatAmount(250, 'KRW')).toBe('₩250');
    expect(formatAmount(250, 'THB')).toBe('฿250');
    expect(formatAmount(250, 'TRY')).toBe('₺250');
    expect(getCurrencySymbol('USD')).toBe('$');
    expect(normalizeCurrencyCode('€')).toBe('EUR');
  });

  it('escapes CSV values properly and writes currency symbol', () => {
    const csv = buildPersonalExpensesCsv(
      [
        {
          id: '1',
          user_id: 'u1',
          amount: 250,
          category: 'Food & Dining',
          note: 'Lunch, "Special" Thali',
          expense_date: '2026-12-05',
          created_at: '2026-12-05T10:00:00Z',
        },
      ],
      'INR',
    );
    expect(csv).toContain('"Lunch, ""Special"" Thali"');
    expect(csv).toContain(',₹,');
  });
});

describe('blog & bill splitter helpers', () => {
  it('parses markdown frontmatter fields and body cleanly', () => {
    const post = parseBlogMarkdown(`---
title: Sample Post
slug: sample-post
excerpt: Short summary under 160 chars.
date: 2026-12-01
updated: 2026-12-05
readTime: 3 min read
author: Nikshey Dhiman
image: /images/blog-trip-splits.webp
---

## Heading

Paragraph body.
`);
    expect(post.title).toBe('Sample Post');
    expect(post.slug).toBe('sample-post');
    expect(post.bodyMarkdown).toContain('## Heading');
  });

  it('round-trips bill splitter state via URL-hash encoding and computes minimum transfers', () => {
    const encoded = encodeSplitterState(DEFAULT_SPLITTER_STATE);
    const decoded = decodeSplitterState(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded?.members).toEqual(['Aarav', 'Priya', 'Rohan']);

    const summary = computeSplitterSummary(decoded!);
    expect(summary.totalSpend).toBe(8400);
    expect(summary.transfers).toEqual([
      { fromUserId: 'Rohan', toUserId: 'Aarav', amount: 2800 },
      { fromUserId: 'Priya', toUserId: 'Aarav', amount: 400 },
    ]);
  });
});
