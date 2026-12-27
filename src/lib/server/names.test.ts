import { describe, expect, it } from "vitest";
import { readImage, slug } from "./names";

describe("slug", () => {
  it("makes a username from a name", () => expect(slug("Raisa Khan!")).toBe("raisakhan"));
  it("has a name for people without Latin letters", () => expect(slug("নিলয়")).toBe("collector"));
  it("never makes one that is too long", () => expect(slug("a".repeat(60)).length).toBeLessThanOrEqual(16));
});
describe("readImage", () => {
  const url = (b: Buffer, type = "jpeg") => `data:image/${type};base64,${b.toString("base64")}`;
  const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(200)]);
  it("accepts a JPEG", () => expect(readImage(url(jpeg), 1000)?.bytes.length).toBe(203));
  it("refuses other files dressed as a photo", () =>
    expect(readImage(url(Buffer.from("<svg onload=alert(1)>".repeat(20))), 1000)).toBeNull());
  it("refuses a type that does not match the bytes", () =>
    expect(readImage(url(jpeg, "png"), 1000)).toBeNull());
  it("refuses other types and links", () => {
    expect(readImage(url(jpeg, "svg+xml"), 1000)).toBeNull();
    expect(readImage("https://example.com/a.jpg", 1000)).toBeNull();
  });
  it("refuses a photo that is too big", () => expect(readImage(url(jpeg), 100)).toBeNull());
});
