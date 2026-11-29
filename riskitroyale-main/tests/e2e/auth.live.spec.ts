import { createHmac } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";

const login = async (page: Page, name: string, password = process.env.ROYAL_E2E_PASSWORD!) => {
  const email = process.env[`ROYAL_E2E_${name}_EMAIL`];
  if (!email || !password) throw new Error(`Configure ROYAL_E2E_${name}_EMAIL and ROYAL_E2E_PASSWORD for live local QA.`);
  await page.goto("/login");
  await page.getByLabel("Work email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
};

function totp(secret: string) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bits = [...secret.toUpperCase()].map(letter => alphabet.indexOf(letter).toString(2).padStart(5, "0")).join("");
  const key = Buffer.from(bits.match(/.{8}/g)!.map(byte => Number.parseInt(byte, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const digest = createHmac("sha1", key).update(counter).digest();
  return String((digest.readUInt32BE(digest.at(-1)! & 15) & 0x7fffffff) % 1000000).padStart(6, "0");
}

test("unauthenticated users are redirected and invalid sign-in fails", async ({ page }) => {
  await page.goto("/strategy/missions");
  await expect(page).toHaveURL(/\/login$/);
  await login(page, "EDITOR", "wrong-password");
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Sign-in failed");
});

test("authenticated mission and task changes persist in Postgres across sessions", async ({ page }) => {
  await login(page, "EDITOR");
  await expect(page.getByRole("heading", { name: "Command Center" })).toBeVisible();
  await page.goto("/strategy/missions");
  const name = `Verified QA mission ${Date.now()}`;
  await page.getByRole("button", { name: "New mission" }).click();
  await page.getByLabel("Title", { exact: true }).fill(name);
  await page.getByRole("button", { name: "Save mission" }).click();
  await expect(page.getByRole("button", { name, exact: true })).toBeVisible();
  await page.getByRole("button", { name, exact: true }).click();
  const updated = name + " updated";
  await page.getByLabel("Title", { exact: true }).fill(updated);
  await page.getByRole("button", { name: "Save mission" }).click();
  await page.goto("/operations/tasks");
  const task = `Task for ${name}`;
  await page.getByRole("button", { name: "New task", exact: true }).first().click();
  await page.getByLabel("Title", { exact: true }).fill(task);
  await page.getByRole("combobox", { name: "Mission", exact: true }).selectOption({ label: updated });
  await page.getByRole("button", { name: "Save task" }).click();
  await page.getByRole("button", { name: `Complete ${task}` }).click();
  await expect(page.getByRole("button", { name: `Reopen ${task}` })).toBeVisible();
  await page.getByLabel("Profile menu").click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await login(page, "EDITOR");
  await expect(page.getByRole("heading", { name: "Command Center" })).toBeVisible();
  await page.goto("/operations/tasks");
  await expect(page.getByRole("button", { name: `Reopen ${task}` })).toBeVisible();
});

test("a viewer in another workspace sees neither records nor write controls", async ({ page }) => {
  await login(page, "VIEWER");
  await expect(page.getByRole("heading", { name: "Command Center" })).toBeVisible();
  await page.goto("/strategy/missions");
  await expect(page.getByRole("button", { name: "New mission" })).toHaveCount(0);
  await expect(page.getByText("No records match this view.")).toBeVisible();
  await page.goto("/crm/creators");
  await expect(page.getByText("0 prospects", { exact: true })).toBeVisible();
});

test("a privileged account enrolls MFA before accessing workspace data", async ({ page }) => {
  await login(page, "FOUNDER");
  await expect(page).toHaveURL(/\/mfa$/);
  await page.getByRole("button", { name: "Set up authenticator" }).click();
  const secret = await page.locator(".mfa-setup code").textContent();
  expect(secret).toBeTruthy();
  await page.getByLabel("Authenticator code").fill(totp(secret!));
  await page.getByRole("button", { name: "Verify code" }).click();
  await expect(page.getByRole("heading", { name: "Command Center" })).toBeVisible();
  await page.goto("/settings/integrations");
  await page.getByRole("textbox", { name: "Search integrations" }).fill("Z.ai");
  await page.getByRole("button", { name: "View configuration" }).click();
  await page.getByRole("button", { name: "Request configuration" }).click();
  await expect(page.getByRole("button", { name: "Configuration requested" })).toBeVisible();
  await page.reload();
  await page.getByRole("textbox", { name: "Search integrations" }).fill("Z.ai");
  await page.getByRole("button", { name: "Configuration requested" }).click();
  await page.getByRole("button", { name: "Withdraw request" }).click();
  await expect(page.getByRole("button", { name: "View configuration" })).toBeVisible();
});

test("marketing manager can save an outreach draft across sessions and must await leadership", async ({ page }) => {
  await login(page, "EDITOR");
  await expect(page.getByRole("heading", { name: "Command Center" })).toBeVisible();
  await page.goto("/crm/creators");
  async function openProspect() {
    await page.getByRole("button", { name: "The Defiant", exact: true }).click();
    await page.getByRole("button", { name: "Contact prospect" }).click();
  }
  await openProspect();
  if (await page.getByRole("button", { name: "Edit draft" }).isVisible()) {
    await page.getByRole("button", { name: "Edit draft" }).click();
  }
  await page.getByLabel("Public business email").fill("partnerships@example.com");
  await page.getByLabel("Verification source URL").fill("https://example.com/source");
  await page.getByLabel("Consent or outreach basis").fill("Requested a proposal.");
  await page.getByLabel("Subject", { exact: true }).fill("Partnership");
  await page.getByLabel("Outreach message").fill("Could we schedule a short conversation?");
  await page.getByRole("button", { name: "Save outreach draft" }).click();
  await expect(page.getByText("Awaiting approval from a Founder or Head of Marketing.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Approve outreach" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Open email draft" })).toHaveCount(0);
  await page.reload();
  await openProspect();
  await expect(page.getByText("partnerships@example.com", { exact: true })).toBeVisible();
});
