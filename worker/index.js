const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const MAX_LIMIT = 100;
const USER_AGENT = "INFOMESHBot/0.1 (+https://popcornparty.github.io/infomesh/; public-indexing; contact via project repository)";
let commonCrawlEndpointCache = "";
let commonCrawlEndpointFetchedAt = 0;
function json(data, status = 200) { return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS }); }
function clampInt(value, fallback, max = MAX_LIMIT) { const n = Number.parseInt(value, 10); return Number.isFinite(n) && n > 0 ? Math.min(n, max) : fallback; }
function cleanText(value, max = 300) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
function slug(value) { return cleanText(value,100).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,72) || "unknown"; }
function stableId(prefix, value) {
  let a=0x811c9dc5,b=0x9e3779b9;
  for(let i=0;i<value.length;i++){const c=value.charCodeAt(i);a=Math.imul(a^c,0x01000193);b=Math.imul(b^c,0x85ebca6b);}
  return prefix+"-"+(a>>>0).toString(36)+(b>>>0).toString(36);
}
function safePublicUrl(raw) {
  try {
    const u=new URL(raw);
    if(u.protocol!=="https:"||u.username||u.password||u.port&&u.port!=="443")return null;
    const h=u.hostname.toLowerCase();
    if(h==="localhost"||h.endsWith(".localhost")||h.endsWith(".local")||/^\d{1,3}(\.\d{1,3}){3}$/.test(h)||h.includes(":"))return null;
    if(!h.includes("."))return null;
    u.hash="";
    return u;
  } catch { return null; }
}
function classifyWebsite(url,title="",description="") {
  const host=url.hostname.toLowerCase(),text=(host+" "+title+" "+description).toLowerCase();
  const families=[
    ["Technology & Computing","Developer platforms",/developer|programming|software|cloud|hosting|code|computer|technology|artificial intelligence|\bai\b|machine learning/],
    ["Science & Nature","Space & astronomy",/space|astronomy|nasa|planet|satellite|rocket/],
    ["Science & Nature","Research & science",/science|research|physics|biology|chemistry|laboratory|scientific/],
    ["Education & Learning","Courses & learning",/education|learning|course|school|university|college|teaching|student/],
    ["Reference & Knowledge","Reference libraries",/encyclopedia|dictionary|wiki|reference|archive|library|knowledge/],
    ["News & Media","International news",/news|journalism|newspaper|press|media|broadcast|reporting/],
    ["Business & Economy","Finance & markets",/finance|bank|econom|market|investment|business|trade|statistics/],
    ["Government & Society","Public institutions",/government|public service|parliament|council|society|policy/],
    ["Health & Medicine","Medical knowledge",/health|medical|medicine|hospital|clinic|patient|wellbeing/],
    ["Geography & Environment","Climate & conservation",/environment|climate|nature|conservation|wildlife|geography|weather/],
    ["History & Culture","Museums & heritage",/history|museum|heritage|culture|archive|art history/],
    ["Arts & Entertainment","Film & creative arts",/\bfilm\b|\bmovie\b|television|\bmusic\b|\bart\b|creative|entertainment/],
    ["Gaming","Game platforms",/gaming|video game|game platform|minecraft|roblox|steam/],
    ["Sport & Recreation","Sport organisations",/sport|football|rugby|olympic|fitness|recreation/],
    ["Food & Agriculture","Food & farming knowledge",/food|agriculture|farming|farm|cooking|recipe/],
    ["Law & Rights","Legal reference",/law|legal|rights|court|legislation|justice/],
    ["Travel & Transport","Travel information",/travel|transport|rail|airline|tourism|hotel/],
    ["Communication & Communities","Social platforms",/social|community|forum|chat|communication|network/]
  ];
  const match=families.find(([, ,pattern])=>pattern.test(text));
  if(match)return {category:match[0],subcategory:match[1],confidence:0.78,method:"metadata-rules"};
  const words=(cleanText(title+" "+description+" "+host,500).toLowerCase().match(/[a-z][a-z0-9-]{2,}/g)||[])
    .filter(w=>!new Set(["www","https","http","com","org","net","the","and","for","with","from","about","official","home","site","online","welcome"]).has(w));
  const topic=(words.slice(0,2).map(w=>w[0].toUpperCase()+w.slice(1)).join(" ")||host.split(".")[0]);
  return {category:"Emerging Knowledge",subcategory:topic+" resources",confidence:0.34,method:"automatic-new-topic"};
}
function cors(request, response) {
  const origin=request.headers.get("Origin"),headers=new Headers(response.headers);
  headers.set("access-control-allow-methods","GET, POST, OPTIONS");
  headers.set("access-control-allow-headers","content-type, authorization");
  headers.set("vary","Origin");
  if(origin&&/^https:\/\/(?:popcornparty\.github\.io|[a-z0-9.-]+\.workers\.dev)$/.test(origin))headers.set("access-control-allow-origin",origin);
  return new Response(response.body,{status:response.status,headers});
}
async function readLimited(response,maxBytes) {
  if(!response.body)return "";
  const reader=response.body.getReader(),chunks=[];let total=0;
  while(true){
    const {done,value}=await reader.read();if(done)break;
    total+=value.byteLength;
    if(total>maxBytes){await reader.cancel();throw new Error("response_too_large");}
    chunks.push(value);
  }
  const joined=new Uint8Array(total);let offset=0;
  for(const chunk of chunks){joined.set(chunk,offset);offset+=chunk.byteLength;}
  return new TextDecoder().decode(joined);
}
async function fetchText(url,maxBytes,types) {
  const response=await fetch(url,{redirect:"follow",headers:{"user-agent":USER_AGENT,"accept":types||"text/plain,application/xml,text/xml,text/html;q=0.9"},signal:AbortSignal.timeout(6000)});
  if(!response.ok)return {ok:false,status:response.status,text:"",type:response.headers.get("content-type")||""};
  const type=response.headers.get("content-type")||"";
  if(types&&types==="text/html"&&!type.toLowerCase().includes("text/html"))return {ok:false,status:415,text:"",type};
  if(response.headers.get("content-length")&&Number(response.headers.get("content-length"))>maxBytes)return {ok:false,status:413,text:"",type};
  return {ok:true,status:response.status,text:await readLimited(response,maxBytes),type};
}
function parseRobots(text) {
  const groups=[];let group=null;const sitemaps=[];
  for(const raw of text.split(/\r?\n/)){
    const line=raw.split("#")[0].trim();if(!line)continue;
    const colon=line.indexOf(":");if(colon<0)continue;
    const key=line.slice(0,colon).trim().toLowerCase(),value=line.slice(colon+1).trim();
    if(key==="user-agent"){
      if(!group||group.rules.length){group={agents:[],rules:[]};groups.push(group);}
      group.agents.push(value.toLowerCase());
    }else if((key==="allow"||key==="disallow")&&group&&value){group.rules.push({allow:key==="allow",path:value});}
    else if(key==="sitemap"&&value)sitemaps.push(value);
  }
  const selected=groups.filter(g=>g.agents.some(a=>a==="*"||"infomeshbot".includes(a)));
  return {rules:selected.flatMap(g=>g.rules),sitemaps};
}
function robotsAllows(path,rules) {
  let best=null;
  for(const rule of rules){if(path.startsWith(rule.path)&&(!best||rule.path.length>best.path.length||(rule.path.length===best.path.length&&rule.allow)))best=rule;}
  return !best||best.allow;
}
function textFromHtml(html) {
  return html.replace(/<!--[\s\S]*?-->/g," ").replace(/<(script|style|noscript|svg|nav|footer|header|aside)[^>]*>[\s\S]*?<\/\1>/gi," ")
    .replace(/<br\s*\/?>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&")
    .replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'")
    .replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Math.min(0x10ffff,Number(n))))
    .replace(/\s+/g," ").trim();
}
function labelFromUrl(raw) {
  try{const u=new URL(raw),part=u.pathname.split("/").filter(Boolean).pop()||u.hostname;return decodeURIComponent(part).replace(/[-_]+/g," ").replace(/\.[a-z0-9]{1,6}$/i,"").replace(/\b\w/g,c=>c.toUpperCase()).slice(0,100)||u.hostname;}
  catch{return "Website page";}
}
async function loadRobots(origin) {
  try{
    const r=await fetchText(origin+"/robots.txt",32768);
    if(!r.ok&&r.status!==404)return {rules:[{allow:false,path:"/"}],sitemaps:[]};
    return r.ok?parseRobots(r.text):{rules:[],sitemaps:[]};
  }catch{return {rules:[{allow:false,path:"/"}],sitemaps:[]};}
}
async function sitemapUrls(origin,robots) {
  const seeds=[...robots.sitemaps,origin+"/sitemap.xml"].filter((v,i,a)=>a.indexOf(v)===i);
  const pages=[],seenMaps=new Set();
  for(const seed of seeds.slice(0,4)){
    let u;try{u=new URL(seed)}catch{continue}
    if(u.origin!==origin||seenMaps.has(u.href))continue;
    seenMaps.add(u.href);
    let result;try{result=await fetchText(u.href,524288)}catch{continue}
    if(!result.ok)continue;
    let locations=[...result.text.matchAll(/<loc[^>]*>\s*([\s\S]*?)\s*<\/loc>/gi)].map(m=>m[1].replace(/&amp;/g,"&").trim()).filter(Boolean);
    if(/<sitemapindex\b/i.test(result.text)){
      for(const child of locations.slice(0,3)){
        try{const cu=new URL(child);if(cu.origin!==origin||seenMaps.has(cu.href))continue;seenMaps.add(cu.href);
          const nested=await fetchText(cu.href,524288);if(nested.ok)pages.push(...[...nested.text.matchAll(/<loc[^>]*>\s*([\s\S]*?)\s*<\/loc>/gi)].map(m=>m[1].replace(/&amp;/g,"&").trim()));
        }catch{}
        if(pages.length>=24)break;
      }
    }else pages.push(...locations);
    if(pages.length>=24)break;
  }
  return [...new Set(pages)].filter(raw=>{try{const u=new URL(raw);return u.origin===origin&&robotsAllows(u.pathname,robots.rules)}catch{return false}}).slice(0,24);
}
function extractPageLinks(html,baseUrl,robotsRules=[],limit=24) {
  const base=new URL(baseUrl),out=[],seen=new Set();
  for(const match of html.matchAll(/<a\b[^>]*?href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)){
    const raw=(match[1]||match[2]||match[3]||"").replace(/&amp;/g,"&").trim();
    if(!raw||/^(?:#|mailto:|tel:|javascript:|data:)/i.test(raw))continue;
    try{
      const u=safePublicUrl(new URL(raw,base).href);
      if(!u||u.origin!==base.origin||u.pathname===base.pathname||!robotsAllows(u.pathname,robotsRules))continue;
      if(/\.(?:css|js|mjs|json|xml|txt|pdf|zip|gz|png|jpe?g|gif|webp|svg|ico|mp[34]|webm|woff2?|ttf|eot)$/i.test(u.pathname))continue;
      if(seen.has(u.href))continue;
      seen.add(u.href);out.push(u.href);if(out.length>=limit)break;
    }catch{}
  }
  return out;
}
function parseCommonCrawlRows(text,origin,robotsRules=[],limit=24) {
  const out=[],seen=new Set();
  for(const line of text.split(/\r?\n/)){
    if(!line.trim())continue;
    try{
      const row=JSON.parse(line),u=safePublicUrl(row.url||"");
      if(!u||u.origin!==origin||!robotsAllows(u.pathname,robotsRules)||seen.has(u.href))continue;
      if(row.status&&String(row.status)!=="200")continue;
      if(row["mime-detected"]&&!String(row["mime-detected"]).includes("html"))continue;
      seen.add(u.href);out.push(u.href);if(out.length>=limit)break;
    }catch{}
  }
  return out;
}
async function homepageUrls(origin,robots) {
  try{
    const page=await fetchText(origin+"/",262144,"text/html");
    return page.ok?extractPageLinks(page.text,origin+"/",robots.rules,24):[];
  }catch{return [];}
}
async function commonCrawlUrls(origin,robots) {
  try{
    if(!commonCrawlEndpointCache||Date.now()-commonCrawlEndpointFetchedAt>3600000){
      const catalog=await fetchText("https://index.commoncrawl.org/collinfo.json",262144,"application/json");
      if(!catalog.ok)return [];
      const collections=JSON.parse(catalog.text);
      commonCrawlEndpointCache=collections.find(x=>typeof x["cdx-api"]==="string")?.["cdx-api"]||"";
      commonCrawlEndpointFetchedAt=Date.now();
    }
    const endpoint=commonCrawlEndpointCache;
    if(!endpoint)return [];
    const query=new URL(endpoint);
    query.searchParams.set("url",new URL(origin).hostname+"/*");
    query.searchParams.set("output","json");
    query.searchParams.set("filter","status:200");
    query.searchParams.append("filter","mime-detected:text/html");
    query.searchParams.set("fl","url,status,mime-detected");
    query.searchParams.set("collapse","urlkey");
    query.searchParams.set("limit","24");
    const response=await fetchText(query.href,262144);
    return response.ok?parseCommonCrawlRows(response.text,origin,robots.rules,24):[];
  }catch{return [];}
}
async function discoverWebsiteUrls(origin,robots) {
  const [sitemap,homepage]=await Promise.all([sitemapUrls(origin,robots),homepageUrls(origin,robots)]);
  if(sitemap.length>=24)return sitemap.slice(0,24);
  const merged=[...new Set([...sitemap,...homepage])].slice(0,24);
  if(merged.length>=24)return merged;
  const archive=await commonCrawlUrls(origin,robots);
  return [...new Set([...merged,...archive])].slice(0,24);
}
async function markDiscovery(env,canonicalUrl,status,error="") {
  await env.DB.prepare("UPDATE discovery_queue SET status=?,last_error=?,updated_at=CURRENT_TIMESTAMP WHERE canonical_url=?").bind(status,cleanText(error,300),canonicalUrl).run();
}
async function ensureWebsitePages(env,website) {
  const state=await env.DB.prepare("SELECT status FROM website_index_state WHERE website_node_id=?").bind(website.id).first();
  if(state&&["indexed","blocked","empty"].includes(state.status)){await markDiscovery(env,website.canonical_url,"complete");return;}
  await markDiscovery(env,website.canonical_url,"processing");
  let origin;
  try{origin=new URL(website.canonical_url).origin}catch{return}
  const robots=await loadRobots(origin);
  if(!robotsAllows(new URL(website.canonical_url).pathname,robots.rules)){
    await env.DB.prepare("INSERT OR REPLACE INTO website_index_state(website_node_id,status,last_checked_at,page_count,last_error) VALUES(?,'blocked',CURRENT_TIMESTAMP,0,'Robots policy disallows the website root')").bind(website.id).run();await markDiscovery(env,website.canonical_url,"blocked","Robots policy disallows the website root");return;
  }
  const urls=await discoverWebsiteUrls(origin,robots);
  if(!urls.length){
    await env.DB.prepare("INSERT OR REPLACE INTO website_index_state(website_node_id,status,last_checked_at,page_count,last_error) VALUES(?,'empty',CURRENT_TIMESTAMP,0,'No accessible same-site sitemap entries found')").bind(website.id).run();await markDiscovery(env,website.canonical_url,"complete","No accessible sitemap entries found");return;
  }
  const statements=[];
  for(const raw of urls){
    const u=safePublicUrl(raw);if(!u||u.origin!==origin)continue;
    const pageId=stableId("page",u.href);
    statements.push(env.DB.prepare("INSERT OR IGNORE INTO nodes(id,label,node_type,description,canonical_url,source_id) VALUES(?,?,'PAGE','Discovered from public site links, sitemap or the Common Crawl URL index. Open the source page for its full content.',?,?)").bind(pageId,labelFromUrl(u.href),u.href,website.source_id||null));
    statements.push(env.DB.prepare("INSERT OR IGNORE INTO relationships(id,from_node,to_node,relationship_type,confidence,source_id) VALUES(?,?,?,'contains',1.0,?)").bind(stableId("edge",website.id+">"+pageId),website.id,pageId,website.source_id||null));
  }
  if(statements.length)await env.DB.batch(statements);
  await env.DB.prepare("INSERT OR REPLACE INTO website_index_state(website_node_id,status,last_checked_at,page_count,last_error) VALUES(?,'indexed',CURRENT_TIMESTAMP,?,'')").bind(website.id,statements.length/2).run();await markDiscovery(env,website.canonical_url,"complete");
}
async function ensurePageBreakdown(env,page) {
  const existing=await env.DB.prepare("SELECT COUNT(*) AS n FROM relationships WHERE from_node=? AND relationship_type='contains'").bind(page.id).first();
  if((existing?.n||0)>0)return;
  let u=safePublicUrl(page.canonical_url);if(!u)return;
  const robots=await loadRobots(u.origin);
  if(!robotsAllows(u.pathname,robots.rules))return;
  let response;try{response=await fetchText(u.href,262144,"text/html")}catch{return}
  if(!response.ok)return;
  const html=response.text;
  const titleMatch=html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title=titleMatch?textFromHtml(titleMatch[1]).slice(0,100):page.label;
  const headings=[...html.matchAll(/<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/gi)].map(m=>textFromHtml(m[2])).filter(t=>t.length>1).slice(0,8);
  const paragraphs=[...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m=>textFromHtml(m[1])).filter(t=>t.length>45).slice(0,8);
  if(!headings.length&&!paragraphs.length)return;
  const pageId=page.id,sourceId=page.source_id||null,statements=[];
  const sectionNames=headings.length?headings:["Page overview"];
  sectionNames.forEach((heading,i)=>{
    const sectionId=stableId("section",pageId+"|"+i+"|"+heading);
    statements.push(env.DB.prepare("INSERT OR IGNORE INTO nodes(id,label,node_type,description,canonical_url,source_id) VALUES(?,?,'SECTION','Extracted heading from the public page.',?,?)").bind(sectionId,heading,page.canonical_url,sourceId));
    statements.push(env.DB.prepare("INSERT OR IGNORE INTO relationships(id,from_node,to_node,relationship_type,confidence,source_id) VALUES(?,?,?,'contains',1.0,?)").bind(stableId("edge",pageId+">"+sectionId),pageId,sectionId,sourceId));
    const excerpt=paragraphs[i]||paragraphs[0]||"";
    if(excerpt){
      const words=excerpt.split(/\s+/).slice(0,18).join(" ");
      const paragraphId=stableId("passage",pageId+"|"+i+"|"+words);
      statements.push(env.DB.prepare("INSERT OR IGNORE INTO nodes(id,label,node_type,description,canonical_url,source_id) VALUES(?,?,'PARAGRAPH',?,?,?)").bind(paragraphId,"Passage "+(i+1),words,page.canonical_url,sourceId));
      statements.push(env.DB.prepare("INSERT OR IGNORE INTO relationships(id,from_node,to_node,relationship_type,confidence,source_id) VALUES(?,?,?,'contains',1.0,?)").bind(stableId("edge",sectionId+">"+paragraphId),sectionId,paragraphId,sourceId));
    }
  });
  if(statements.length)await env.DB.batch(statements);
  if(title&&title!==page.label)await env.DB.prepare("UPDATE nodes SET description=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind("Page title: "+title,pageId).run();
}
async function addDiscoveredWebsite(env,payload) {
  const url=safePublicUrl(payload.url||payload.website_url||"");
  if(!url)return {error:"invalid_public_https_url"};
  const title=cleanText(payload.title||url.hostname,160),description=cleanText(payload.description,500);
  const classification=classifyWebsite(url,title,description);
  const categoryId="category-"+slug(classification.category);
  const subcategoryId="subcategory-"+slug(classification.category)+"-"+slug(classification.subcategory);
  const websiteId=stableId("website",url.hostname.toLowerCase());
  const sourceId=stableId("source",url.hostname.toLowerCase());
  const statements=[
    env.DB.prepare("INSERT OR IGNORE INTO sources(id,canonical_url,domain,source_type) VALUES(?,?,?,'web')").bind(sourceId,url.origin,url.hostname.toLowerCase()),
    env.DB.prepare("INSERT OR IGNORE INTO nodes(id,label,node_type,description) VALUES(?,?,'CATEGORY','Automatically maintained topic family.')").bind(categoryId,classification.category),
    env.DB.prepare("INSERT OR IGNORE INTO nodes(id,label,node_type,description) VALUES(?,?,'SUBCATEGORY',?)").bind(subcategoryId,classification.subcategory,"Automatically classified topic · "+classification.method),
    env.DB.prepare("INSERT OR IGNORE INTO relationships(id,from_node,to_node,relationship_type,confidence) VALUES(?,?,?,'contains',?)").bind(stableId("edge",categoryId+">"+subcategoryId),categoryId,subcategoryId,classification.confidence),
    env.DB.prepare("INSERT OR IGNORE INTO nodes(id,label,node_type,description,canonical_url,source_id) VALUES(?,?,'WEBSITE',?,?,?)").bind(websiteId,title,description,url.href,sourceId),
    env.DB.prepare("INSERT OR IGNORE INTO relationships(id,from_node,to_node,relationship_type,confidence,source_id) VALUES(?,?,?,'contains',?,?)").bind(stableId("edge",subcategoryId+">"+websiteId),subcategoryId,websiteId,classification.confidence,sourceId),
    env.DB.prepare("INSERT OR IGNORE INTO discovery_queue(id,canonical_url,job_type,status,priority) VALUES(?,?,'sitemap','queued',10)").bind(stableId("job",url.origin),url.href)
  ];
  await env.DB.batch(statements);
  return {category:classification.category,subcategory:classification.subcategory,website:title,url:url.href,confidence:classification.confidence,classification:classification.method};
}
async function route(request,env) {
  if(request.method==="OPTIONS")return new Response(null,{status:204});
  if(!env.DB)return json({error:"database_not_configured"},503);
  const url=new URL(request.url);
  if(request.method==="POST"&&(url.pathname==="/api/discover"||url.pathname==="/api/discover/batch")){
    if(!env.INGEST_TOKEN)return json({error:"ingestion_not_configured"},503);
    if(request.headers.get("authorization")!=="Bearer "+env.INGEST_TOKEN)return json({error:"unauthorized"},401);
    const length=Number(request.headers.get("content-length")||0);if(length>48000)return json({error:"payload_too_large"},413);
    let payload;try{payload=await request.json()}catch{return json({error:"invalid_json"},400)}
    if(url.pathname==="/api/discover/batch"){
      if(!Array.isArray(payload.websites)||payload.websites.length<1||payload.websites.length>25)return json({error:"batch_must_contain_1_to_25_websites"},400);
      const results=[];
      for(const item of payload.websites)results.push(await addDiscoveredWebsite(env,item||{}));
      return json({ok:true,received:results.length,accepted:results.filter(x=>!x.error).length,rejected:results.filter(x=>x.error).length,results},202);
    }
    const result=await addDiscoveredWebsite(env,payload);
    return result.error?json(result,400):json({ok:true,...result},201);
  }
  if(request.method!=="GET")return json({error:"method_not_allowed"},405);
  if(url.pathname==="/api/health"){
    const result=await env.DB.prepare("SELECT COUNT(*) AS nodes FROM nodes").first();
    return json({ok:true,service:"infomesh-api",database:"connected",nodes:result?.nodes??0,mode:"lazy-public-index"});
  }
  if(url.pathname==="/api/roots"){
    const limit=clampInt(url.searchParams.get("limit"),32,100);
    const offset=Math.max(0,Math.min(100000,Number.parseInt(url.searchParams.get("offset")||"0",10)||0));
    const rows=await env.DB.prepare("SELECT n.id,n.label,n.node_type,n.description,n.canonical_url,EXISTS(SELECT 1 FROM relationships child WHERE child.from_node=n.id AND child.relationship_type='contains') AS has_children FROM nodes n WHERE n.node_type='CATEGORY' AND NOT EXISTS(SELECT 1 FROM relationships parent WHERE parent.to_node=n.id AND parent.relationship_type='contains') ORDER BY n.label COLLATE NOCASE LIMIT ? OFFSET ?").bind(limit+1,offset).all();
    const all=rows.results??[],children=all.slice(0,limit),hasMore=all.length>limit;
    return json({children,count:children.length,limit,offset,next_offset:hasMore?offset+children.length:null,has_more:hasMore});
  }
  if(url.pathname==="/api/children"){
    const parentId=cleanText(url.searchParams.get("parent_id"),200);
    if(!parentId)return json({error:"parent_id_required"},400);
    const parent=await env.DB.prepare("SELECT id,node_type,label,canonical_url,source_id FROM nodes WHERE id=?").bind(parentId).first();
    if(!parent)return json({error:"parent_not_found"},404);
    if(parent.node_type==="WEBSITE")await ensureWebsitePages(env,parent);
    if(parent.node_type==="PAGE")await ensurePageBreakdown(env,parent);
    const limit=clampInt(url.searchParams.get("limit"),32,100);
    const offset=Math.max(0,Math.min(100000,Number.parseInt(url.searchParams.get("offset")||"0",10)||0));
    const rows=await env.DB.prepare("SELECT n.id,n.label,n.node_type,n.description,n.canonical_url,EXISTS(SELECT 1 FROM relationships child WHERE child.from_node=n.id AND child.relationship_type='contains') AS has_children FROM relationships r JOIN nodes n ON n.id=r.to_node WHERE r.from_node=? AND r.relationship_type='contains' ORDER BY n.label COLLATE NOCASE LIMIT ? OFFSET ?").bind(parentId,limit+1,offset).all();
    const all=rows.results??[],children=all.slice(0,limit),hasMore=all.length>limit;
    return json({parent_id:parentId,children,count:children.length,limit,offset,next_offset:hasMore?offset+children.length:null,has_more:hasMore});
  }
  if(url.pathname==="/api/graph"){
    const limit=clampInt(url.searchParams.get("limit"),150);
    const rows=await env.DB.prepare("SELECT id,label,node_type,description,canonical_url,updated_at FROM nodes ORDER BY label COLLATE NOCASE LIMIT ?").bind(limit).all();
    const edges=await env.DB.prepare("SELECT id,from_node,to_node,relationship_type,confidence,source_id FROM relationships ORDER BY id LIMIT ?").bind(limit*4).all();
    return json({nodes:rows.results??[],edges:edges.results??[],count:rows.results?.length??0,limit,generated_at:new Date().toISOString()});
  }
  if(url.pathname==="/api/search"){
    const q=cleanText(url.searchParams.get("q"),120);
    if(q.length<2)return json({error:"query_too_short",message:"Enter at least two characters."},400);
    const limit=clampInt(url.searchParams.get("limit"),30,100);
    const term="%"+q.replace(/[\\%_]/g,"\\$&")+"%";
    const rows=await env.DB.prepare("SELECT id,label,node_type,description,canonical_url FROM nodes WHERE label LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\' ORDER BY CASE WHEN label LIKE ? ESCAPE '\\' THEN 0 ELSE 1 END,label COLLATE NOCASE LIMIT ?").bind(term,term,q+"%",limit).all();
    return json({query:q,results:rows.results??[],count:rows.results?.length??0});
  }
  return json({error:"not_found"},404);
}
export { classifyWebsite, parseRobots, robotsAllows, safePublicUrl, extractPageLinks, parseCommonCrawlRows };
export default {
  async fetch(request,env) {
    try{return cors(request,await route(request,env));}
    catch(error){console.error("INFOMESH API error",error);return json({error:"internal_error",message:cleanText(error?.message,180)},500);}
  }
};
