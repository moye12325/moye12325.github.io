"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { parseCsvRecords, preserveManualFields } = require("./export-content-inventory");

test("inventory CSV parsing preserves quoted commas, quotes, newlines and BOM headers", () => {
  const csv = '\uFEFFpermalink,reader_problem,evidence_or_test\r\n' +
    'https://example.test/a/,"reader, issue","said ""verify""\r\nwith a second line"\r\n';
  assert.deepEqual(parseCsvRecords(csv), [{
    permalink: "https://example.test/a/",
    reader_problem: "reader, issue",
    evidence_or_test: 'said "verify"\r\nwith a second line',
  }]);
});

test("inventory CSV parser rejects an unclosed quoted field", () => {
  assert.throws(() => parseCsvRecords('permalink,reader_problem\n/a/,"unfinished'), /Unclosed quoted field/);
});

test("inventory refresh preserves manual search and review fields", () => {
  const fields = ["gsc_impressions", "bing_index_status", "overlap_or_merge_candidate", "audit_status"];
  const prior = {
    gsc_impressions: "24",
    bing_index_status: "Indexed",
    overlap_or_merge_candidate: "review with /a/",
    audit_status: "已核验",
  };
  assert.deepEqual(preserveManualFields(fields, prior), prior);
  assert.deepEqual(preserveManualFields(fields), {
    gsc_impressions: "",
    bing_index_status: "",
    overlap_or_merge_candidate: "",
    audit_status: "待人工盘点",
  });
});
