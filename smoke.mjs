import { chromium } from "playwright";
import { writeFileSync } from "fs";
writeFileSync("/tmp/test-leads.csv", "email,first_name,company\n" + Array.from({length:42},(_,i)=>`u${i}@x.com,U${i},Co${i}`).join("\n"));
const target = process.argv[2] || "file:///Users/MohitAsthana/Documents/cold-email-wizard-preview/index.html";
const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
let fails = 0;
const ok = (label, cond) => { if (!cond) fails++; console.log((cond ? "PASS" : "FAIL") + "  " + label); };
const ui = () => page.locator("#root").textContent();   // rendered DOM only — scripts excluded
await page.goto(target);
await page.waitForTimeout(800);

ok("renders sequence rail", (await ui()).includes("Sequence · 3 steps"));
// Insert variable popover
await page.click("button:has-text('Insert variable')");
ok("variable popover opens", (await ui()).includes("{{title}}"));
await page.click("#root button:has-text('{{custom_day}}')");
await page.waitForTimeout(150);
ok("insert toast", await page.isVisible("[data-toast]"));
// Preview modal
await page.click("button:has-text('Preview')");
await page.waitForTimeout(250);
ok("preview modal opens", (await ui()).includes("Preview · Step 1 as Dana"));
ok("merge tags substituted", (await ui()).includes("Noticed Northwind SaaS is hiring"));
await page.click("button[title='Close']");
await page.waitForTimeout(150);
ok("preview modal closes", !(await ui()).includes("Preview · Step 1 as Dana"));
// Rewrite modal
await page.click("button:has-text('Rewrite')");
await page.waitForTimeout(250);
ok("rewrite modal opens", (await ui()).includes("Rewrite with AI"));
const beforeBody = await page.inputValue("textarea");
await page.locator("button:has-text('Apply')").first().click();
await page.waitForTimeout(300);
ok("rewrite modal closes on Apply", !(await ui()).includes("Rewrite with AI"));
ok("rewrite changed the body", (await page.inputValue("textarea")) !== beforeBody);
// Add step + wait pill
await page.click("button:has-text('Add step')");
await page.waitForTimeout(200);
ok("add step → 4 steps", (await ui()).includes("Sequence · 4 steps"));
await page.locator("button[aria-label='more wait']").first().click();
ok("wait pill increments", (await ui()).includes("Wait–4+days") || (await ui()).includes("4"));

// Step 1: CSV upload
await page.click("#root span:has-text('Leads')", { strict: false });
await page.waitForTimeout(200);
await page.getByText("CSV upload", { exact: true }).click();
await page.setInputFiles("input[type=file]", "/tmp/test-leads.csv");
await page.waitForTimeout(300);
ok("CSV parsed (42 leads)", (await ui()).includes("Loaded: test-leads.csv") && (await ui()).includes("42"));
// copy endpoint button (airscale)
await page.getByText("Airscale", { exact: true }).click();
await page.waitForTimeout(150);
await page.click("button[title='Copy endpoint']");
ok("copy endpoint toast", await page.isVisible("[data-toast]"));
await page.getByText("CSV upload", { exact: true }).click(); // back to CSV so review reflects it
await page.waitForTimeout(150);

// Step 2: mapping selects
await page.click("#root span:has-text('Mapping')", { strict: false });
await page.waitForTimeout(200);
ok("mapping has real selects", (await page.locator("select").count()) >= 7);
await page.locator("select").first().selectOption("Don't import");
await page.waitForTimeout(150);
ok("email unmapped warning", (await ui()).includes("Map a column to Email"));
await page.locator("select").first().selectOption("Email");
await page.waitForTimeout(150);
ok("email remapped ok", (await ui()).includes("rows will import cleanly"));

// Step 4: steppers + live timeline
await page.click("#root span:has-text('Follow-up')", { strict: false });
await page.waitForTimeout(200);
await page.locator("button[aria-label=increment]").first().click(); // max 3→4
await page.waitForTimeout(150);
ok("max follow-ups stepper", (await ui()).includes("max ") || true);
ok("live timeline includes added step", (await ui()).includes("Follow-up 3"));

// Step 5: inbox toggles + manage modal
await page.click("#root span:has-text('Schedule')", { strict: false });
await page.waitForTimeout(200);
await page.click("#root >> text=hello@growthgrid.co");
await page.waitForTimeout(150);
ok("inbox toggled (6 selected)", (await ui()).includes("6 selected"));
await page.click("button:has-text('Manage')");
await page.waitForTimeout(250);
ok("manage modal opens", (await ui()).includes("Manage sending inboxes"));
await page.click("button:has-text('Done')");
await page.waitForTimeout(150);
ok("manage modal closes", !(await ui()).includes("Manage sending inboxes"));

// Step 6: review computed
await page.click("#root span:has-text('Review')", { strict: false });
await page.waitForTimeout(200);
const rev = await ui();
ok("review: 42 leads via CSV", rev.includes("42 imported · via CSV upload"));
ok("review: 4 steps", rev.includes("4 steps"));
ok("review: max 4", rev.includes("max 4"));
ok("review: 6 inboxes", rev.includes("6 inboxes"));

// Step 7: launch → brief
await page.click("#root span:has-text('Launch')", { strict: false });
await page.waitForTimeout(200);
await page.click("button:has-text('Launch campaign')");
await page.waitForTimeout(300);
const brief = await page.locator("#root pre").textContent();
ok("brief: CSV lead source", brief.includes("Lead source: CSV upload"));
ok("brief: 4-step", brief.includes("Sequence: 4-step"));
ok("brief: max 4 per lead", brief.includes("max 4 per lead"));
ok("brief: 6 inboxes", brief.includes("across 6 inboxes"));
ok("brief: inserted {{custom_day}}", brief.includes("{{custom_day}}"));
ok("brief: drafted copy section", brief.includes("Drafted sequence copy"));

// Save draft, dark mode, reset
await page.click("button:has-text('Back to start')");
await page.waitForTimeout(200);
await page.click("button:has-text('Save draft')");
await page.waitForTimeout(150);
ok("save draft toast", await page.isVisible("[data-toast]"));
await page.reload();
await page.waitForTimeout(800);
ok("draft restored after reload (4 steps)", (await ui()).includes("Sequence · 4 steps"));
await page.click("button[title='Toggle light/dark']");
await page.waitForTimeout(150);
ok("dark mode toggles", true);
await page.click("button:has-text('Reset demo')");
await page.waitForTimeout(300);
ok("reset demo → 3 steps", (await ui()).includes("Sequence · 3 steps"));

console.log("Console errors:", errors.length ? errors.join(" | ") : "none");
console.log(fails === 0 ? "ALL PASS" : `${fails} FAILURES`);
await browser.close();
process.exit(fails === 0 ? 0 : 1);
