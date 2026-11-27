import assert from "node:assert/strict";
import test from "node:test";
import { destination, distance, rooms, searchRooms } from "../lib/listings.ts";
import { localeFrom, resultCount, translator } from "../lib/i18n.ts";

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
  assert.deepEqual(ids("location=me-suot&radius=0.1"), ["me-suot"]);
  assert.equal(destination(new URLSearchParams("location=unlisted")), undefined);
  assert.equal(destination(new URLSearchParams("point=16.07,108.29")), undefined);
});

test("sorts by price and by distance from a selected campus", () => {
  assert.equal(ids("sort=price")[0], "ton-duc-thang");
  assert.equal(ids("campus=1&sort=distance")[0], "nguyen-luong-bang");
});

test("localized search adds translations while retaining original place names and filter values", () => {
  assert.deepEqual(ids("lang=ru&q=Дуй+Тан&type=Private+room"), ["ha-huy-tap"]);
  assert.deepEqual(ids("lang=vi&q=Đại+học+Bách+khoa"), ["nguyen-luong-bang"]);
  assert.deepEqual(ids("lang=ru&q=Me+Suot"), ["me-suot"]);
});

test("locale defaults, interpolation and Russian result counts", () => {
  assert.equal(localeFrom("unsupported"), "en");
  assert.equal(translator("vi")("From {name}", { name: "UEd" }), "Từ UEd");
  assert.equal(resultCount("ru", 1, false), "Найдено 1 объявление");
  assert.equal(resultCount("ru", 4, false), "Найдено 4 объявления");
  assert.equal(resultCount("ru", 11, true), "Сохранено 11 объявлений");
});
