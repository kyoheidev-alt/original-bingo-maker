/**
 * 仮想プレイヤー E2E（クリックモード）
 * ホスト + 参加者2人でルーム作成→入室→マス開け
 * Playwright video を evidence/videos に保存
 */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const EVIDENCE_DIR = path.join(process.cwd(), "evidence");
const VIDEO_DIR = path.join(EVIDENCE_DIR, "videos");
const SHOT_DIR = path.join(EVIDENCE_DIR, "screenshots");

const ITEMS_3X3 = [
  "G/1",
  "1/1",
  "スペア",
  "ストライク",
  "◢",
  "ガター",
  "7ピン",
  "スプリット",
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function createRoom(page) {
  await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => {
    return [...document.querySelectorAll("a,button")].some((b) =>
      Object.keys(b).some((k) => k.startsWith("__react")),
    );
  }, { timeout: 15000 });
  await page.screenshot({
    path: path.join(SHOT_DIR, "00-landing.png"),
    fullPage: true,
  });
  await page.getByRole("link", { name: /ルームを作成する/ }).first().click();
  await page.waitForURL(/\/create/, { timeout: 15000 });

  await page.locator("button.choice").nth(0).click(); // 3×3
  await page.locator("button.choice").filter({ hasText: "クリックモード" }).click();
  await page.getByPlaceholder("例: たろう").fill("ホスト太郎");
  await page.locator("textarea").fill(ITEMS_3X3.join("\n"));
  await page.waitForFunction(() => {
    const t = document.body.innerText;
    return t.includes("現在 8 項目") || t.includes("ちょうど揃いました");
  }, { timeout: 10000 });

  const start = page.getByRole("button", { name: /ゲーム開始/ });
  await start.waitFor({ state: "visible" });
  if (await start.isDisabled()) {
    throw new Error("ゲーム開始ボタンが活性になりません");
  }
  await Promise.all([
    page.waitForURL(/\/room\/[A-Z0-9]+\/host/, { timeout: 45000 }),
    start.click(),
  ]);
  const code = page.url().match(/\/room\/([A-Z0-9]+)\//)?.[1];
  if (!code) throw new Error("ルームコード取得失敗");
  return code;
}

async function joinAsPlayer(context, code, nickname) {
  const page = await context.newPage();
  page.on("pageerror", (e) => {
    console.error(`[${nickname}] pageerror`, e.message);
  });
  await page.goto(`${BASE_URL}/room/${code}/join`, {
    waitUntil: "domcontentloaded",
  });
  await page.getByPlaceholder("表示名を入力").fill(nickname);
  await Promise.all([
    page.waitForURL(/\/room\/.+\/play/, { timeout: 45000 }),
    page.getByRole("button", { name: /入室する/ }).click(),
  ]);
  return page;
}

async function openClosedCells(page, count) {
  for (let i = 0; i < count; i++) {
    const cell = page.locator("button.bingo-cell.is-interactive").first();
    if ((await cell.count()) === 0) break;
    await cell.click();
    await sleep(300);
  }
}

async function main() {
  fs.mkdirSync(VIDEO_DIR, { recursive: true });
  fs.mkdirSync(SHOT_DIR, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const mkCtx = () =>
    browser.newContext({
      recordVideo: { dir: VIDEO_DIR, size: { width: 1280, height: 720 } },
      viewport: { width: 1280, height: 720 },
      locale: "ja-JP",
    });

  const hostContext = await mkCtx();
  const p1Context = await mkCtx();
  const p2Context = await mkCtx();

  const report = {
    ok: false,
    baseUrl: BASE_URL,
    roomCode: null,
    steps: [],
    errors: [],
    videos: [],
    screenshots: [],
  };

  const hostPage = await hostContext.newPage();
  let p1;
  let p2;

  try {
    const health = await hostContext.request.get(BASE_URL);
    report.steps.push({ step: "home_reachable", status: health.status() });
    if (!health.ok()) throw new Error(`接続失敗: ${health.status()}`);

    hostPage.on("pageerror", (e) => report.errors.push(`host: ${e.message}`));

    const code = await createRoom(hostPage);
    report.roomCode = code;
    report.steps.push({ step: "room_created", code });

    const shot1 = path.join(SHOT_DIR, "01-host-created.png");
    await hostPage.screenshot({ path: shot1, fullPage: true });
    report.screenshots.push(shot1);

    p1 = await joinAsPlayer(p1Context, code, "仮想いち");
    p2 = await joinAsPlayer(p2Context, code, "仮想にい");
    report.steps.push({
      step: "players_joined",
      players: ["仮想いち", "仮想にい"],
    });

    await sleep(2000);
    await hostPage.reload({ waitUntil: "domcontentloaded" });
    await sleep(1500);

    const shot2 = path.join(SHOT_DIR, "02-host-with-players.png");
    await hostPage.screenshot({ path: shot2, fullPage: true });
    report.screenshots.push(shot2);

    await openClosedCells(hostPage, 3);
    await openClosedCells(p1, 4);
    await openClosedCells(p2, 5);
    report.steps.push({ step: "cells_opened" });

    for (let round = 0; round < 8; round++) {
      await openClosedCells(p1, 1);
      await openClosedCells(p2, 1);
      await openClosedCells(hostPage, 1);
      await sleep(250);
    }

    await sleep(1500);
    const shot3 = path.join(SHOT_DIR, "03-player1-card.png");
    const shot4 = path.join(SHOT_DIR, "04-player2-card.png");
    const shot5 = path.join(SHOT_DIR, "05-host-final.png");
    await p1.screenshot({ path: shot3, fullPage: true });
    await p2.screenshot({ path: shot4, fullPage: true });
    await hostPage.screenshot({ path: shot5, fullPage: true });
    report.screenshots.push(shot3, shot4, shot5);

    const body = await hostPage.locator("body").innerText();
    const hasP1 = body.includes("仮想いち");
    const hasP2 = body.includes("仮想にい");
    report.steps.push({ step: "host_sees_players", hasP1, hasP2 });
    if (!hasP1 || !hasP2) {
      report.errors.push("ホスト画面に参加者名が見つかりません");
    }

    const cellCount = await p1.locator("button.bingo-cell").count();
    report.steps.push({ step: "card_cells", cellCount });
    if (cellCount !== 9) {
      report.errors.push(`マス数期待値9 / 実際${cellCount}`);
    }

    const opened = await p1.locator("button.bingo-cell.is-open").count();
    report.steps.push({ step: "opened_cells_p1", opened });
    if (opened < 2) {
      report.errors.push("マスが十分に開いていません");
    }

    report.ok = report.errors.length === 0;
  } catch (e) {
    report.ok = false;
    report.errors.push(e instanceof Error ? e.message : String(e));
    try {
      await hostPage.screenshot({
        path: path.join(SHOT_DIR, "error-host.png"),
        fullPage: true,
      });
    } catch {
      /* ignore */
    }
  } finally {
    await hostContext.close();
    await p1Context.close();
    await p2Context.close();
    await browser.close();

    // Playwright が書き出した webm をわかりやすい名前へコピー
    const files = fs
      .readdirSync(VIDEO_DIR)
      .filter((f) => f.endsWith(".webm"))
      .map((f) => ({
        name: f,
        full: path.join(VIDEO_DIR, f),
        mtime: fs.statSync(path.join(VIDEO_DIR, f)).mtimeMs,
      }))
      .sort((a, b) => b.mtime - a.mtime);

    const labeled = [];
    const labels = ["host", "player1", "player2"];
    files.slice(0, 3).forEach((f, i) => {
      const dest = path.join(VIDEO_DIR, `e2e-${labels[i] || i}.webm`);
      fs.copyFileSync(f.full, dest);
      labeled.push(dest);
    });
    report.videos = labeled.length ? labeled : files.map((f) => f.full);

    const reportPath = path.join(EVIDENCE_DIR, "test-report.json");
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), "utf8");
    console.log(JSON.stringify(report, null, 2));
    process.exit(report.ok ? 0 : 1);
  }
}

main();
