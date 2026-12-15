import { expect, it } from "vitest";
import { pdfName, validConfig } from "./library";
const config = {
  url: "https://example.supabase.co",
  publishableKey: "sb_publishable_test",
};
it("keeps unconfigured or invalid libraries closed", () => {
  expect(validConfig(config)).toBe(true);
  for (const value of [
    null,
    {},
    { ...config, url: config.url + ".example.com" },
    { ...config, publishableKey: "sb_secret_test" },
  ]) {
    expect(validConfig(value)).toBe(false);
  }
});
it("accepts plain PDF names within the bucket limit", () => {
  expect(pdfName("Club minutes.PDF", 10485760)).toBe("Club minutes.pdf");
  for (const name of ["..", "a/b.pdf", "x.pdf.exe", "a".repeat(91) + ".pdf"]) {
    expect(pdfName(name, 200)).toBeNull();
  }
  expect(pdfName("Notes.pdf", 10485761)).toBeNull();
  expect(pdfName("Notes.pdf", 0)).toBeNull();
});
