import { test } from "node:test";
import assert from "node:assert/strict";
import { red } from "../src/lib/cv/ip.ts";

test("cuota: IPv4 tal cual; IPv6 por bloque /64", () => {
  assert.equal(red("190.1.2.3"), "190.1.2.3");
  assert.equal(red("::ffff:190.1.2.3"), "190.1.2.3");
  assert.equal(red("2001:db8:1:2:aaaa:bbbb:cccc:1"), red("2001:0db8:0001:0002::9"));
  assert.notEqual(red("2001:db8:1:2::1"), red("2001:db8:1:3::1"));
});
