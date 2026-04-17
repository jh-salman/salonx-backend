import assert from "node:assert/strict";
import test from "node:test";
import { ENGINE } from "../../src/modules/ghost-notes-engine/index.js";
import { ghostNotesAiRules } from "../../src/modules/ghost-notes-engine/services.ai.js";

test("ghost-notes-engine exports engine key", () => {
  assert.equal(ENGINE, "ghost-notes-engine");
});

test("ghost-notes AI rules follow-up returns 3 questions", () => {
  const q = ghostNotesAiRules.followUpQuestions({ last_service: "Balayage" });
  assert.equal(q.length, 3);
});
