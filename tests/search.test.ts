import assert from "node:assert/strict";
import test from "node:test";
import { destination, distance, rooms, searchRooms } from "../lib/listings.ts";

const ids = (query: string) => searchRooms(new URLSearchParams(query)).map(room => room.id);

test("Vietnamese queries match names with and without diacritics", () => {
  assert.deepEqual(ids("q=Me+Suot"), ["me-suot"]);
  assert.deepEqual(ids("q=Mẹ+Suốt"), ["me-suot"]);
  assert.deepEqual(ids("q=duy+tan"), ["ha-huy-tap"]);
  assert.equal(ids("q=Lien+Chieu").length, 3);
});

test("budget, room type and amenity combine", () => {
  assert.deepEqual(ids("min=2000000&max=3200000&type=Private+room&amenity=Wi-Fi"), ["me-suot","ha-huy-tap"]);
  assert.deepEqual(ids("max=2000000&type=Studio"), []);
  assert.equal(ids("min=Infinity").length, 4);
});

test("radius applies only with a valid destination", () => {
  assert.deepEqual(ids("campus=0&radius=0.5"), ["me-suot"]);
  assert.equal(ids("point=0,0&radius=0.5").length, 4);
  assert.ok(destination(new URLSearchParams("point=16.07,108.17")));
  assert.equal(distance(rooms[0],rooms[0]), 0);
});

test("sorts by price and by distance from a selected campus", () => {
  assert.equal(ids("sort=price")[0], "ton-duc-thang");
  assert.equal(ids("campus=1&sort=distance")[0], "nguyen-luong-bang");
});
