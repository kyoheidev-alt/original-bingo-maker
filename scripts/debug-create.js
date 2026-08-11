const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto("http://127.0.0.1:3000/create", { waitUntil: "networkidle" });

  const info = await page.evaluate(() => {
    const btns = [...document.querySelectorAll("button.choice")].map((b) => ({
      text: b.textContent,
      codes: [...b.textContent].map((c) => c.charCodeAt(0)),
      className: b.className,
    }));
    return btns;
  });
  console.log(JSON.stringify(info, null, 2));

  // click by index 0 = 3x3
  await page.locator("button.choice").nth(0).click();
  await page.waitForTimeout(300);
  const afterClick = await page.evaluate(
    () => document.body.innerText.match(/必要項目数:.*/)?.[0],
  );
  console.log("AFTER_GRID_CLICK", afterClick);

  // type into textarea with keyboard
  const ta = page.locator("textarea");
  await ta.click();
  await page.keyboard.type("AAA\nBBB\nCCC", { delay: 20 });
  await page.waitForTimeout(500);
  const afterType = await page.evaluate(
    () => document.body.innerText.match(/現在 .*/)?.[0],
  );
  console.log("AFTER_TYPE", afterType);
  console.log(
    "TA_VALUE",
    await page.evaluate(() => document.querySelector("textarea")?.value),
  );

  await browser.close();
})();
