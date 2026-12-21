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

const colors={ROOT:0x5bd8ed,CATEGORY:0x5bd8ed,SUBCATEGORY:0x6595ff,WEBSITE:0xa58cff,PAGE:0x6ee7ad,SECTION:0xf3c76a,PARAGRAPH:0xf29b70};
const el=s=>document.querySelector(s);
let scene,camera,renderer,controls,ray,mouse,rootGroup,selected="internet";
const records=new Map(), visible=new Set(), expanded=new Set(["internet"]), objects=new Map(), lines=new Map();
const kindSize={ROOT:.42,CATEGORY:.29,SUBCATEGORY:.22,WEBSITE:.17,PAGE:.135,SECTION:.105,PARAGRAPH:.08};

function indexTree(node,parent=null,depth=0){node.parent=parent;node.depth=depth;records.set(node.id,node);(node.children||[]).forEach(c=>indexTree(c,node,depth+1))}
indexTree(tree);
function makeLabel(text,color){const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");ctx.font="600 30px system-ui";const w=Math.ceil(ctx.measureText(text).width)+30;canvas.width=Math.min(520,w);canvas.height=58;ctx.font="600 30px system-ui";ctx.fillStyle="#"+color.toString(16).padStart(6,"0");ctx.fillText(text,12,39);const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;const mat=new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false});const s=new THREE.Sprite(mat);s.scale.set(Math.min(canvas.width/95,4.8),.48,1);return s}
function positionFor(node){if(!node.parent)return new THREE.Vector3(0,0,0);const siblings=node.parent.children||[],i=siblings.indexOf(node),a=i/Math.max(1,siblings.length)*Math.PI*2+node.depth*.31;const radius=node.kind==="CATEGORY"?5.8:node.kind==="SUBCATEGORY"?3.4:node.kind==="WEBSITE"?2.35:node.kind==="PAGE"?1.7:node.kind==="SECTION"?1.2:.85;const base=positionFor(node.parent);return base.add(new THREE.Vector3(Math.cos(a)*radius,Math.sin(a)*radius,(i%3-1)*.65))}
function addNode(node){if(objects.has(node.id))return;const color=colors[node.kind]||0xffffff,p=positionFor(node),size=kindSize[node.kind]||.12;const mesh=new THREE.Mesh(new THREE.SphereGeometry(size,20,16),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.26,roughness:.35}));mesh.position.copy(p);mesh.userData.nodeId=node.id;rootGroup.add(mesh);const label=makeLabel(node.name,color);label.position.copy(p).add(new THREE.Vector3(0,size+.38,0));rootGroup.add(label);objects.set(node.id,{mesh,label});visible.add(node.id);if(node.parent){const pp=positionFor(node.parent),line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([pp,p]),new THREE.LineBasicMaterial({color:0x315675,transparent:true,opacity:.65}));rootGroup.add(line);lines.set(node.id,line)}}
function reveal(node){if(!node)return;expanded.add(node.id);(node.children||[]).forEach(addNode);renderCategories();updateDetails(node);el("#count").textContent=visible.size+" VISIBLE / "+records.size+" MAP NODES"}
function focus(node){if(!node)return;selected=node.id;reveal(node);const p=positionFor(node);controls.target.copy(p);const direction=camera.position.clone().sub(controls.target).normalize();if(direction.lengthSq()<.1)direction.set(0,0,1);camera.position.copy(p.clone().add(direction.multiplyScalar(Math.max(5,7-node.depth*.35))));controls.update();updateDetails(node);highlight()}
function highlight(){objects.forEach((o,id)=>{const active=id===selected;o.mesh.scale.setScalar(active?1.6:1);o.mesh.material.emissiveIntensity=active?.75:.26})}
function updateDetails(n){const parent=n.parent?'<p class="crumb">IN '+n.parent.name+'</p>':"";const url=n.url?'<p><a style="color:#5bd8ed" target="_blank" rel="noopener" href="'+n.url+'">Open original website/page ↗</a></p>':"";const desc=n.desc||({CATEGORY:"A major region of the public internet.",SUBCATEGORY:"A smaller subject area. Open it to discover websites.",WEBSITE:"A public website. Open it to explore its pages.",PAGE:"A page within this website. Open it to see sections.",SECTION:"A section within a page. Open it to see paragraph-level content.",PARAGRAPH:"A small text fragment. Real captured text and evidence will be shown when indexing is connected."}[n.kind]||"The top level of the map.");el("#detail").innerHTML='<div class="kind">'+n.kind+' · '+n.id+'</div>'+parent+'<h2>'+n.name+'</h2><p>'+desc+'</p>'+url+'<div class="connections"><small>'+(n.children?.length? "OPEN "+n.children.length+" CHILD NODES":"END OF CURRENT SAMPLE BRANCH")+'</small><div id="links"></div></div>';const box=el("#links");(n.children||[]).forEach(child=>{const b=document.createElement("button");b.textContent="↘  "+child.name+"  ·  "+child.kind;b.addEventListener("click",()=>focus(child));box.append(b)});if(n.parent){const b=document.createElement("button");b.textContent="↑  Back to "+n.parent.name;b.addEventListener("click",()=>focus(n.parent));box.append(b)}}
function renderCategories(){const nav=el("#categories");nav.innerHTML="";(tree.children||[]).forEach(n=>{const b=document.createElement("button");b.className="category"+(n.id===selected?" active":"");b.textContent="◈  "+n.name;b.addEventListener("click",()=>focus(n));nav.append(b)})}
function init(){scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x05070d,.008);camera=new THREE.PerspectiveCamera(60,1,.1,3000);camera.position.set(0,0,15);renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));el("#three").append(renderer.domElement);scene.add(new THREE.AmbientLight(0xaac9ed,1.35));const light=new THREE.PointLight(0x5bd8ed,80,100);light.position.set(4,8,12);scene.add(light);rootGroup=new THREE.Group();scene.add(rootGroup);const stars=new THREE.BufferGeometry(),coords=[];for(let i=0;i<1400;i++)coords.push((Math.random()-.5)*360,(Math.random()-.5)*260,(Math.random()-.5)*300);stars.setAttribute("position",new THREE.Float32BufferAttribute(coords,3));scene.add(new THREE.Points(stars,new THREE.PointsMaterial({color:0x6684aa,size:.13,transparent:true,opacity:.65})));controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.07;controls.enablePan=true;controls.screenSpacePanning=true;controls.minDistance=1.4;controls.maxDistance=180;controls.rotateSpeed=.72;controls.panSpeed=.9;controls.zoomSpeed=1.05;controls.touches.ONE=THREE.TOUCH.ROTATE;controls.touches.TWO=THREE.TOUCH.DOLLY_PAN;ray=new THREE.Raycaster();mouse=new THREE.Vector2();renderer.domElement.addEventListener("pointerup",e=>{if(e.button!==0)return;const rect=renderer.domElement.getBoundingClientRect();mouse.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);ray.setFromCamera(mouse,camera);const hits=ray.intersectObjects([...objects.values()].map(o=>o.mesh));if(hits.length){const n=records.get(hits[0].object.userData.nodeId);if(n)focus(n)}});new ResizeObserver(()=>{const w=el("#three").clientWidth,h=el("#three").clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}).observe(el("#three"));renderer.setAnimationLoop(()=>{controls.update();renderer.render(scene,camera)})}
function search(){const q=el("#search").value.trim().toLowerCase();if(!q)return;const n=[...records.values()].find(x=>(x.name+" "+x.kind+" "+(x.desc||"")).toLowerCase().includes(q));if(n){let p=n.parent;while(p){reveal(p);p=p.parent}focus(n)}else el("#detail").innerHTML='<div class="kind">NO MATCH IN CURRENT MAP</div><h2>Not mapped yet</h2><p>This sample map only demonstrates the structure. Search will cover indexed pages once the crawler is connected.</p>'}
function start(){init();reveal(tree);focus(tree);el("#count").textContent=visible.size+" VISIBLE / "+records.size+" MAP NODES";el("#status").textContent="STRUCTURE DEMO · NOT YET CRAWLED";el("#search").addEventListener("keydown",e=>{if(e.key==="Enter")search()});el("#reset").addEventListener("click",()=>{focus(tree);camera.position.set(0,0,15);controls.target.set(0,0,0);controls.update()});el("#menu").addEventListener("click",()=>el("#sidebar").classList.toggle("open"));el("#help").addEventListener("click",()=>el("#guide").showModal());el("#close").addEventListener("click",()=>el("#guide").close())}
start();
