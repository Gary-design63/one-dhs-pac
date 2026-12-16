// Run with node --test scripts/check-community-brief-work.mjs. No live database or learner records.
import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import { briefOptions } from "../lib/communities/brief-options.ts";

const file = path => new URL("../" + path, import.meta.url);
const read = path => readFileSync(file(path), "utf8");
const catalog = JSON.parse(read("data/blocks/ref-community-briefs.json"));
const rows = catalog.items.map(({ id, title }) => ({ slug: id, title }));
const fixture = { configured: true, rows, sql: "" };
globalThis.__briefCheckFixture = fixture;

// Resolve Next aliases and replace only the server boundary and DB connection for this process.
const mock = code => "data:text/javascript," + encodeURIComponent(code);
const aliases = new Map([
  ["server-only", mock("export {};")],
  ["@/data/blocks/ref-community-briefs.json", mock("export default " + JSON.stringify(catalog))],
  ["@/lib/db", mock(`
    const f = globalThis.__briefCheckFixture;
    export const databaseConfigured = () => f.configured;
    export const sql = () => async parts => {
      f.sql = parts.join("");
      if (!f.rows) throw new Error("Simulated outage");
      return f.rows;
    };
  `)],
  ["@/lib/communities/briefs", file("lib/communities/briefs.ts").href],
  ["@/lib/communities/brief-options", file("lib/communities/brief-options.ts").href],
]);
const hooks = registerHooks({
  resolve(specifier, context, next) {
    return aliases.has(specifier) ? { url: aliases.get(specifier), shortCircuit: true } : next(specifier, context);
  },
});
const { GET } = await import("../app/api/community-briefs/route.ts");
const { publishedCommunities } = await import("../lib/communities/briefs.ts");
hooks.deregister();
delete globalThis.__briefCheckFixture;

test("each catalog item resolves to its original resource, with Tribal guidance retained", async () => {
  const response = await GET();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.match(fixture.sql, /status = 'published' and parent_id is null and kind = 'community_brief'/);
  const choices = await response.json();
  assert.ok(rows.length > 0);
  assert.equal(choices.length, rows.length);
  for (const row of rows) {
    const item = choices.find(option => option.href === "/r/" + row.slug + "#full-brief");
    assert.equal(item?.title, row.title);
  }
  assert.deepEqual(choices.filter(item => item.defer).map(item => item.id).sort(),
    ["alaska-native", "native-american", "tribal-nations"]);
});

test("edits, additions and withdrawals are reflected on the next request", async () => {
  fixture.rows = [{ slug: "community-rural", title: "Revised" }, { slug: "community-new", title: "Another brief" }];
  const result = await (await GET()).json();
  assert.deepEqual(result.map(item => item.title), ["Another brief", "Revised"]);
  fixture.rows = [];
  assert.deepEqual(await (await GET()).json(), []);
  fixture.rows = rows;
});

test("a store outage never advertises a static list as published", async () => {
  for (const configured of [true, false]) {
    fixture.configured = configured;
    fixture.rows = null;
    const response = await GET();
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), []);
    assert.equal((await publishedCommunities()).length, catalog.items.length);
  }
  fixture.configured = true;
  fixture.rows = rows;
});

test("rejects path, query, fragment and markup injection in an id", () => {
  const ids = ["../x", "//example.com", "x?draft=foo", "x#frag", "<img>", "", "a".repeat(81)];
  assert.deepEqual(briefOptions(ids.map(id => ({ id, title: "Title" })), []), []);
});

test("the finder keeps drafts on the original page and offers both programs’ directories", () => {
  const component = read("components/community-brief-check.tsx");
  const links = component.match(/<a [^>]+>/g) ?? [];
  assert.equal(links.length, 2);
  for (const link of links) {
    assert.match(link, /aria-describedby=\{id\}/);
    assert.match(link, /target="_blank" rel="noopener noreferrer"/);
  }
  assert.match(component, /"\/minnesota-communities" : "\/library\?collection=minnesota-communities"/);
  assert.match(component, /<label htmlFor=\{id \+ "-community"\}/);
  assert.match(component, /<select id=\{id \+ "-community"\}/);
  assert.match(component, /fetch\("\/api\/community-briefs", \{ signal, cache: "no-store", referrerPolicy: "no-referrer" \}\)/);
  assert.doesNotMatch(component, /localStorage|sessionStorage|document\.cookie|window\.location|innerHTML/);
});

test("all decision surfaces use the shared finder", () => {
  const paths = [
    "components/analysis-toolkit.tsx", "components/analysis-work-links.tsx", "components/hcbs-tools.tsx",
    "components/conversation-planner.tsx", "components/equity-toolkit/structural-review-workspace.tsx",
    "components/equity-toolkit/worked-example.tsx", "app/learn/leadership/shared-decision-review/review.tsx",
    "app/trainings/[id]/page.tsx",
  ];
  for (const path of paths) assert.match(read(path), /<CommunityBriefCheck /, path);
});
