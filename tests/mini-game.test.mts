import assert from "node:assert/strict";
import test from "node:test";
import {
  applyMiniGameResult,
  type MiniGamePersistence,
  type MiniGamePlayer,
  type MiniGameRewardPolicy,
} from "../app/mini-game.ts";

const player: MiniGamePlayer = Object.freeze({
  profileId: "local-primary",
  unlockedIds: Object.freeze(["wearable.essma.vestido-girasol"]),
});
const policy: MiniGameRewardPolicy = {
  allowedUnlockIds: new Set(["wearable.essma.vestido-girasol", "wearable.tori.gorrito-hojita"]),
};

function persistence() {
  const saves: MiniGamePlayer[] = [];
  const adapter: MiniGamePersistence = { save: async (next) => { saves.push(next); } };
  return { adapter, saves };
}

test("only allowed catalog unlock rewards are persisted atomically", async () => {
  const { adapter, saves } = persistence();
  const outcome = await applyMiniGameResult(player, {
    status: "completed",
    rewards: [{ type: "unlock", catalogId: "wearable.tori.gorrito-hojita" }],
  }, policy, adapter);

  assert.equal(outcome.status, "saved");
  assert.deepEqual(outcome.awardedIds, ["wearable.tori.gorrito-hojita"]);
  assert.equal(saves.length, 1);
  assert.deepEqual(saves[0]?.unlockedIds, ["wearable.essma.vestido-girasol", "wearable.tori.gorrito-hojita"]);
  assert.deepEqual(player.unlockedIds, ["wearable.essma.vestido-girasol"]);
  assert.notEqual(saves[0], player);
});

test("invalid rewards are rejected before any profile save", async () => {
  const { adapter, saves } = persistence();
  const outcome = await applyMiniGameResult(player, {
    status: "completed",
    rewards: [
      { type: "unlock", catalogId: "wearable.tori.gorrito-hojita" },
      { type: "unlock", catalogId: "not-in-the-catalog" },
    ],
  }, policy, adapter);

  assert.deepEqual(outcome, { status: "rejected", reason: "invalid-reward", player });
  assert.equal(saves.length, 0);
  assert.deepEqual(player.unlockedIds, ["wearable.essma.vestido-girasol"]);
});

test("duplicate rewards are rejected before any profile save", async () => {
  const { adapter, saves } = persistence();
  const reward = { type: "unlock" as const, catalogId: "wearable.tori.gorrito-hojita" };
  const outcome = await applyMiniGameResult(player, { status: "completed", rewards: [reward, reward] }, policy, adapter);

  assert.deepEqual(outcome, { status: "rejected", reason: "invalid-reward", player });
  assert.equal(saves.length, 0);
});

test("destination v1 reward allowlists stay empty so Salir cannot invent unlocks", async () => {
  const { DESTINATION_REWARD_IDS } = await import("../app/lib/destinations.ts");
  assert.equal(DESTINATION_REWARD_IDS.length, 0);
  const emptyPolicy: MiniGameRewardPolicy = {
    allowedUnlockIds: new Set(DESTINATION_REWARD_IDS),
  };
  const { adapter, saves } = persistence();
  const completedEmpty = await applyMiniGameResult(
    player,
    { status: "completed", rewards: [] },
    emptyPolicy,
    adapter,
  );
  const invented = await applyMiniGameResult(
    player,
    {
      status: "completed",
      rewards: [{ type: "unlock", catalogId: "wearable.tori.gorrito-hojita" }],
    },
    emptyPolicy,
    adapter,
  );
  assert.equal(completedEmpty.status, "saved");
  assert.deepEqual(completedEmpty.awardedIds, []);
  assert.deepEqual(invented, { status: "rejected", reason: "invalid-reward", player });
  assert.equal(saves.length, 0);
});

test("cancelled and failed mini-games never save or mutate the profile", async () => {
  const { adapter, saves } = persistence();
  const cancelled = await applyMiniGameResult(player, { status: "cancelled" }, policy, adapter);
  const failed = await applyMiniGameResult(player, { status: "failed", reason: "runtime-error" }, policy, adapter);

  assert.deepEqual(cancelled, { status: "ignored", reason: "cancelled", player });
  assert.deepEqual(failed, { status: "ignored", reason: "failed", player });
  assert.equal(saves.length, 0);
  assert.deepEqual(player.unlockedIds, ["wearable.essma.vestido-girasol"]);
});

test("garden activity reward policy unlocks allowlisted catalog items", async () => {
  const { GARDEN_REWARD_IDS } = await import("../app/garden-activity.tsx");
  const gardenPolicy: MiniGameRewardPolicy = {
    allowedUnlockIds: new Set(GARDEN_REWARD_IDS),
  };
  const { adapter, saves } = persistence();
  const outcome = await applyMiniGameResult(
    player,
    {
      status: "completed",
      rewards: [{ type: "unlock", catalogId: "decor.rancho.maceta-girasol" }],
    },
    gardenPolicy,
    adapter,
  );

  assert.equal(outcome.status, "saved");
  assert.deepEqual(outcome.awardedIds, ["decor.rancho.maceta-girasol"]);
  assert.equal(saves.length, 1);
});

test("care activity reward policy unlocks allowlisted catalog items", async () => {
  const { CARE_REWARD_IDS } = await import("../app/care-activity.tsx");
  const carePolicy: MiniGameRewardPolicy = {
    allowedUnlockIds: new Set(CARE_REWARD_IDS),
  };
  const { adapter, saves } = persistence();
  const outcome = await applyMiniGameResult(
    player,
    {
      status: "completed",
      rewards: [{ type: "unlock", catalogId: "decor.rancho.maceta-corazon" }],
    },
    carePolicy,
    adapter,
  );

  assert.equal(outcome.status, "saved");
  assert.deepEqual(outcome.awardedIds, ["decor.rancho.maceta-corazon"]);
  assert.equal(saves.length, 1);
});

import { beside, bound, discover, stops, type Trail } from "../app/lib/ranch-walk.ts";
import { ranchScenarios } from "../app/lib/game-catalog.ts";

test("walking stays on the ground and stops beside each toy", () => {
  assert.deepEqual(bound({ x: -10, y: -8 }), { x: 10, y: 58 });
  assert.deepEqual(bound({ x: 150, y: 200 }), { x: 90, y: 94 });
  for (const stop of stops) {
    assert.ok(Math.abs(beside(stop).x - stop.x) >= 14);
    assert.deepEqual(bound(beside(stop)), beside(stop));
  }
});

test("exploration keeps unique discoveries in each ranch scene", () => {
  let trail: Trail = {};
  for (const place of ranchScenarios) {
    for (const i of [1, 2, 0]) {
      const previous = trail;
      trail = discover(trail, place.id, i);
      assert.notEqual(trail, previous);
      assert.equal(discover(trail, place.id, i), trail);
      assert.equal(discover(trail, place.id, 99), trail);
    }
  }
  assert.equal(Object.values(trail).flat().length, 15);
});
