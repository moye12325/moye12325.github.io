'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { analyticsSnippet } = require('./analytics');

const script = '<script defer src="/_vercel/insights/script.js"></script>';

test('only an explicit production environment enables Vercel Analytics', () => {
  assert.equal(analyticsSnippet('production'), script);
  for (const environment of ['development', 'preview', 'test', '']) {
    assert.equal(analyticsSnippet(environment), '', `unexpected analytics script in ${environment}`);
  }
});

test('the default follows VERCEL_ENV and disables Analytics when it is absent', t => {
  const original = process.env.VERCEL_ENV;
  t.after(() => {
    if (original === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = original;
  });

  process.env.VERCEL_ENV = 'production';
  assert.equal(analyticsSnippet(), script);
  assert.equal(analyticsSnippet('preview'), '');
  process.env.VERCEL_ENV = 'preview';
  assert.equal(analyticsSnippet(), '');
  delete process.env.VERCEL_ENV;
  assert.equal(analyticsSnippet(), '');
});
