const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const errors = [];
  const logs = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => logs.push(`[${m.type()}] ${m.text()}`));
  page.on("response", (r) => {
    if (r.status() >= 400) logs.push(`HTTP ${r.status()} ${r.url()}`);
  });

  await page.goto("http://127.0.0.1:3000/create", { waitUntil: "networkidle" });
  await page.waitForTimeout(2000);

  const reactRoot = await page.evaluate(() => {
    const el = document.querySelector("next-route-announcer") || document.body;
    const keys = Object.keys(document.querySelector("main") || {}).filter((k) =>
      k.startsWith("__react"),
    );
    const hasReactFiber = !![...document.querySelectorAll("button")].find((b) =>
      Object.keys(b).some((k) => k.startsWith("__react")),
    );
    return {
      hasReactFiber,
      buttonCount: document.querySelectorAll("button").length,
      scripts: [...document.scripts].map((s) => s.src).filter(Boolean).slice(0, 10),
    };
  });

  console.log(JSON.stringify({ errors, logs: logs.slice(0, 40), reactRoot }, null, 2));
  await browser.close();
})();
