import test from "node:test";
import assert from "node:assert/strict";
import worker, { classifyWebsite, parseRobots, robotsAllows, safePublicUrl, extractPageLinks, parseCommonCrawlRows } from "../worker/index.js";

function mockDb() {
  const batches=[];
  return {
    batches,
    prepare(sql) {
      return { bind(...params) { return { sql, params }; } };
    },
    async batch(statements) { batches.push(statements); return statements.map(()=>({success:true})); }
  };
}

test("known website metadata is classified into an existing topic family", () => {
  const result=classifyWebsite(new URL("https://www.nasa.gov/"),"NASA space science missions","");
  assert.equal(result.category,"Science & Nature");
  assert.equal(result.subcategory,"Space & astronomy");
  assert.equal(result.method,"metadata-rules");
});

test("unknown website metadata creates a deterministic emerging topic", () => {
  const result=classifyWebsite(new URL("https://example.org/"),"Quartz origami","Folding techniques and paper geometry");
  assert.equal(result.category,"Emerging Knowledge");
  assert.match(result.subcategory,/Quartz|Origami/i);
  assert.equal(result.method,"automatic-new-topic");
});

test("robots rules respect the longest matching allow or disallow path", () => {
  const rules=parseRobots("User-agent: *\nDisallow: /private\nAllow: /private/public\nSitemap: https://example.org/sitemap.xml");
  assert.equal(robotsAllows("/private/page",rules.rules),false);
  assert.equal(robotsAllows("/private/public/page",rules.rules),true);
  assert.deepEqual(rules.sitemaps,["https://example.org/sitemap.xml"]);
});

test("public URL validation rejects insecure and local destinations", () => {
  assert.equal(safePublicUrl("http://example.org/"),null);
  assert.equal(safePublicUrl("https://localhost/"),null);
  assert.equal(safePublicUrl("https://127.0.0.1/"),null);
  assert.equal(safePublicUrl("https://example.org/")?.hostname,"example.org");
});

test("discovery endpoint protects writes and automatically creates graph taxonomy", async () => {
  const DB=mockDb();
  const denied=await worker.fetch(new Request("https://infomesh.test/api/discover",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({url:"https://example.org/"})}),{DB,INGEST_TOKEN:"secret"});
  assert.equal(denied.status,401);
  const accepted=await worker.fetch(new Request("https://infomesh.test/api/discover",{method:"POST",headers:{"content-type":"application/json","authorization":"Bearer secret"},body:JSON.stringify({url:"https://example.org/",title:"Quartz origami",description:"Folding techniques and paper geometry"})}),{DB,INGEST_TOKEN:"secret"});
  const body=await accepted.json();
  assert.equal(accepted.status,201);
  assert.equal(body.ok,true);
  assert.equal(body.category,"Emerging Knowledge");
  assert.ok(DB.batches[0].length>=7);
});


test("homepage link discovery keeps only allowed same-site HTML routes", () => {
  const html = '<a href="/about">About</a><a href="https://example.org/contact">Contact</a><a href="https://other.example/page">External</a><a href="/private">Private</a><a href="/logo.png">Image</a><a href="mailto:hello@example.org">Email</a>';
  const urls = extractPageLinks(html, "https://example.org/", [{allow:false,path:"/private"}], 24);
  assert.deepEqual(urls, ["https://example.org/about", "https://example.org/contact"]);
});

test("Common Crawl results are filtered to unique public HTML pages on the same site", () => {
  const rows = [
    {url:"https://example.org/about",status:"200","mime-detected":"text/html"},
    {url:"https://example.org/about",status:"200","mime-detected":"text/html"},
    {url:"https://example.org/file.pdf",status:"200","mime-detected":"application/pdf"},
    {url:"https://other.example/page",status:"200","mime-detected":"text/html"},
    {url:"http://example.org/insecure",status:"200","mime-detected":"text/html"}
  ].map(x=>JSON.stringify(x)).join("\\n");
  assert.deepEqual(parseCommonCrawlRows(rows,"https://example.org"),["https://example.org/about"]);
});
