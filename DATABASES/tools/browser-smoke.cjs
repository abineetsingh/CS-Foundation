const { chromium } = require(process.argv[2]);

(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.argv[3] ? { executablePath: process.argv[3] } : {}),
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const failures = [];
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && !/Failed to load resource/.test(message.text())) failures.push(message.text());
  });
  page.on("response", (response) => {
    if (response.status() >= 400 && !response.url().endsWith("/favicon.ico")) failures.push(`${response.status()} ${response.url()}`);
  });

  const files = [
    "01-the-data-system-behind-a-product.html",
    "12-schema-patterns-associations-hierarchies-history-and-derived-data.html",
    "20-read-a-query-plan-with-explain.html",
    "30-multi-step-workflows-and-the-transactional-outbox.html",
    "38-safe-migrations-and-online-backfills.html",
    "44-dynamodb-and-cassandra-patterns-item-collections-and-query-tables.html",
    "50-analytical-schema-patterns-facts-dimensions-grain-and-history.html",
    "60-capstone-production-product-data-platform.html",
  ];

  await page.goto("http://127.0.0.1:8767/", { waitUntil: "load" });
  if (await page.locator(".cp-course-card").count() !== 4) failures.push("dashboard: expected four course cards");
  if (await page.getByText("Databases and Data Systems", { exact: true }).count() < 1) failures.push("dashboard: database course missing");

  await page.goto("http://127.0.0.1:8767/DATABASES/00-table_of_contents.html", { waitUntil: "load" });
  if (await page.locator(".toc-phase").count() !== 8) failures.push("table of contents: expected eight phases");
  if (await page.locator('.toc-phase a[href^="lessons/"]').count() !== 60) failures.push("table of contents: expected 60 lessons");
  const phaseTitles = await page.locator(".toc-phase h2").allTextContents();
  if (!phaseTitles.every((title, index) => title.startsWith(`Phase ${index + 1}: `))) failures.push("table of contents: phase titles should use colons");

  for (const file of files) {
    await page.goto(`http://127.0.0.1:8767/DATABASES/lessons/${file}`, { waitUntil: "load" });
    if (await page.locator(".dbviz").count() !== 1) failures.push(`${file}: visualization missing`);
    if (await page.locator(".quiz-q").count() !== 4) failures.push(`${file}: quiz did not render`);
    const initial = await page.locator(".dbviz-progress").textContent();
    await page.locator(".dbviz-controls button").last().click();
    if (initial === await page.locator(".dbviz-progress").textContent()) failures.push(`${file}: animation did not advance`);
    await page.locator(".quiz-options button").first().click();
    if (!/1 of|Done:/.test(await page.locator(".quiz-score").textContent())) failures.push(`${file}: quiz feedback did not update`);
    const font = await page.locator("body").evaluate((node) => getComputedStyle(node).fontFamily);
    if (!/Palatino|Georgia|serif/i.test(font)) failures.push(`${file}: course typography missing`);
  }

  await browser.close();
  if (failures.length) {
    console.error(failures.join("\n"));
    process.exit(1);
  }
  console.log(`Browser-smoked dashboard, table of contents, and ${files.length} representative database lessons.`);
})();
