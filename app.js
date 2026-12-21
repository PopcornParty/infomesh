import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js";

// INFOMESH's first hierarchical exploration dataset is illustrative, not crawled.
const tree = {
 id:"internet", name:"The Internet", kind:"ROOT", desc:"A navigable map of public knowledge. Choose a major region, then keep opening layers to reach sites, pages, sections and individual text passages.", children:[
  {id:"science",name:"Science & Nature",kind:"CATEGORY",children:[
   {id:"physics",name:"Physics",kind:"SUBCATEGORY",children:[
    {id:"nasa",name:"NASA",kind:"WEBSITE",url:"https://www.nasa.gov/",children:[
     {id:"nasa-home",name:"NASA — Home",kind:"PAGE",url:"https://www.nasa.gov/",children:[
      {id:"nasa-home-news",name:"Latest news",kind:"SECTION",children:[{id:"nasa-p1",name:"News and discoveries",kind:"PARAGRAPH",desc:"A sample text node representing a paragraph captured from a public page. Real text and source evidence will appear after indexing."}]},
      {id:"nasa-home-missions",name:"Missions",kind:"SECTION",children:[{id:"nasa-p2",name:"Mission overview",kind:"PARAGRAPH",desc:"A sample paragraph-level node. It is a structural demonstration, not a quotation from NASA."}]}
     ]},
     {id:"nasa-earth",name:"Earth",kind:"PAGE",url:"https://science.nasa.gov/earth/",children:[{id:"nasa-earth-climate",name:"Earth science",kind:"SECTION",children:[{id:"nasa-earth-p",name:"Earth systems",kind:"PARAGRAPH",desc:"Sample paragraph node showing how a page can split into smaller evidence-backed pieces."}]}]}
    ]},
    {id:"britannica-physics",name:"Encyclopaedia Britannica",kind:"WEBSITE",url:"https://www.britannica.com/",children:[{id:"britannica-physics-page",name:"Physics",kind:"PAGE",url:"https://www.britannica.com/science/physics-science",children:[{id:"britannica-physics-intro",name:"Introduction",kind:"SECTION",children:[{id:"britannica-physics-p",name:"What physics studies",kind:"PARAGRAPH",desc:"Sample paragraph node. INFOMESH will store source URL, capture time and evidence for real extracted text."}]}]}]}
   ]},
   {id:"biology",name:"Biology",kind:"SUBCATEGORY",children:[
    {id:"khan",name:"Khan Academy",kind:"WEBSITE",url:"https://www.khanacademy.org/science/biology",children:[{id:"khan-bio",name:"Biology",kind:"PAGE",url:"https://www.khanacademy.org/science/biology",children:[{id:"khan-bio-cell",name:"Cells",kind:"SECTION",children:[{id:"khan-bio-p",name:"Cell structure",kind:"PARAGRAPH",desc:"Illustrative paragraph node, awaiting compliant page capture."}]}]}]},
    {id:"wikipedia-bio",name:"Wikipedia",kind:"WEBSITE",url:"https://en.wikipedia.org/wiki/Biology",children:[{id:"wiki-bio-page",name:"Biology",kind:"PAGE",url:"https://en.wikipedia.org/wiki/Biology",children:[{id:"wiki-bio-intro",name:"Overview",kind:"SECTION",children:[{id:"wiki-bio-p",name:"Living organisms",kind:"PARAGRAPH",desc:"Illustrative paragraph node, not copied page text."}]}]}]}
   ]}
  ]},
  {id:"technology",name:"Technology & Computing",kind:"CATEGORY",children:[
   {id:"webdev",name:"Web development",kind:"SUBCATEGORY",children:[
    {id:"mdn",name:"MDN Web Docs",kind:"WEBSITE",url:"https://developer.mozilla.org/",children:[
     {id:"mdn-html",name:"HTML",kind:"PAGE",url:"https://developer.mozilla.org/en-US/docs/Web/HTML",children:[{id:"mdn-html-intro",name:"Introduction to HTML",kind:"SECTION",children:[{id:"mdn-html-p",name:"What HTML does",kind:"PARAGRAPH",desc:"Illustrative paragraph node showing the final level of the map."}]},{id:"mdn-html-elements",name:"HTML elements",kind:"SECTION",children:[{id:"mdn-html-a",name:"Links and anchors",kind:"PARAGRAPH",desc:"An example text fragment node. Real passages will carry exact evidence and provenance."}]}]},
     {id:"mdn-css",name:"CSS",kind:"PAGE",url:"https://developer.mozilla.org/en-US/docs/Web/CSS",children:[{id:"mdn-css-intro",name:"CSS basics",kind:"SECTION",children:[{id:"mdn-css-p",name:"Styling web documents",kind:"PARAGRAPH",desc:"Illustrative paragraph node."}]}]},
     {id:"mdn-js",name:"JavaScript",kind:"PAGE",url:"https://developer.mozilla.org/en-US/docs/Web/JavaScript",children:[{id:"mdn-js-intro",name:"JavaScript guide",kind:"SECTION",children:[{id:"mdn-js-p",name:"Programming for the web",kind:"PARAGRAPH",desc:"Illustrative paragraph node."}]}]}
    ]},
    {id:"w3c",name:"W3C",kind:"WEBSITE",url:"https://www.w3.org/",children:[{id:"w3c-standards",name:"Web standards",kind:"PAGE",url:"https://www.w3.org/standards/",children:[{id:"w3c-standards-sec",name:"Standards",kind:"SECTION",children:[{id:"w3c-standards-p",name:"Open web standards",kind:"PARAGRAPH",desc:"Illustrative paragraph node."}]}]}]}
   ]},
   {id:"ai",name:"Artificial intelligence",kind:"SUBCATEGORY",children:[
    {id:"ibm",name:"IBM",kind:"WEBSITE",url:"https://www.ibm.com/topics/artificial-intelligence",children:[{id:"ibm-ai",name:"What is AI?",kind:"PAGE",url:"https://www.ibm.com/topics/artificial-intelligence",children:[{id:"ibm-ai-sec",name:"AI overview",kind:"SECTION",children:[{id:"ibm-ai-p",name:"AI concepts",kind:"PARAGRAPH",desc:"Illustrative paragraph node."}]}]}]}
   ]}
  ]},
  {id:"history",name:"History & Culture",kind:"CATEGORY",children:[
   {id:"ancient",name:"Ancient history",kind:"SUBCATEGORY",children:[
    {id:"britishmuseum",name:"The British Museum",kind:"WEBSITE",url:"https://www.britishmuseum.org/",children:[{id:"bm-collection",name:"Collection",kind:"PAGE",url:"https://www.britishmuseum.org/collection",children:[{id:"bm-egypt",name:"Ancient Egypt",kind:"SECTION",children:[{id:"bm-egypt-p",name:"Objects and stories",kind:"PARAGRAPH",desc:"Illustrative paragraph node."}]}]}]}
   ]},
   {id:"art",name:"Art",kind:"SUBCATEGORY",children:[
    {id:"tate",name:"Tate",kind:"WEBSITE",url:"https://www.tate.org.uk/",children:[{id:"tate-art",name:"Art and artists",kind:"PAGE",url:"https://www.tate.org.uk/art",children:[{id:"tate-art-sec",name:"Explore art",kind:"SECTION",children:[{id:"tate-art-p",name:"Artists and artworks",kind:"PARAGRAPH",desc:"Illustrative paragraph node."}]}]}]}
   ]}
  ]},
  {id:"education",name:"Education & Learning",kind:"CATEGORY",children:[
   {id:"maths",name:"Mathematics",kind:"SUBCATEGORY",children:[
    {id:"mathworld",name:"Wolfram MathWorld",kind:"WEBSITE",url:"https://mathworld.wolfram.com/",children:[{id:"mathworld-algebra",name:"Algebra",kind:"PAGE",url:"https://mathworld.wolfram.com/Algebra.html",children:[{id:"mathworld-algebra-sec",name:"Algebra overview",kind:"SECTION",children:[{id:"mathworld-algebra-p",name:"Algebra concepts",kind:"PARAGRAPH",desc:"Illustrative paragraph node."}]}]}]}
   ]},
   {id:"openlearning",name:"Open learning",kind:"SUBCATEGORY",children:[
    {id:"openstax",name:"OpenStax",kind:"WEBSITE",url:"https://openstax.org/",children:[{id:"openstax-books",name:"Free textbooks",kind:"PAGE",url:"https://openstax.org/subjects",children:[{id:"openstax-subjects",name:"Subjects",kind:"SECTION",children:[{id:"openstax-p",name:"Learning resources",kind:"PARAGRAPH",desc:"Illustrative paragraph node."}]}]}]}
   ]}
  ]},
  {id:"reference",name:"Reference & Knowledge",kind:"CATEGORY",children:[
   {id:"encyclopedias",name:"Encyclopedias",kind:"SUBCATEGORY",children:[
    {id:"wikipedia",name:"Wikipedia",kind:"WEBSITE",url:"https://www.wikipedia.org/",children:[{id:"wiki-internet",name:"Internet",kind:"PAGE",url:"https://en.wikipedia.org/wiki/Internet",children:[{id:"wiki-internet-history",name:"History",kind:"SECTION",children:[{id:"wiki-internet-p",name:"Origins of the internet",kind:"PARAGRAPH",desc:"Illustrative paragraph node, not an extracted quotation."}]}]}]}
   ]}
  ]}
 ]
};


function makeSite(id,name,url,pages,related=[]){return {id,name,kind:"WEBSITE",url,related,children:pages.map((p,i)=>({id:id+"-page-"+i,name:p[0],kind:"PAGE",url:p[1]||url,children:p.slice(2).map((section,j)=>({id:id+"-page-"+i+"-section-"+j,name:section,kind:"SECTION",children:[{id:id+"-page-"+i+"-text-"+j,name:section+" · text",kind:"PARAGRAPH",desc:"Text-level placeholder. This will become source-linked extracted text after compliant public indexing is connected."}]}))}))};}
function makeBranch(id,name,subs){return {id,name,kind:"CATEGORY",children:subs.map((s,i)=>({id:id+"-"+i,name:s[0],kind:"SUBCATEGORY",children:s.slice(1)}))};}
tree.children.push(
makeBranch("government","Government & Society",[
["Public services",makeSite("govuk","GOV.UK","https://www.gov.uk/",[["Government services","https://www.gov.uk/browse","Browse services"],["Education","https://www.gov.uk/browse/education","Learning and schools"]],["un","ons"])],
["International organisations",makeSite("un","United Nations","https://www.un.org/",[["About the UN","https://www.un.org/en/about-us","Organisation and work"],["Sustainable development","https://sdgs.un.org/","Global goals"]],["govuk","unep"])]
]),
makeBranch("health","Health & Medicine",[
["Public health services",makeSite("nhs","NHS","https://www.nhs.uk/",[["Health A to Z","https://www.nhs.uk/conditions/","Conditions and treatments"],["Live well","https://www.nhs.uk/live-well/","Everyday health"]],["who"])],
["Global health",makeSite("who","World Health Organization","https://www.who.int/",[["Health topics","https://www.who.int/health-topics","Topics and guidance"],["Data and statistics","https://www.who.int/data","Global health data"]],["nhs","un"])]
]),
makeBranch("news","News & Media",[
["Public broadcasting",makeSite("bbc","BBC","https://www.bbc.com/",[["News","https://www.bbc.com/news","World news"],["Science","https://www.bbc.com/news/science_and_environment","Science reporting"]],["reuters"])],
["Global reporting",makeSite("reuters","Reuters","https://www.reuters.com/",[["World news","https://www.reuters.com/world/","International coverage"],["Technology","https://www.reuters.com/technology/","Technology reporting"]],["bbc"])]
]),
makeBranch("economy","Business & Economy",[
["Economic data",makeSite("worldbank","World Bank","https://www.worldbank.org/",[["Data","https://data.worldbank.org/","Economic indicators"],["Topics","https://www.worldbank.org/en/topic","Development topics"]],["ons","un"])],
["National statistics",makeSite("ons","Office for National Statistics","https://www.ons.gov.uk/",[["Economy","https://www.ons.gov.uk/economy","UK economic data"],["Population","https://www.ons.gov.uk/peoplepopulationandcommunity","People and population"]],["worldbank","govuk"])]
]),
makeBranch("environment","Geography & Environment",[
["Weather and climate",makeSite("metoffice","Met Office","https://www.metoffice.gov.uk/",[["Weather","https://www.metoffice.gov.uk/weather","Forecasts"],["Climate","https://www.metoffice.gov.uk/weather/climate","Climate information"]],["nasa","unep"])],
["Nature and conservation",makeSite("unep","UN Environment Programme","https://www.unep.org/",[["Topics","https://www.unep.org/topics","Environment topics"],["Explore","https://www.unep.org/explore-topics","Global environment"]],["nasa","metoffice","un"])]
]),
makeBranch("literature","Literature & Libraries",[
["Books and texts",makeSite("gutenberg","Project Gutenberg","https://www.gutenberg.org/",[["Bookshelves","https://www.gutenberg.org/ebooks/","Public-domain books"],["Search books","https://www.gutenberg.org/","Book catalogue"]],["britishlibrary"])],
["Libraries and collections",makeSite("britishlibrary","The British Library","https://www.bl.uk/",[["Collections","https://www.bl.uk/collection","Library collections"],["Learning","https://www.bl.uk/learning","Learning resources"]],["gutenberg","britishmuseum"])]
]),
makeBranch("sport","Sport & Recreation",[
["International sport",makeSite("olympics","Olympics","https://olympics.com/",[["Sports","https://olympics.com/en/sports","Sports catalogue"],["Olympic Games","https://olympics.com/en/olympic-games","Games history"]],["worldrugby"])],
["Rules and organisations",makeSite("worldrugby","World Rugby","https://www.world.rugby/",[["The game","https://www.world.rugby/the-game","Rugby overview"],["Laws","https://www.world.rugby/the-game/laws","Rules of the game"]],["olympics"])]
]),
makeBranch("food","Food & Agriculture",[
["Food systems",makeSite("fao","Food and Agriculture Organization","https://www.fao.org/",[["Topics","https://www.fao.org/topics/en/","Food and agriculture"],["Statistics","https://www.fao.org/faostat/en/","Agricultural data"]],["unep","worldbank"])],
["Food science",makeSite("openstax-food","OpenStax","https://openstax.org/",[["Biology","https://openstax.org/subjects/science","Life science learning"],["Chemistry","https://openstax.org/subjects/science","Chemistry learning"]],["khan"])]
]),
makeBranch("law","Law & Rights",[
["UK legislation",makeSite("legislation","UK Legislation","https://www.legislation.gov.uk/",[["Acts of Parliament","https://www.legislation.gov.uk/ukpga","UK Acts"],["Statutory instruments","https://www.legislation.gov.uk/uksi","UK regulations"]],["govuk","un"])],
["Human rights",makeSite("amnesty","Amnesty International","https://www.amnesty.org/",[["What we do","https://www.amnesty.org/en/what-we-do/","Human rights work"],["Research","https://www.amnesty.org/en/latest/","Reports and research"]],["un","unep"])]
])
);

const colors={ROOT:0xffffff,CATEGORY:0x5bd8ed,SUBCATEGORY:0x6595ff,WEBSITE:0xa58cff,PAGE:0x6ee7ad,SECTION:0xf3c76a,PARAGRAPH:0xf29b70};
const el=s=>document.querySelector(s);
let scene,camera,renderer,controls,ray,mouse,rootGroup,selected="internet";
const records=new Map(), visible=new Set(), expanded=new Set(["internet"]), objects=new Map(), lines=new Map();
const kindSize={ROOT:.58,CATEGORY:.38,SUBCATEGORY:.27,WEBSITE:.21,PAGE:.16,SECTION:.12,PARAGRAPH:.09};
const crossEdges=new Set();

function indexTree(node,parent=null,depth=0){node.parent=parent;node.depth=depth;records.set(node.id,node);(node.children||[]).forEach(c=>indexTree(c,node,depth+1))}
indexTree(tree);
function makeLabel(text,color){const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");ctx.font="600 30px system-ui";const w=Math.ceil(ctx.measureText(text).width)+30;canvas.width=Math.min(520,w);canvas.height=58;ctx.font="600 30px system-ui";ctx.fillStyle="#"+color.toString(16).padStart(6,"0");ctx.fillText(text,12,39);const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;const mat=new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false});const s=new THREE.Sprite(mat);s.scale.set(Math.min(canvas.width/95,4.8),.48,1);return s}
function positionFor(node){if(!node.parent)return new THREE.Vector3(0,0,0);const siblings=node.parent.children||[],i=siblings.indexOf(node),a=i/Math.max(1,siblings.length)*Math.PI*2+node.depth*.31;const radius=node.kind==="CATEGORY"?15:node.kind==="SUBCATEGORY"?7:node.kind==="WEBSITE"?4.4:node.kind==="PAGE"?2.7:node.kind==="SECTION"?1.65:1.05;const base=positionFor(node.parent);return base.add(new THREE.Vector3(Math.cos(a)*radius,Math.sin(a)*radius,(i%3-1)*.65))}
function addNode(node){if(objects.has(node.id))return;const color=colors[node.kind]||0xffffff,p=positionFor(node),size=kindSize[node.kind]||.12;const mesh=new THREE.Mesh(new THREE.SphereGeometry(size,20,16),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.26,roughness:.35}));mesh.position.copy(p);mesh.userData.nodeId=node.id;rootGroup.add(mesh);const label=makeLabel(node.name,color);label.position.copy(p).add(new THREE.Vector3(0,size+.38,0));rootGroup.add(label);objects.set(node.id,{mesh,label});visible.add(node.id);if(node.parent){const pp=positionFor(node.parent),line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([pp,p]),new THREE.LineBasicMaterial({color:0x315675,transparent:true,opacity:.65}));rootGroup.add(line);lines.set(node.id,line)}}
function reveal(node){if(!node)return;expanded.add(node.id);(node.children||[]).forEach(addNode);drawCrossLinks();renderCategories();updateDetails(node);el("#count").textContent=visible.size+" VISIBLE / "+records.size+" MAP NODES"}
function focus(node){if(!node)return;selected=node.id;reveal(node);const p=positionFor(node);controls.target.copy(p);const direction=camera.position.clone().sub(controls.target).normalize();if(direction.lengthSq()<.1)direction.set(0,0,1);camera.position.copy(p.clone().add(direction.multiplyScalar(Math.max(5,7-node.depth*.35))));controls.update();updateDetails(node);el("#details-panel").classList.add("open");el("#details-toggle").setAttribute("aria-expanded","true");highlight()}
function drawCrossLinks(){for(const n of records.values()){if(!visible.has(n.id)||!n.related)continue;for(const id of n.related){if(!visible.has(id)||!records.has(id))continue;const key=[n.id,id].sort().join("::");if(crossEdges.has(key))continue;const a=positionFor(n),b=positionFor(records.get(id));const curve=new THREE.QuadraticBezierCurve3(a,a.clone().lerp(b,.5).add(new THREE.Vector3(0,2.4,0)),b);const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(24)),new THREE.LineDashedMaterial({color:0x527ba8,dashSize:.35,gapSize:.22,transparent:true,opacity:.55}));line.computeLineDistances();rootGroup.add(line);crossEdges.add(key)}}}
function highlight(){objects.forEach((o,id)=>{const active=id===selected;o.mesh.scale.setScalar(active?1.6:1);o.mesh.material.emissiveIntensity=active?.75:.26})}
function updateDetails(n){const parent=n.parent?'<p class="crumb">IN '+n.parent.name+'</p>':"";const url=n.url?'<p><a style="color:#5bd8ed" target="_blank" rel="noopener" href="'+n.url+'">Open original website/page ↗</a></p>':"";const desc=n.desc||({CATEGORY:"A major region of the public internet.",SUBCATEGORY:"A smaller subject area. Open it to discover websites.",WEBSITE:"A public website. Open it to explore its pages.",PAGE:"A page within this website. Open it to see sections.",SECTION:"A section within a page. Open it to see paragraph-level content.",PARAGRAPH:"A small text fragment. Real captured text and evidence will be shown when indexing is connected."}[n.kind]||"The top level of the map.");el("#detail").innerHTML='<div class="kind">'+n.kind+' · '+n.id+'</div>'+parent+'<h2>'+n.name+'</h2><p>'+desc+'</p>'+url+'<div class="connections"><small>'+(n.children?.length? "OPEN "+n.children.length+" CHILD NODES":"END OF CURRENT SAMPLE BRANCH")+'</small><div id="links"></div></div>';const box=el("#links");(n.children||[]).forEach(child=>{const b=document.createElement("button");b.textContent="↘  "+child.name+"  ·  "+child.kind;b.addEventListener("click",()=>focus(child));box.append(b)});if(n.parent){const b=document.createElement("button");b.textContent="↑  Back to "+n.parent.name;b.addEventListener("click",()=>focus(n.parent));box.append(b)}}
function renderCategories(){const nav=el("#categories");nav.innerHTML="";(tree.children||[]).forEach(n=>{const b=document.createElement("button");b.className="category"+(n.id===selected?" active":"");b.textContent="◈  "+n.name;b.addEventListener("click",()=>focus(n));nav.append(b)})}
function init(){scene=new THREE.Scene();scene.background=new THREE.Color(0x010208);camera=new THREE.PerspectiveCamera(60,1,.1,3000);camera.position.set(0,0,15);renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));el("#three").append(renderer.domElement);scene.add(new THREE.AmbientLight(0xaac9ed,1.35));const light=new THREE.PointLight(0x5bd8ed,80,100);light.position.set(4,8,12);scene.add(light);rootGroup=new THREE.Group();scene.add(rootGroup);const stars=new THREE.BufferGeometry(),coords=[];for(let i=0;i<4200;i++){const radius=90+Math.random()*520,theta=Math.random()*Math.PI*2,phi=Math.acos(2*Math.random()-1);coords.push(radius*Math.sin(phi)*Math.cos(theta),radius*Math.cos(phi),radius*Math.sin(phi)*Math.sin(theta))}stars.setAttribute("position",new THREE.Float32BufferAttribute(coords,3));scene.add(new THREE.Points(stars,new THREE.PointsMaterial({color:0x8ca9d2,size:.32,transparent:true,opacity:.78,sizeAttenuation:true})));controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.07;controls.enablePan=true;controls.screenSpacePanning=true;controls.minDistance=1.4;controls.maxDistance=180;controls.rotateSpeed=.72;controls.panSpeed=.9;controls.zoomSpeed=1.05;controls.touches.ONE=THREE.TOUCH.ROTATE;controls.touches.TWO=THREE.TOUCH.DOLLY_PAN;ray=new THREE.Raycaster();mouse=new THREE.Vector2();let downPoint=null;renderer.domElement.addEventListener("pointerdown",e=>{downPoint={x:e.clientX,y:e.clientY}});renderer.domElement.addEventListener("pointerup",e=>{if(e.button!==0||!downPoint||Math.hypot(e.clientX-downPoint.x,e.clientY-downPoint.y)>7){downPoint=null;return}downPoint=null;const rect=renderer.domElement.getBoundingClientRect();mouse.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);ray.setFromCamera(mouse,camera);const hits=ray.intersectObjects([...objects.values()].map(o=>o.mesh));if(hits.length){const n=records.get(hits[0].object.userData.nodeId);if(n)focus(n)}});new ResizeObserver(()=>{const w=el("#three").clientWidth,h=el("#three").clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}).observe(el("#three"));let lastFrame=performance.now();renderer.setAnimationLoop(()=>{const now=performance.now(),dt=Math.min((now-lastFrame)/1000,.05);lastFrame=now;controls.update();renderer.render(scene,camera)})}
function search(){const q=el("#search").value.trim().toLowerCase(),panel=el("#search-results");if(!q){panel.hidden=true;return}const matches=[...records.values()].filter(x=>(x.name+" "+x.kind+" "+(x.desc||"")).toLowerCase().includes(q)).slice(0,10);panel.innerHTML="";panel.hidden=false;if(!matches.length){panel.innerHTML="<p class=\"empty-result\">No match in the current seed map. Live indexing is the next stage.</p>";return}for(const n of matches){const b=document.createElement("button");b.className="search-result";b.innerHTML="<span>"+n.name+"</span><small>"+n.kind+"</small>";b.addEventListener("click",()=>{let p=n.parent;while(p){reveal(p);p=p.parent}focus(n);panel.hidden=true;el("#search").blur()});panel.append(b)}}
function start(){
 init();
 renderCategories();
 reveal(tree);
 focus(tree);
 // Show the category navigation immediately so the first screen is not an empty void.
 el("#sidebar").classList.add("open");
 el("#menu").setAttribute("aria-expanded","true");
 el("#details-panel").classList.remove("open");
 el("#details-toggle").setAttribute("aria-expanded","false");
 el("#count").textContent=visible.size+" VISIBLE / "+records.size+" MAP NODES";
 el("#status").textContent="STRUCTURE DEMO · NOT YET CRAWLED";
 el("#search").addEventListener("input",search);
 el("#search").addEventListener("keydown",e=>{if(e.key==="Escape"){el("#search-results").hidden=true;el("#search").blur()}});
 const bind=(id,fn)=>{const button=el("#"+id);if(button)button.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();fn(button)})};
 bind("reset",()=>{selected="internet";focus(tree);camera.position.set(0,0,15);controls.target.set(0,0,0);controls.update()});
 bind("menu",button=>{const panel=el("#sidebar"),open=!panel.classList.contains("open");panel.classList.toggle("open",open);button.setAttribute("aria-expanded",String(open))});
 bind("details-toggle",button=>{const panel=el("#details-panel"),open=!panel.classList.contains("open");panel.classList.toggle("open",open);button.setAttribute("aria-expanded",String(open))});
 bind("search-toggle",()=>el("#search").focus());
 bind("close-sidebar",()=>{el("#sidebar").classList.remove("open");el("#menu").setAttribute("aria-expanded","false")});
 bind("close-details",()=>{el("#details-panel").classList.remove("open");el("#details-toggle").setAttribute("aria-expanded","false")});
 bind("help",()=>{const guide=el("#guide");if(guide&&!guide.open)guide.showModal()});
 bind("close",()=>{const guide=el("#guide");if(guide?.open)guide.close()});
}
start();
