// Run against next start. PLAYWRIGHT_MODULE may point to a local Playwright installation.
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { performance } from "node:perf_hooks";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? "playwright");
const origin = process.env.PREVIEW_ORIGIN ?? "http://127.0.0.1:3163";
const build = process.env.NEXT_BUILD_DIR ?? ".next";
const output = process.env.IMAGE_AUDIT_OUT ?? "tmp/public-image-audit";
mkdirSync(output, { recursive: true });

const routes = Object.keys(JSON.parse(readFileSync(join(build, "prerender-manifest.json"), "utf8")).routes)
  .filter(route => !/^\/(api|admin|baojia|xingcheng|_not-found)(\/|$)/.test(route) && !route.endsWith("/newsletter/action") && !/\.(xml|txt)$/.test(route));
const files = new Set(readdirSync("public", { recursive: true }).map(file => "/" + file));
const heroArtwork = "/images/hero-xian-wall.svg";
const report = { desktop: {}, mobile: {}, failures: [], external: {} };
const started = performance.now();
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });

function check(path, mode, item) {
  if (!item.decoded) report.failures.push({ path, mode, kind: item.kind, url: item.src, reason: "Image did not decode" });
  if (!item.src || item.src.startsWith("data:") || item.src.startsWith("blob:")) return;
  let url = new URL(item.src, origin);
  if (url.pathname === "/_next/image") url = new URL(url.searchParams.get("url"), origin);
  if (url.origin !== origin) {
    (report.external[url.hostname] ??= {})[url.pathname] = item.decoded;
  } else if (!url.pathname.startsWith("/_next/static/") && !files.has(decodeURIComponent(url.pathname))) {
    report.failures.push({ path, mode, kind: item.kind, url: url.pathname, reason: "No exact-case public filename" });
  }
}

async function auditPage(page, path, mode) {
  const imageStats = await page.evaluate(async () => {
    const images = [...document.images].filter(img => img.getClientRects().length > 0);
    const lazy = images.filter(img => img.loading === "lazy").length;
    // Scroll to exercise viewport loading and request all remaining lazy images in clipped rails.
    window.scrollTo(0, document.body.scrollHeight);
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    images.forEach(img => { if (img.loading === "lazy") img.loading = "eager"; });
    const decode = async (img, kind) => {
      let timeout;
      const decoded = await Promise.race([
        img.decode().then(() => img.naturalWidth > 0, () => false),
        new Promise(resolve => { timeout = setTimeout(() => resolve(false), 10000); }),
      ]);
      clearTimeout(timeout);
      return { src: img.currentSrc || img.src, decoded, kind };
    };
    const posters = [...document.querySelectorAll("video[poster]")].map(video => video.poster);
    const backgrounds = new Set();
    for (const element of document.querySelectorAll("main *, body > div")) {
      if (!element.getClientRects().length) continue;
      for (const match of getComputedStyle(element).backgroundImage.matchAll(/url\(["']?([^"')]+)["']?\)/g)) backgrounds.add(match[1]);
    }
    const asset = (src, kind) => { const img = new Image(); img.src = src; return decode(img, kind); };
    const checks = await Promise.all([
      ...images.map(img => decode(img, "img")),
      ...posters.map(src => asset(src, "video poster")),
      ...[...backgrounds].map(src => asset(src, "background")),
    ]);
    return { checks, lazy, posters: posters.length, backgrounds: backgrounds.size, images: images.length };
  });
  for (const item of imageStats.checks) check(path, mode, item);
  const { checks, ...counts } = imageStats;
  report[mode][path] = counts;
}

async function dialogCheck(page, launcher, group) {
  const dialog = page.locator("dialog[open]");
  await launcher.click();
  const image = dialog.locator("img").last();
  await image.waitFor({ state: "visible", timeout: 5000 });
  const decode = async () => {
    // Responsive image selection can change immediately after React swaps a slide.
    await image.evaluate(img => { img.loading = "eager"; });
    await image.evaluate(async img => {
      for (let attempt = 0; attempt < 3; attempt++) {
        try { await img.decode(); return; } catch {
          await new Promise(resolve => requestAnimationFrame(resolve));
        }
      }
    });
    return image.evaluate(img => ({ src: img.currentSrc || img.src, decoded: img.complete && img.naturalWidth > 0, kind: "dialog" }));
  };
  const assets = [await decode()];
  if (group === "fleet") {
    const angles = dialog.getByRole("group", { name: /照片角度|Photo views/ }).getByRole("button");
    for (let index = 1; index < await angles.count(); index++) {
      await angles.nth(index).click();
      assets.push(await decode());
    }
  }
  if (group === "product") {
    const next = dialog.getByRole("button", { name: /下一张|Next photo/ });
    const quantity = Number((await dialog.locator("span").first().innerText()).split("/").at(-1));
    for (let index = 1; index < quantity; index++) {
      await next.click();
      assets.push(await decode());
    }
  }
  await dialog.getByRole("button", { name: /^(关闭|Close)$/ }).click();
  await dialog.waitFor({ state: "hidden" });
  return assets;
}

try {
  for (const mode of ["desktop", "mobile"]) {
    const mobile = mode === "mobile";
    const context = await browser.newContext({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 1000 },
      deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile,
    });
    const pending = [...routes];
    await Promise.all(Array.from({ length: 5 }, async () => {
      const page = await context.newPage();
      let path;
      while ((path = pending.shift())) {
        try {
          const response = await page.goto(origin + path, { waitUntil: "domcontentloaded" });
          assert.equal(response.status(), 200);
          if (path === "/" || path === "/zh" || /\/destinations\/(shaanxi|henan|northeast)$/.test(path)) {
            await page.locator("video[poster]").first().waitFor({ state: "attached", timeout: 5000 });
          }
          await auditPage(page, path, mode);
        } catch (error) { report.failures.push({ path, mode, reason: error.message }); }
      }
      await page.close();
    }));

    console.log(mode, "route image pass finished", Object.keys(report[mode]).length, "failures", report.failures.length);
    const page = await context.newPage();
    await page.emulateMedia({ reducedMotion: "reduce" });
    page.setDefaultTimeout(6000);
    for (const prefix of ["", "/zh"]) {
      for (const [route, selector, group, all] of [
        ["/", 'button[aria-haspopup="dialog"]:not([aria-hidden="true"] *, #our-work *):visible', "home", true],
        ["/destinations/shaanxi", 'main button[aria-haspopup="dialog"]:not([data-vehicle]):is(:has(img), article:has(img) button)', "destination", true],
        ["/destinations/shaanxi", "#destination-fleet [data-vehicle]", "fleet", true],
        ["/destinations/henan", 'main button[aria-haspopup="dialog"]:not([data-vehicle]):is(:has(img), article:has(img) button)', "destination", true],
        ["/destinations/northeast", 'main button[aria-haspopup="dialog"]:not([data-vehicle]):is(:has(img), article:has(img) button)', "destination", true],
        ["/about", "#about-fleet [data-vehicle]", "fleet", true],
        ["/about", '#partner-with-us button[aria-haspopup="dialog"]', "contact QR", true],
        ["/products/shaanxi-henan-heritage-8d", '[data-gallery] button[aria-label="查看全部图片"], [data-gallery] button[aria-label="View all photos"]', "product", false],
      ]) {
        const path = route === "/" && prefix ? prefix : prefix + route;
        await page.goto(origin + path);
        const launchers = page.locator(selector);
        const count = all ? await launchers.count() : 1;
        let tested = 0;
        for (let index = 0; index < count; index++) {
          try {
            for (const item of await dialogCheck(page, launchers.nth(index), group)) {
              check(path, mode, item);
              tested++;
            }
          } catch (error) {
            report.failures.push({ path, mode, kind: group, reason: error.message });
            await page.keyboard.press("Escape");
          }
        }
        if (report[mode][path]) report[mode][path].dialogImages = (report[mode][path].dialogImages ?? 0) + tested;
        console.log(mode, path, group, tested, "dialog images");
      }
    }

    const productHero = page.locator("main > section").first();
    const failedArtwork = page.waitForEvent("requestfailed", {
      predicate: request => new URL(request.url()).pathname === heroArtwork,
    });
    await page.route(url => url.pathname === heroArtwork, route => route.abort());
    await page.goto(origin + "/products/study-tours");
    await failedArtwork;
    const heroFrame = productHero.locator('div[class*="aspect-[16/10]"]');
    await heroFrame.waitFor();
    await heroFrame.locator("img").waitFor({ state: "detached" });
    assert.ok((await heroFrame.boundingBox()).height > 0);
    assert.match(await heroFrame.evaluate(node => getComputedStyle(node).backgroundImage), /linear-gradient/);
    report[mode].heroFallback = { artworkBlocked: true };
    await context.close();
  }
} catch (error) {
  report.failures.push({ reason: error.message });
  throw error;
} finally {
  await browser.close();
  writeFileSync(join(output, "image-audit.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ routes: routes.length, seconds: Math.round((performance.now() - started) / 1000),
    failures: report.failures.length, output }, null, 2));
}
if (report.failures.length) process.exitCode = 1;
