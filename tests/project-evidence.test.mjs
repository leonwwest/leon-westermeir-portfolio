import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { validateEvidence, verifyRemoteEvidence } from "../scripts/verify-project-evidence.mjs";

const source = JSON.parse(await readFile(new URL("../content/project-evidence.json", import.meta.url), "utf8"));

function fixture() {
  const data = structuredClone(source);
  data.projects = { "azure-platform": data.projects["azure-platform"] };
  return data;
}

function githubFixture(data, overrides = {}) {
  const project = data.projects["azure-platform"];
  return async (url) => {
    const body = url.endsWith("/commits/main")
      ? { sha: project.repositorySnapshot.head, ...overrides.head }
      : url.endsWith("/releases/latest")
        ? { tag_name: project.repositorySnapshot.latestRelease, ...overrides.release }
        : { status: "completed", conclusion: "success", head_sha: project.verifiedRef.padEnd(40, "0"), ...overrides.run };
    return { status: 200, json: async () => body };
  };
}

test("accepts a current repository snapshot without relabeling old execution evidence", async () => {
  const data = fixture();
  assert.notEqual(data.projects["azure-platform"].verifiedRef, data.projects["azure-platform"].repositorySnapshot.head.slice(0, 7));
  await verifyRemoteEvidence(data, githubFixture(data));
  assert.equal(data.verifiedAt, "2026-08-24");
});

test("rejects drift in the repository head or latest release", async () => {
  const data = fixture();
  await assert.rejects(verifyRemoteEvidence(data, githubFixture(data, { head: { sha: "0".repeat(40) } })), /repository snapshot is stale/);
  await assert.rejects(verifyRemoteEvidence(data, githubFixture(data, { release: { tag_name: "v9.0.0" } })), /release snapshot is stale/);
});

test("rejects failed CI and a successful run for the wrong evidence ref", async () => {
  const data = fixture();
  await assert.rejects(verifyRemoteEvidence(data, githubFixture(data, { run: { conclusion: "failure" } })), /recorded CI did not pass/);
  await assert.rejects(verifyRemoteEvidence(data, githubFixture(data, { run: { head_sha: "0".repeat(40) } })), /CI does not verify the recorded ref/);
});

test("rejects an impossible date and evidence linked to another repository's CI", () => {
  const data = fixture();
  data.repositoryVerifiedAt = "2026-02-30";
  assert.throws(() => validateEvidence(data), /invalid calendar date/);
  data.repositoryVerifiedAt = source.repositoryVerifiedAt;
  data.projects["azure-platform"].ciRun = "https://github.com/leonwwest/other/actions/runs/123";
  assert.throws(() => validateEvidence(data), /CI belongs to another repository/);
});
