import { describe, expect, it } from "vitest";
import { contactMethod, gaPageUrl, gaReferrer, stripPageView } from "../analytics";

const B = "https://www.himalayanarcadventure.com";

describe("stripPageView (analytics privacy filter)", () => {
  it("drops booking ids and reset codes from the address", () => {
    expect(stripPageView({ type: "pageview", url: `${B}/checkout?booking=85bc8880-ca05-407a-a91c-4b0d03b0f25c` })?.url).toBe(`${B}/checkout`);
    expect(stripPageView({ type: "pageview", url: `${B}/reset-password?token_hash=abc&type=recovery#x` })?.url).toBe(`${B}/reset-password`);
  });

  it("keeps ordinary pages as they are", () => {
    expect(stripPageView({ type: "pageview", url: `${B}/treks/kuari-pass` })).toEqual({ type: "pageview", url: `${B}/treks/kuari-pass` });
  });

  it("doesn't count the admin area", () => {
    expect(stripPageView({ type: "pageview", url: `${B}/admin` })).toBeNull();
    expect(stripPageView({ type: "pageview", url: `${B}/admin/payments?x=1` })).toBeNull();
    expect(stripPageView({ type: "pageview", url: `${B}/administration-guide` })).not.toBeNull();
  });
});

describe("Google Analytics addresses", () => {
  it("keep campaign tags and drop everything private", () => {
    expect(gaPageUrl(`${B}/checkout?booking=85bc8880&utm_source=instagram#pay`)).toBe(`${B}/checkout?utm_source=instagram`);
    expect(gaPageUrl(`${B}/reset-password?token_hash=abc&type=recovery#access_token=x`)).toBe(`${B}/reset-password`);
  });

  it("carry the landing page's campaign to the page where analytics was allowed", () => {
    expect(gaPageUrl(`${B}/treks`, `${B}/?utm_source=ig&utm_medium=reel&next=/x`)).toBe(`${B}/treks?utm_source=ig&utm_medium=reel`);
  });

  it("strip the referrer's query", () => {
    expect(gaReferrer("https://www.google.com/search?q=kuari+pass")).toBe("https://www.google.com/search");
    expect(gaReferrer("")).toBe("");
  });
});

describe("contactMethod", () => {
  it("names the channel and ignores other links", () => {
    expect(contactMethod("https://wa.me/917817912062?text=Hi%20I%27m%20Asha")).toBe("whatsapp");
    expect(contactMethod("tel:+917817912062")).toBe("phone");
    expect(contactMethod("mailto:himalayanarcadventure@gmail.com")).toBe("email");
    expect(contactMethod(`${B}/treks`)).toBeNull();
  });
});
