import { expect, it } from "vitest";
import { blankOutreach, outreachChange, outreachCommand, outreachLink } from "../../src/lib/outreach";

const fields = { ...blankOutreach, destination: "team@example.com", source_url: "https://example.com/contact",
  basis: "Requested a proposal", subject: "A & B", body: "First line\nSecond line" };

it("builds an encoded composer link only for a valid approved draft", () => {
  const record = { ...fields, key: "bankless", revision: 2 };
  expect(outreachLink({ ...record, status: "Draft" })).toBeUndefined();
  expect(outreachLink({ ...record, status: "Approved" }))
    .toBe("mailto:team@example.com?subject=A%20%26%20B&body=First%20line%0ASecond%20line");
  expect(outreachLink({ ...record, status: "Approved", channel: "social", destination: "javascript:alert(1)" })).toBeUndefined();
});

it("preserves query-based profiles and invalidates approval on draft edits", () => {
  const command = outreachCommand.parse({ type: "draft", fields: { ...fields, channel: "social",
    destination: "https://www.facebook.com/profile.php?id=123#tracking" } });
  expect(outreachChange(command, "Approved", "Marketing Manager")).toMatchObject({
    destination: "https://www.facebook.com/profile.php?id=123", status: "Draft",
  });
  expect(outreachChange(command, "Do not contact", "Founder")).toBeNull();
});
