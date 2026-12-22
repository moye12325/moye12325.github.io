"use strict";

const fs = require("node:fs");
const path = require("node:path");
const Hexo = require("hexo");
const matter = require("gray-matter");
const { metadataSummary } = require("../haru/content");

const root = path.resolve(__dirname, "../..");
const output = path.join(root, "docs", "seo", "content-inventory.csv");
const sitemapPath = path.join(root, "public", "sitemap.xml");
const origin = "https://www.kanes.top";
const headers = [
  "source_file", "permalink", "title", "published_date", "updated_date",
  "categories", "tags", "description", "body_chars", "heading_count",
  "code_block_count", "internal_link_count", "external_link_count", "image_count",
  "gsc_impressions", "gsc_clicks", "gsc_avg_position", "bing_index_status",
  "reader_problem", "evidence_or_test", "overlap_or_merge_candidate", "editorial_priority", "audit_status",
];

function csv(value) {
  const text = value == null ? "" : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function parseCsvRecords(source) {
  const input = String(source).replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (quoted) {
      if (char === '"' && input[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"' && cell === "") {
      quoted = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\r" || char === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      if (char === "\r" && input[i + 1] === "\n") i++;
    } else {
      cell += char;
    }
  }
  if (quoted) throw new Error("Unclosed quoted field in content inventory CSV.");
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  const [headers, ...records] = rows;
  if (!headers) return [];
  return records.filter(record => record.length).map(record =>
    Object.fromEntries(headers.map((header, index) => [header, record[index] || ""])),
  );
}

function preserveManualFields(fields, prior = {}) {
  return Object.fromEntries(fields.map(key =>
    [key, prior[key] || (key === "audit_status" ? "待人工盘点" : "")],
  ));
}

function list(values) {
  return (values || []).map((value) => typeof value === "string" ? value : value.name).join("; ");
}

function countFencedCodeBlocks(markdown) {
  let open = null;
  let count = 0;
  for (const line of markdown.split(/\r?\n/)) {
    const match = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (!match) continue;
    const marker = match[1];
    if (!open) {
      open = { char: marker[0], length: marker.length };
      count++;
    } else if (marker[0] === open.char && marker.length >= open.length && !match[2].trim()) {
      open = null;
    }
  }
  return count;
}

async function main() {
  if (!fs.existsSync(sitemapPath)) {
    throw new Error("public/sitemap.xml is missing; run npm run vercel-build first.");
  }
  const sitemap = fs.readFileSync(sitemapPath, "utf8");
  const manualFields = headers.slice(headers.indexOf("gsc_impressions"));
  const priorRows = fs.existsSync(output)
    ? parseCsvRecords(fs.readFileSync(output, "utf8"))
    : [];
  const priorByPermalink = new Map(priorRows.map(row => [row.permalink, row]));
  const publicUrls = new Set(
    [...sitemap.matchAll(/<loc>([\s\S]*?)<\/loc>/g)].map((match) =>
      match[1].trim().replaceAll("&amp;", "&")),
  );
  const hexo = new Hexo(root, { silent: true });
  await hexo.init();
  await hexo.load();

  const rows = [];
  for (const post of hexo.locals.get("posts").data) {
    // Sitemap membership is the public/indexable boundary. Do not export private,
    // encrypted, hidden, draft, or otherwise excluded posts into the audit sheet.
    if (!publicUrls.has(post.permalink)) continue;
    const body = matter(post.raw || "").content;
    const prior = priorByPermalink.get(post.permalink) || {};
    const internalLinks = [...body.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)]
      .filter((match) => {
        try { return new URL(match[1], origin).origin === origin; }
        catch { return false; }
      }).length;
    const externalLinks = [...body.matchAll(/\[[^\]]*\]\((https?:\/\/[^)]+)\)/g)]
      .filter((match) => {
        try { return new URL(match[1]).origin !== origin; }
        catch { return false; }
      }).length;
    const value = {
      source_file: `source/${post.source}`,
      permalink: post.permalink,
      title: post.title,
      published_date: post.date?.format("YYYY-MM-DD") || "",
      updated_date: post.updated?.format("YYYY-MM-DD") || "",
      categories: list(post.categories?.data || post.categories),
      tags: list(post.tags?.data || post.tags),
      // Match the description emitted in each page's search/social metadata,
      // including the generated, topic-specific summaries for AI daily posts.
      description: metadataSummary(post),
      body_chars: body.replace(/\s/g, "").length,
      heading_count: [...body.matchAll(/^#{1,6}\s+/gm)].length,
      code_block_count: countFencedCodeBlocks(body),
      internal_link_count: internalLinks,
      external_link_count: externalLinks,
      image_count: [...body.matchAll(/!\[[^\]]*\]\([^)]+\)/g)].length,
      ...preserveManualFields(manualFields, prior),
    };
    rows.push(headers.map((key) => csv(value[key])).join(","));
  }

  rows.sort((a, b) => a.localeCompare(b, "zh-CN"));
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, `\uFEFF${headers.join(",")}\r\n${rows.join("\r\n")}\r\n`, "utf8");
  await hexo.exit();
  console.log(`[seo-inventory] exported ${rows.length} sitemap-listed posts to ${path.relative(root, output)}`);
}

if (require.main === module) {
  main().catch((error) => {
    console.error(`[seo-inventory] ${error.stack || error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { parseCsvRecords, preserveManualFields };
