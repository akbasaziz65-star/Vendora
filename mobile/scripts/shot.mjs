// Pictures of the screens in the size of the design, 390 x 844, with the demo shop.
// npx vite --port 5201 &   node scripts/shot.mjs 5201 <folder> home queue alerts
// "auth" is the sign in screen. "home:full" also shows what lies below the fold.
import { createRequire } from "node:module";
const { chromium } = createRequire("/")("playwright");

const [port, folder, ...names] = process.argv.slice(2);
const browser = await chromium.launch();
await Promise.all(names.map(async (wanted) => {
  const [name, full] = wanted.split(":");
  const page = await browser.newPage({ viewport: { width: 390, height: full ? 2200 : 844 }, locale: "tr-TR", timezoneId: "Europe/Istanbul" });
  page.on("pageerror", (error) => console.log(`${name}: ${error.message}`));
  await page.goto(`http://localhost:${port}/?demo&${name === "auth" ? "cikis" : `ekran=${name}`}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${folder}/${name}${full ? "-full" : ""}.png` });
}));
await browser.close();
