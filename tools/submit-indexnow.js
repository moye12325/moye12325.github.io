"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const Hexo = require("hexo");

const root = path.resolve(__dirname, "..");
const siteHost = "www.kanes.top";
const dryRun = process.argv.includes("--dry-run");
const before = process.env.BASE_SHA || "";
const head = process.env.HEAD_SHA || "HEAD";

function log(message) {
  console.log(`[indexnow] ${message}`);
}

function finish(code) {
  process.exit(code);
}

function changedPostSources() {
  if (!before || /^0+$/.test(before)) return [];

  const output = execFileSync(
    "git",
    [
      "-c",
      "core.quotepath=false",
      "diff",
      "--name-only",
      "--diff-filter=AMR",
      before,
      head,
      "--",
      "source/_posts",
    ],
    { cwd: root, encoding: "utf8" },
  );

  return output
    .split(/\r?\n/)
    .filter((file) => file && file.toLowerCase().endsWith(".md"))
    .map((file) => file.replaceAll("\\", "/"));
}

function sitemapUrls() {
  const sitemapPath = path.join(root, "public", "sitemap.xml");
  const xml = fs.readFileSync(sitemapPath, "utf8");
  return new Set(
    [...xml.matchAll(/<loc>([\s\S]*?)<\/loc>/g)].map((match) =>
      match[1]
        .trim()
        .replaceAll("&amp;", "&")
        .replaceAll("&lt;", "<")
        .replaceAll("&gt;", ">")
        .replaceAll("&quot;", '"')
        .replaceAll("&apos;", "'"),
    ),
  );
}

async function indexablePostUrls(changedSources) {
  if (changedSources.length === 0) return [];

  const hexo = new Hexo(root, { silent: true });
  await hexo.init();
  await hexo.load();

  const changed = new Set(changedSources);
  const sitemap = sitemapUrls();
  const urls = hexo.locals
    .get("posts")
    .data.filter((post) => changed.has(`source/${post.source}`.replaceAll("\\", "/")))
    .map((post) => post.permalink)
    .filter((permalink) => {
      try {
        return new URL(permalink).hostname === siteHost && sitemap.has(permalink);
      } catch {
        return false;
      }
    });

  return [...new Set(urls)];
}

function indexNowKey() {
  const publicDir = path.join(root, "public");
  const candidates = fs
    .readdirSync(publicDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && /^[a-f0-9]{32}\.txt$/.test(entry.name));

  if (candidates.length !== 1) {
    throw new Error(`Expected one public IndexNow key file; found ${candidates.length}.`);
  }

  const fileName = candidates[0].name;
  const key = fs.readFileSync(path.join(publicDir, fileName), "utf8").trim();
  if (key !== fileName.slice(0, -4)) {
    throw new Error("IndexNow key file name and contents do not match.");
  }
  return key;
}

async function fetchOk(url, { expectedText } = {}) {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(12_000),
      headers: { "user-agent": "kanes-top-indexnow/1.0" },
    });
    if (!response.ok) return false;
    if (expectedText !== undefined) {
      return (await response.text()).trim() === expectedText;
    }
    await response.body?.cancel();
    return true;
  } catch {
    return false;
  }
}

async function waitForPublication(key, urls) {
  const keyLocation = `https://${siteHost}/${key}.txt`;
  const allPublished = async () => {
    if (!(await fetchOk(keyLocation, { expectedText: key }))) return false;

    let next = 0;
    const worker = async () => {
      while (next < urls.length) {
        const index = next;
        next += 1;
        if (!(await fetchOk(urls[index]))) return false;
      }
      return true;
    };
    const workers = Array.from({ length: Math.min(20, urls.length) }, worker);
    const results = await Promise.all(workers);
    return results.every(Boolean);
  };

  for (let attempt = 1; attempt <= 12; attempt += 1) {
    if (await allPublished()) return keyLocation;
    if (attempt < 12) {
      log(`Waiting for the production deployment (${attempt}/12).`);
      await new Promise((resolve) => setTimeout(resolve, 10_000));
    }
  }
  return null;
}

async function main() {
  const sources = changedPostSources();
  if (sources.length === 0) {
    log("No added or modified post files in this push; skipping.");
    finish(0);
  }

  const urls = await indexablePostUrls(sources);
  if (urls.length === 0) {
    log("Changed posts are absent from the public sitemap; skipping.");
    finish(0);
  }
  if (urls.length > 10_000) throw new Error("IndexNow accepts at most 10,000 URLs per request.");

  if (dryRun) {
    log(`Dry run: ${urls.length} indexable URL(s) would be submitted.`);
    for (const url of urls) console.log(url);
    finish(0);
  }

  const key = indexNowKey();
  const keyLocation = await waitForPublication(key, urls);
  if (!keyLocation) {
    throw new Error("Key file or changed page did not become publicly available within 2 minutes.");
  }

  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: siteHost, key, keyLocation, urlList: urls }),
    signal: AbortSignal.timeout(20_000),
  });
  const detail = (await response.text()).trim();
  if (response.status !== 200 && response.status !== 202) {
    throw new Error(`IndexNow returned HTTP ${response.status}${detail ? `: ${detail}` : ""}.`);
  }

  log(`IndexNow accepted ${urls.length} URL(s) (HTTP ${response.status}).`);
  finish(0);
}

main().catch((error) => {
  console.error(`[indexnow] ${error.message}`);
  finish(1);
});
