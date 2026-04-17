import assert from "node:assert/strict";
import { test } from "node:test";
import { ENGINE } from "../../src/modules/empire-engine/index.js";

test("empire-engine exports engine key", () => {
  assert.equal(ENGINE, "empire-engine");
});
