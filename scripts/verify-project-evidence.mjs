import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export function validateEvidence(source) {
  assert.equal(source.schemaVersion, 2, "expected dated repository snapshots");
  assert.equal(source.verificationScope, "repository-snapshot");
  for (const field of ["verifiedAt", "repositoryVerifiedAt"]) {
    assert.match(source[field], /^\d{4}-\d{2}-\d{2}$/, `${field}: invalid date`);
    const parsed = new Date(`${source[field]}T00:00:00Z`);
    assert.ok(!Number.isNaN(parsed.valueOf()), `${field}: invalid date`);
    assert.equal(parsed.toISOString().slice(0, 10), source[field], `${field}: invalid calendar date`);
  }
  assert.ok(source.repositoryVerifiedAt >= source.verifiedAt, "repository snapshot predates evidence");
  for (const [id, project] of Object.entries(source.projects)) {
    const suiteTotal = Object.values(project.testSuites).reduce((sum, count) => sum + count, 0);
    assert.equal(project.testTotal, suiteTotal, `${id}: testTotal and suite sum differ`);
    assert.match(project.verifiedRef, /^[0-9a-f]{7,40}$/i, `${id}: invalid verifiedRef`);
    assert.match(project.release, /^v\d+\.\d+\.\d+$/, `${id}: invalid release`);
    assert.ok(project.highlights.length >= 3, `${id}: recruiter highlights missing`);
    assert.ok(project.boundary.length >= 40, `${id}: evidence boundary missing`);
    assert.match(project.repository, /^https:\/\/github\.com\/leonwwest\/[\w.-]+$/, `${id}: invalid repository`);
    assert.match(project.repositorySnapshot.head, /^[0-9a-f]{40}$/i, `${id}: invalid repository head`);
    assert.match(project.repositorySnapshot.latestRelease, /^v\d+\.\d+\.\d+$/, `${id}: invalid snapshot release`);
    assert.ok(project.ciRun.startsWith(`${project.repository}/actions/runs/`), `${id}: CI belongs to another repository`);
    assert.match(project.ciRun.split("/").at(-1), /^\d+$/, `${id}: invalid CI run ID`);
  }
}

export async function verifyRemoteEvidence(source, fetchImpl = fetch) {
  validateEvidence(source);
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "leon-westermeir-portfolio-evidence-check",
  };
  async function github(endpoint, label) {
    const response = await fetchImpl(`https://api.github.com/${endpoint}`, {
      headers,
      signal: AbortSignal.timeout(20_000),
    });
    assert.equal(response.status, 200, `${label}: GitHub lookup failed (${response.status})`);
    return response.json();
  }
  // Historical execution evidence stays pinned to its successful CI run. Only the
  // separately dated repository snapshot is compared with today's main/release.
  for (const [id, project] of Object.entries(source.projects)) {
    const slug = new URL(project.repository).pathname.slice(1);
    const runId = project.ciRun.split("/").at(-1);
    const [head, release, run] = await Promise.all([
      github(`repos/${slug}/commits/main`, `${id}: main`),
      github(`repos/${slug}/releases/latest`, `${id}: release`),
      github(`repos/${slug}/actions/runs/${runId}`, `${id}: recorded CI`),
    ]);
    assert.equal(head.sha, project.repositorySnapshot.head, `${id}: repository snapshot is stale`);
    assert.equal(release.tag_name, project.repositorySnapshot.latestRelease, `${id}: release snapshot is stale`);
    assert.equal(run.status, "completed", `${id}: recorded CI is incomplete`);
    assert.equal(run.conclusion, "success", `${id}: recorded CI did not pass`);
    assert.ok(run.head_sha.startsWith(project.verifiedRef), `${id}: CI does not verify the recorded ref`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const source = JSON.parse(await readFile(new URL("../content/project-evidence.json", import.meta.url), "utf8"));
  const remote = process.argv.includes("--remote");
  if (remote) await verifyRemoteEvidence(source);
  else validateEvidence(source);
  console.log(`Verified ${Object.keys(source.projects).length} project evidence records${remote ? " and repository snapshots against GitHub" : ""}. Execution evidence: ${source.verifiedAt}; repository snapshot: ${source.repositoryVerifiedAt}.`);
}
