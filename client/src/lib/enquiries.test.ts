import { expect, it } from "vitest";
import { topicFromSearch } from "./enquiries";
import { pages, navItems } from "../../../shared/siteData";
it("uses the correct editable topics for player and sponsor enquiries", () => {
  expect(topicFromSearch("?topic=play")).toBe(
    "Playing or trying blind cricket"
  );
  expect(topicFromSearch("?topic=sponsor")).toBe("Sponsorship or support");
});
it("ignores unknown topics and arbitrary message text", () => {
  for (const url of [
    "",
    "?topic=constructor",
    "?topic=private",
    "?message=hello",
  ]) {
    expect(topicFromSearch(url)).toBe("");
  }
});
it("exposes the squad through primary navigation and avoids unconfirmed sponsorship prices", () => {
  expect(navItems.some(item => item.href === "/state-team")).toBe(true);
  expect(JSON.stringify(pages["/support/sponsor"])).not.toMatch(/\$\d/);
});
