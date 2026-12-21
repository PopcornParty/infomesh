import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/index.js";

function mockDb(results = []) {
  const calls = [];
  return {
    calls,
    prepare(sql) {
      return {
        bind(...params) {
          calls.push({ sql, params });
          return { all: async () => ({ results }), first: async () => ({ id: "science", node_type: "CATEGORY", label: "Science", canonical_url: null, source_id: null }) };
        }
      };
    }
  };
}

test("root endpoint returns only top-level categories with child flags", async () => {
  const db = mockDb([{ id: "science", label: "Science", node_type: "CATEGORY", has_children: 1 }]);
  const response = await worker.fetch(new Request("https://infomesh.test/api/roots"), { DB: db });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.children[0].id, "science");
  assert.equal(body.children[0].has_children, 1);
  assert.match(db.calls[0].sql, /node_type='CATEGORY'/);
  assert.match(db.calls[0].sql, /NOT EXISTS/);
  assert.deepEqual(db.calls[0].params, [33, 0]);
  assert.equal(body.next_offset, null);
});

test("children endpoint queries only one parent's direct contains edges", async () => {
  const db = mockDb([{ id: "physics", label: "Physics", node_type: "SUBCATEGORY", has_children: 1 }]);
  const response = await worker.fetch(new Request("https://infomesh.test/api/children?parent_id=science&limit=32"), { DB: db });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.parent_id, "science");
  assert.equal(body.children[0].id, "physics");
  assert.match(db.calls[1].sql, /r.from_node=\?/);
  assert.match(db.calls[1].sql, /r.relationship_type='contains'/);
  assert.deepEqual(db.calls[1].params, ["science", 33, 0]);
});

test("children endpoint rejects a missing parent id", async () => {
  const db = mockDb();
  const response = await worker.fetch(new Request("https://infomesh.test/api/children"), { DB: db });
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, "parent_id_required");
  assert.equal(db.calls.length, 0);
});

test("children endpoint supports offset pagination and returns the next cursor", async () => {
  const rows = Array.from({ length: 33 }, (_, i) => ({ id: "site-" + i, label: "Site " + i, node_type: "WEBSITE", has_children: 1 }));
  const db = mockDb(rows);
  const response = await worker.fetch(new Request("https://infomesh.test/api/children?parent_id=technology&limit=32&offset=64"), { DB: db });
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.offset, 64);
  assert.equal(body.children.length, 32);
  assert.equal(body.has_more, true);
  assert.equal(body.next_offset, 96);
  assert.deepEqual(db.calls[1].params, ["technology", 33, 64]);
  assert.ok(db.calls[1].sql.includes("LIMIT ? OFFSET ?"));
});
