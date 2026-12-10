import { expect, test } from "@playwright/test";

test("dashboard treats the target separately from unavailable data and offers keyboard search", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Command Center" })).toBeVisible();
  await expect(page.getByText("1,000,000", { exact: true })).toBeVisible();
  await expect(page.getByText("Awaiting authoritative game data")).toBeVisible();
  await expect(page.getByText("Development workspace", { exact: true })).toBeVisible();
  if (process.env.ROYAL_QA_SCREENSHOT) {
    await page.setViewportSize({ width: 1440, height: 960 });
    await page.screenshot({ path: process.env.ROYAL_QA_SCREENSHOT });
  }
  await page.keyboard.press("Control+k");
  const search = page.getByRole("textbox", { name: "Search pages and records" });
  await expect(search).toBeFocused();
  await search.fill("Missions");
  await page.getByRole("dialog").getByRole("button", { name: "Missions" }).click();
  await expect(page.getByRole("heading", { name: "Missions", exact: true }).first()).toBeVisible();
});

test("mission and linked task persist and task can be completed", async ({ page }) => {
  await page.goto("/strategy/missions");
  await page.getByRole("button", { name: "New mission" }).click();
  await page.getByLabel("Title", { exact: true }).fill("Track cohort readiness");
  await page.getByLabel("Owner", { exact: true }).fill("Operations");
  await page.getByRole("button", { name: "Save mission" }).click();
  await expect(page.getByRole("button", { name: "Track cohort readiness" })).toBeVisible();
  await page.getByRole("button", { name: "Track cohort readiness" }).click();
  await page.getByLabel("Title", { exact: true }).fill("Track practice cohort readiness");
  await page.getByRole("button", { name: "Save mission" }).click();
  await page.getByRole("link", { name: "Task Management" }).click();
  await expect(page.getByRole("heading", { name: "Task Management", exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "New task", exact: true }).first().click();
  await page.getByLabel("Title", { exact: true }).fill("Review readiness checklist");
  await page.getByRole("combobox", { name: "Mission", exact: true }).selectOption({ label: "Track practice cohort readiness" });
  await page.getByRole("button", { name: "Save task" }).click();
  await page.getByRole("button", { name: "Complete Review readiness checklist" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Reopen Review readiness checklist" })).toBeVisible();
});

test("prospect scope, integration state and source placeholders are honest", async ({ page }) => {
  await page.goto("/crm/creators");
  await expect(page.getByText("17 prospects")).toBeVisible();
  await page.getByRole("textbox", { name: "Search prospects" }).fill("Bankless");
  await expect(page.getByRole("button", { name: "Bankless", exact: true })).toHaveCount(1);
  await page.getByRole("button", { name: "Bankless" }).click();
  await expect(page.getByText("Project brief §05 · Media and advertising platforms · Bankless")).toBeVisible();
  await page.getByLabel("Internal notes").fill("Await original source");
  await page.getByRole("button", { name: "Save note" }).click();
  await page.getByRole("link", { name: "Integrations", exact: true }).click();
  await page.getByRole("textbox", { name: "Search integrations" }).fill("Z.ai");
  await page.getByRole("button", { name: "View configuration" }).click();
  await page.getByRole("button", { name: "Request configuration" }).click();
  await expect(page.getByRole("button", { name: "Configuration requested" })).toBeVisible();
  await expect(page.getByText("Not configured", { exact: true })).toBeVisible();
});

test("mobile navigation opens and the workspace fits the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/command-center");
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("link", { name: "Focus Mode", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Focus Mode" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeHidden();
  await expect(page.getByRole("button", { name: "Complete task", exact: true })).toBeVisible();
});

test("prospect outreach gates the composer and persists contact and opt-out history", async ({ page }) => {
  await page.goto("/crm/creators");
  async function openProspect() {
    await page.getByRole("button", { name: "Bankless", exact: true }).click();
    await page.getByRole("button", { name: "Contact prospect" }).click();
  }
  await openProspect();
  await page.getByLabel("Public business email").fill("partnership@example.com");
  await page.getByLabel("Verification source URL").fill("https://example.com/contact");
  await page.getByLabel("Consent or outreach basis").fill("Invited us to submit a proposal.");
  await page.getByLabel("Subject", { exact: true }).fill("Partnership");
  await page.getByLabel("Outreach message").fill("Could we schedule a short conversation?");
  await page.getByRole("button", { name: "Save outreach draft" }).click();
  await expect(page.getByRole("link", { name: "Open email draft" })).toHaveCount(0);
  await page.getByRole("button", { name: "Approve outreach" }).click();
  await expect(page.getByRole("link", { name: "Open email draft" })).toHaveAttribute("href", /^mailto:partnership@example\.com\?/);
  await page.getByRole("button", { name: "Mark as contacted" }).click();
  await expect(page.getByRole("dialog").getByText("Contacted", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Mark do not contact" }).click();
  await page.getByRole("button", { name: "Confirm do not contact" }).click();
  await expect(page.getByRole("dialog").getByText("Do not contact", { exact: true })).toBeVisible();
  await page.reload();
  await openProspect();
  await expect(page.getByRole("dialog").getByText("Do not contact", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open email draft" })).toHaveCount(0);
});

test("launch sprint board logs a result and moves the paid media gate", async ({ page }) => {
  await page.goto("/strategy/sprint");
  await expect(page.getByRole("heading", { name: "Launch Sprint" })).toBeVisible();
  await expect(page.getByText("Duel live")).toBeVisible();
  await expect(page.getByText("Too early").first()).toBeVisible();
  await page.getByLabel("Status for day 9").selectOption("Done");
  await page.getByRole("row", { name: /Recap \+ 2 clips/ }).getByRole("button", { name: "+ Log result" }).click();
  await page.getByLabel("Result against the review signal").fill("4,100 views, 62 replies");
  await page.getByRole("button", { name: "Save result" }).click();
  for (const [label, value] of [["Rooms held", "2"], ["Finishers", "40"], ["Back by day 7", "9"]]) {
    const fields = page.getByRole("spinbutton", { name: new RegExp("^" + label) });
    await expect(fields).toHaveCount(2);
    for (const field of await fields.all()) await field.fill(value);
  }
  await expect(page.getByText("Go", { exact: true }).first()).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "4,100 views, 62 replies" })).toBeVisible();
  await expect(page.getByText("Meets gate")).toHaveCount(2);
});
