import { describe, expect, it } from "vitest";
import { readJpeg, slug } from "./names";

describe("slug", () => {
  it("makes a username from a name", () => expect(slug("Raisa Khan!")).toBe("raisakhan"));
  it("has a name for people without Latin letters", () => expect(slug("নিলয়")).toBe("collector"));
  it("never makes one that is too long", () => expect(slug("a".repeat(60)).length).toBeLessThanOrEqual(16));
});
describe("readJpeg", () => {
  const url = (b: Buffer) => `data:image/jpeg;base64,${b.toString("base64")}`;
  const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(200)]);
  it("accepts a JPEG", () => expect(readJpeg(url(jpeg))?.length).toBe(203));
  it("refuses other files dressed as a JPEG", () =>
    expect(readJpeg(url(Buffer.from("<svg onload=alert(1)>".repeat(20))))).toBeNull());
  it("refuses other types and links", () => {
    expect(readJpeg(url(jpeg).replace("jpeg", "png"))).toBeNull();
    expect(readJpeg("https://example.com/a.jpg")).toBeNull();
  });
  it("refuses a photo that is too big", () =>
    expect(readJpeg(url(Buffer.concat([jpeg, Buffer.alloc(900_001)])))).toBeNull());
});
