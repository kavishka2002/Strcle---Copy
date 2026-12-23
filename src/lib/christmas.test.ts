import { expect, it } from "vitest";
import { christmasWindow } from "./christmas";

it("starts on the 23rd and ends after the 29th in Colombo, only in 2026", () => {
  const start = Date.parse("2026-12-22T18:30:00Z");
  const end = Date.parse("2026-12-29T18:30:00Z");
  expect(christmasWindow(start-1)).toEqual({active:false,next:start});
  expect(christmasWindow(start)).toEqual({active:true,next:end});
  expect(christmasWindow(end-1).active).toBe(true);
  expect(christmasWindow(end)).toEqual({active:false,next:null});
  expect(christmasWindow(Date.parse("2027-12-25"))).toEqual({active:false,next:null});
});
