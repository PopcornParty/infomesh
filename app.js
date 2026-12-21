import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js";
import { galaxyPosition, childOffset, isZoomReady, ENTER_DISTANCE, navigationDirection } from "./navigation.js";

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


const apiBase=String(window.INFOMESH_API_BASE||"").replace(/\/+$/,"");
if(apiBase)tree.children=[];
/* Generated catalogue: each website follows one reusable template. */
const catalogueRows = "Technology & Computing|Developer platforms|github|GitHub|https://github.com/\nTechnology & Computing|Developer platforms|gitlab|GitLab|https://about.gitlab.com/\nTechnology & Computing|Developer platforms|stackoverflow|Stack Overflow|https://stackoverflow.com/\nTechnology & Computing|Developer platforms|codepen|CodePen|https://codepen.io/\nTechnology & Computing|Developer platforms|replit|Replit|https://replit.com/\nTechnology & Computing|Developer platforms|vercel|Vercel|https://vercel.com/\nTechnology & Computing|Developer platforms|cloudflare|Cloudflare|https://www.cloudflare.com/\nTechnology & Computing|Software & devices|microsoft|Microsoft|https://www.microsoft.com/\nTechnology & Computing|Software & devices|apple|Apple|https://www.apple.com/\nTechnology & Computing|Software & devices|google|Google|https://www.google.com/\nTechnology & Computing|Software & devices|mozilla|Mozilla|https://www.mozilla.org/\nTechnology & Computing|Software & devices|linux|Linux|https://www.linux.org/\nTechnology & Computing|Software & devices|android|Android|https://www.android.com/\nTechnology & Computing|Software & devices|python|Python|https://www.python.org/\nTechnology & Computing|AI & research|huggingface|Hugging Face|https://huggingface.co/\nTechnology & Computing|AI & research|kaggle|Kaggle|https://www.kaggle.com/\nTechnology & Computing|AI & research|pytorch|PyTorch|https://pytorch.org/\nTechnology & Computing|AI & research|tensorflow|TensorFlow|https://www.tensorflow.org/\nTechnology & Computing|AI & research|openai|OpenAI|https://openai.com/\nTechnology & Computing|AI & research|arxiv|arXiv|https://arxiv.org/\nScience & Nature|Space & astronomy|esa|European Space Agency|https://www.esa.int/\nScience & Nature|Space & astronomy|spacex|SpaceX|https://www.spacex.com/\nScience & Nature|Space & astronomy|noaa|NOAA|https://www.noaa.gov/\nScience & Nature|Space & astronomy|eso|European Southern Observatory|https://www.eso.org/\nScience & Nature|Research & science|nature|Nature|https://www.nature.com/\nScience & Nature|Research & science|newscientist|New Scientist|https://www.newscientist.com/\nScience & Nature|Research & science|scientificamerican|Scientific American|https://www.scientificamerican.com/\nEducation & Learning|Universities|mit|MIT|https://www.mit.edu/\nEducation & Learning|Universities|harvard|Harvard University|https://www.harvard.edu/\nEducation & Learning|Universities|oxford|University of Oxford|https://www.ox.ac.uk/\nEducation & Learning|Universities|cambridge|University of Cambridge|https://www.cam.ac.uk/\nEducation & Learning|Universities|ucl|UCL|https://www.ucl.ac.uk/\nEducation & Learning|Universities|stanford|Stanford University|https://www.stanford.edu/\nEducation & Learning|Courses & learning|coursera|Coursera|https://www.coursera.org/\nEducation & Learning|Courses & learning|edx|edX|https://www.edx.org/\nEducation & Learning|Courses & learning|futurelearn|FutureLearn|https://www.futurelearn.com/\nEducation & Learning|Courses & learning|openlearn|OpenLearn|https://www.open.edu/openlearn/\nReference & Knowledge|Reference libraries|britannica|Encyclopaedia Britannica|https://www.britannica.com/\nReference & Knowledge|Reference libraries|wikimedia|Wikimedia Commons|https://commons.wikimedia.org/\nReference & Knowledge|Reference libraries|wikidata|Wikidata|https://www.wikidata.org/\nReference & Knowledge|Reference libraries|archive|Internet Archive|https://archive.org/\nReference & Knowledge|Reference libraries|merriam|Merriam-Webster|https://www.merriam-webster.com/\nNews & Media|International news|guardian|The Guardian|https://www.theguardian.com/\nNews & Media|International news|apnews|Associated Press|https://apnews.com/\nNews & Media|International news|aljazeera|Al Jazeera|https://www.aljazeera.com/\nNews & Media|International news|dw|DW|https://www.dw.com/\nNews & Media|International news|france24|France 24|https://www.france24.com/\nNews & Media|International news|npr|NPR|https://www.npr.org/\nNews & Media|Technology news|techcrunch|TechCrunch|https://techcrunch.com/\nNews & Media|Technology news|theverge|The Verge|https://www.theverge.com/\nNews & Media|Technology news|wired|WIRED|https://www.wired.com/\nNews & Media|Technology news|arstechnica|Ars Technica|https://arstechnica.com/\nBusiness & Economy|Finance & markets|ft|Financial Times|https://www.ft.com/\nBusiness & Economy|Finance & markets|bloomberg|Bloomberg|https://www.bloomberg.com/\nBusiness & Economy|Finance & markets|cnbc|CNBC|https://www.cnbc.com/\nBusiness & Economy|Finance & markets|imf|International Monetary Fund|https://www.imf.org/\nBusiness & Economy|Finance & markets|oecd|OECD|https://www.oecd.org/\nGovernment & Society|Public institutions|parliament|UK Parliament|https://www.parliament.uk/\nGovernment & Society|Public institutions|europa|European Union|https://european-union.europa.eu/\nGovernment & Society|Public institutions|usa-gov|USA.gov|https://www.usa.gov/\nGovernment & Society|Public institutions|congress|U.S. Congress|https://www.congress.gov/\nGovernment & Society|International organisations|unicef|UNICEF|https://www.unicef.org/\nGovernment & Society|International organisations|unesco|UNESCO|https://www.unesco.org/\nGovernment & Society|International organisations|wto|World Trade Organization|https://www.wto.org/\nHealth & Medicine|Medical knowledge|medline|MedlinePlus|https://medlineplus.gov/\nHealth & Medicine|Medical knowledge|mayoclinic|Mayo Clinic|https://www.mayoclinic.org/\nHealth & Medicine|Medical knowledge|pubmed|PubMed|https://pubmed.ncbi.nlm.nih.gov/\nHealth & Medicine|Medical knowledge|cochrane|Cochrane|https://www.cochrane.org/\nGeography & Environment|Maps & geographic data|openstreetmap|OpenStreetMap|https://www.openstreetmap.org/\nGeography & Environment|Maps & geographic data|nationalgeographic|National Geographic|https://www.nationalgeographic.com/\nGeography & Environment|Maps & geographic data|usgs|USGS|https://www.usgs.gov/\nGeography & Environment|Climate & conservation|ipcc|IPCC|https://www.ipcc.ch/\nGeography & Environment|Climate & conservation|wwf|WWF|https://www.worldwildlife.org/\nGeography & Environment|Climate & conservation|iucn|IUCN|https://www.iucn.org/\nHistory & Culture|Museums & heritage|vam|Victoria and Albert Museum|https://www.vam.ac.uk/\nHistory & Culture|Museums & heritage|metmuseum|The Metropolitan Museum of Art|https://www.metmuseum.org/\nHistory & Culture|Museums & heritage|louvre|Louvre Museum|https://www.louvre.fr/en\nHistory & Culture|Museums & heritage|smithsonian|Smithsonian Institution|https://www.si.edu/\nHistory & Culture|Archives & heritage|nationalarchives|The National Archives (UK)|https://www.nationalarchives.gov.uk/\nHistory & Culture|Archives & heritage|loc|Library of Congress|https://www.loc.gov/\nArts & Entertainment|Film & television|imdb|IMDb|https://www.imdb.com/\nArts & Entertainment|Film & television|rottentomatoes|Rotten Tomatoes|https://www.rottentomatoes.com/\nArts & Entertainment|Film & television|letterboxd|Letterboxd|https://letterboxd.com/\nArts & Entertainment|Music & creative arts|bandcamp|Bandcamp|https://bandcamp.com/\nArts & Entertainment|Music & creative arts|soundcloud|SoundCloud|https://soundcloud.com/\nArts & Entertainment|Music & creative arts|spotify|Spotify|https://www.spotify.com/\nArts & Entertainment|Music & creative arts|behance|Behance|https://www.behance.net/\nGaming|Game platforms|steam|Steam|https://store.steampowered.com/\nGaming|Game platforms|epicgames|Epic Games|https://www.epicgames.com/\nGaming|Game platforms|roblox|Roblox|https://www.roblox.com/\nGaming|Game platforms|minecraft|Minecraft|https://www.minecraft.net/\nGaming|Game platforms|itch|itch.io|https://itch.io/\nGaming|Game communities|minecraftwiki|Minecraft Wiki|https://minecraft.wiki/\nGaming|Game communities|ign|IGN|https://www.ign.com/\nGaming|Game communities|gamespot|GameSpot|https://www.gamespot.com/\nSport & Recreation|Sport organisations|fifa|FIFA|https://www.fifa.com/\nSport & Recreation|Sport organisations|uefa|UEFA|https://www.uefa.com/\nSport & Recreation|Sport organisations|premierleague|Premier League|https://www.premierleague.com/\nSport & Recreation|Sport organisations|formula1|Formula 1|https://www.formula1.com/\nFood & Agriculture|Food & farming knowledge|fsa|Food Standards Agency|https://www.food.gov.uk/\nFood & Agriculture|Food & farming knowledge|usda|USDA|https://www.usda.gov/\nFood & Agriculture|Food & farming knowledge|rhs|Royal Horticultural Society|https://www.rhs.org.uk/\nLaw & Rights|Legal reference|bailii|BAILII|https://www.bailii.org/\nLaw & Rights|Legal reference|eurlex|EUR-Lex|https://eur-lex.europa.eu/\nLaw & Rights|Legal reference|supremecourt|UK Supreme Court|https://www.supremecourt.uk/\nTravel & Transport|Travel information|nationalrail|National Rail|https://www.nationalrail.co.uk/\nTravel & Transport|Travel information|tfl|Transport for London|https://tfl.gov.uk/\nTravel & Transport|Travel information|networkrail|Network Rail|https://www.networkrail.co.uk/\nTravel & Transport|Travel information|tripadvisor|Tripadvisor|https://www.tripadvisor.com/\nCommunication & Communities|Social platforms|reddit|Reddit|https://www.reddit.com/\nCommunication & Communities|Social platforms|discord|Discord|https://discord.com/\nCommunication & Communities|Social platforms|mastodon|Mastodon|https://joinmastodon.org/\nCommunication & Communities|Social platforms|bluesky|Bluesky|https://bsky.app/\nCommunication & Communities|Social platforms|linkedin|LinkedIn|https://www.linkedin.com/\nCommunication & Communities|Social platforms|facebook|Facebook|https://www.facebook.com/\nCommunication & Communities|Social platforms|instagram|Instagram|https://www.instagram.com/\nCommunication & Communities|Social platforms|tiktok|TikTok|https://www.tiktok.com/\nCommunication & Communities|Social platforms|youtube|YouTube|https://www.youtube.com/";

if(!apiBase){
 const generatedCategories=new Map();
 for(const row of catalogueRows.split("\n")){
  const [category,subcategory]=row.split("|");
  if(!generatedCategories.has(category))generatedCategories.set(category,new Map());
  const subs=generatedCategories.get(category);
  if(!subs.has(subcategory))subs.set(subcategory,[]);
  subs.get(subcategory).push(row);
 }
 for(const [category,subs] of generatedCategories){
  const id="catalog-"+category.toLowerCase().replaceAll(" ","-").replaceAll("&","and");
  let existing=tree.children.find(node=>node.kind==="CATEGORY"&&node.name===category);
  if(!existing){existing={id,name:category,kind:"CATEGORY",children:[]};tree.children.push(existing)}
  for(const [name,siteRows] of subs){
   let branch=existing.children.find(node=>node.kind==="SUBCATEGORY"&&node.name===name);
   if(!branch){branch={id:id+"-sub-"+existing.children.length,name,kind:"SUBCATEGORY",children:[]};existing.children.push(branch)}
   branch._siteRows=siteRows;branch.has_children=true;
  }
 }
}
function stripUnindexedWebsitePages(node){
 if(node.kind==="WEBSITE"){
  // Keep only known, real page URLs from the hand-curated seed; remove all
  // illustrative section and paragraph placeholders until public indexing exists.
  node.children=(node.children||[]).filter(child=>child.kind==="PAGE").map(page=>({...page,children:[]}));
  return;
 }
 (node.children||[]).forEach(stripUnindexedWebsitePages);
}
if(!apiBase)tree.children.forEach(stripUnindexedWebsitePages);

function classifyDomain(domain){
 const d=domain.toLowerCase().replace(/^www\./,"");
 const rules=[
  ["Technology & Computing","Cloud, hosting & infrastructure",/cloud|cdn|host|server|domain|dns|aws|azure|digitalocean|akamai|fastly|vercel|netlify|heroku|oraclecloud/],
  ["Technology & Computing","Software, devices & platforms",/microsoft|google|apple|adobe|oracle|ibm|intel|nvidia|amd|samsung|android|windows|linux|mozilla|opera|browser|software|download|driver|github|gitlab|stackoverflow|python|java|npm|docker|kubernetes/],
  ["Technology & Computing","AI, data & research tools",/openai|ai\b|huggingface|kaggle|pytorch|tensorflow|machinelearning|artificial|data|analytics|research/],
  ["Communication & Communities","Social networks & messaging",/facebook|instagram|tiktok|twitter|x\.com|reddit|discord|telegram|whatsapp|messenger|pinterest|linkedin|tumblr|snapchat|wechat|vk\.com/],
  ["Communication & Communities","Forums, blogs & communities",/forum|community|blog|medium|substack|quora|stackexchange|discourse|wordpress|blogger/],
  ["News & Media","News & journalism",/news|bbc|cnn|reuters|guardian|nytimes|washingtonpost|aljazeera|npr|foxnews|cbsnews|nbcnews|apnews|dw\.com/],
  ["Business & Economy","Shopping & marketplaces",/amazon|ebay|walmart|target|etsy|shop|store|market|retail|commerce|aliexpress|alibaba|rakuten|temu|bestbuy/],
  ["Business & Economy","Finance & payments",/bank|finance|financial|paypal|stripe|visa|mastercard|americanexpress|wise\.com|revolut|accounting|tax|invest|stock|trading/],
  ["Business & Economy","Business services",/salesforce|hubspot|zendesk|workday|indeed|glassdoor|adp\.com|business|company|consult|crm/],
  ["Education & Learning","Schools & universities",/\.edu$|university|college|school|academy|institute|campus|mit\.edu|harvard|ox\.ac|cam\.ac/],
  ["Education & Learning","Courses & study resources",/coursera|edx|udemy|khanacademy|learning|learn|course|study|exam|quiz|tutor|openstax|futurelearn/],
  ["Science & Nature","Space & astronomy",/nasa|space|esa\.int|astronomy|planet|observatory|spacex/],
  ["Science & Nature","Research & scientific knowledge",/science|nature\.com|scientific|research|arxiv|pubmed|genome|biology|physics|chemistry|lab\./],
  ["Health & Medicine","Health information & services",/health|medical|medicine|hospital|clinic|doctor|pharmacy|nhs|who\.int|mayoclinic|webmd/],
  ["Government & Society","Government & public services",/\.gov$|\.gov\.|government|parliament|council|municipal|cityhall|europa|un\.org|unicef|unesco/],
  ["Geography & Environment","Maps, weather & climate",/weather|climate|map|maps|earth|geograph|metoffice|noaa|openstreetmap/],
  ["Geography & Environment","Nature & conservation",/wildlife|nature|environment|conservation|forest|ocean|greenpeace|wwf|unep|ipcc/],
  ["History & Culture","Museums, arts & heritage",/museum|gallery|art|culture|history|heritage|archive|library|smithsonian|louvre/],
  ["Arts & Entertainment","Video, film & streaming",/youtube|netflix|disney|primevideo|hulu|imdb|twitch|vimeo|movie|film|tv\./],
  ["Arts & Entertainment","Music & creative platforms",/spotify|soundcloud|music|bandcamp|deezer|tidal|applemusic|behance|dribbble/],
  ["Gaming","Games & gaming platforms",/steam|epicgames|roblox|minecraft|game|gaming|ign\.|gamespot|itch\.io|playstation|xbox|nintendo/],
  ["Sport & Recreation","Sport & competitions",/sport|football|soccer|fifa|uefa|nba|nfl|cricket|tennis|rugby|formula1|olympic|espn/],
  ["Food & Agriculture","Food, recipes & farming",/food|recipe|cook|kitchen|restaurant|grocery|farm|agri|fao\.|allrecipes|foodnetwork/],
  ["Law & Rights","Law, courts & legal reference",/law|legal|court|justice|legislation|rights|lawyer|attorney|judiciary/],
  ["Travel & Transport","Travel, maps & accommodation",/travel|booking|hotel|airline|flight|rail|train|uber|lyft|airbnb|expedia|tripadvisor|kayak|transport/],
  ["Reference & Knowledge","Reference & encyclopedias",/wikipedia|britannica|dictionary|encyclopedia|wikidata|wikimedia|merriam|reference/]
 ];
 for(const [category,subcategory,pattern] of rules)if(pattern.test(d))return [category,subcategory];
 const tld=d.split(".").pop();
 if(["uk","us","ca","au","nz","de","fr","es","it","nl","jp","in","br","za"].includes(tld))return ["General Web","Regional & country websites"];
 if(tld==="org")return ["Government & Society","Organisations & non-profits"];
 return ["General Web","Other public websites"];
}
async function loadDomainCatalogue(){
 const response=await fetch("./data/websites-10k.txt",{cache:"force-cache"});
 if(!response.ok)throw new Error("10,000-site catalogue could not load ("+response.status+")");
 const domains=(await response.text()).split(/\r?\n/).map(x=>x.trim().toLowerCase()).filter(Boolean);
 const categories=new Map();
 for(const domain of domains){
  const [categoryName,subName]=classifyDomain(domain);
  if(!categories.has(categoryName))categories.set(categoryName,new Map());
  const subs=categories.get(categoryName);
  if(!subs.has(subName))subs.set(subName,[]);
  const id="domain-"+domain.replace(/[^a-z0-9]+/g,"-");
  const label=domain.replace(/^www\./,"");
  subs.get(subName).push([categoryName,subName,id,label,"https://"+domain+"/"].join("|"));
 }
 for(const [categoryName,subs] of categories){
  const categoryId="auto-"+categoryName.toLowerCase().replace(/[^a-z0-9]+/g,"-");
  let category=tree.children.find(n=>n.kind==="CATEGORY"&&n.name===categoryName);
  if(!category){category={id:categoryId,name:categoryName,kind:"CATEGORY",children:[]};tree.children.push(category)}
  for(const [subName,rows] of subs){
   let sub=category.children.find(n=>n.kind==="SUBCATEGORY"&&n.name===subName);
   if(!sub){sub={id:categoryId+"-"+subName.toLowerCase().replace(/[^a-z0-9]+/g,"-"),name:subName,kind:"SUBCATEGORY",children:[]};category.children.push(sub)}
   sub._siteRows=[...(sub._siteRows||[]),...rows];
   sub.has_children=true;
  }
 }
 return domains.length;
}


const colors={ROOT:0xffffff,CATEGORY:0x5bd8ed,SUBCATEGORY:0x6595ff,WEBSITE:0xa58cff,PAGE:0x6ee7ad,SECTION:0xf3c76a,PARAGRAPH:0xf29b70};
const el=s=>document.querySelector(s);
let scene,camera,renderer,controls,ray,mouse,rootGroup,selected="internet";
const records=new Map(), visible=new Set(), expanded=new Set(), objects=new Map();
const kindSize={ROOT:.58,CATEGORY:.38,SUBCATEGORY:.27,WEBSITE:.21,PAGE:.16,SECTION:.12,PARAGRAPH:.09};
let activeNode=tree,lastAutoExplore=0,travel=null;
function registerNode(node,parent=null){
 node.parent=parent;node.depth=parent?parent.depth+1:0;
 if(parent?._navForward)node._navForward=parent._navForward.clone();
 records.set(node.id,node);
}
registerNode(tree);
function makeLabel(text,color){const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");ctx.font="600 30px system-ui";const w=Math.ceil(ctx.measureText(text).width)+30;canvas.width=Math.min(520,w);canvas.height=58;ctx.font="600 30px system-ui";ctx.fillStyle="#"+color.toString(16).padStart(6,"0");ctx.fillText(text,12,39);const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;const mat=new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false});const s=new THREE.Sprite(mat);s.scale.set(Math.min(canvas.width/95,4.8),.48,1);return s}
function iconType(node){
 const id=(node.id||"").toLowerCase(),name=(node.name||"").toLowerCase(),key=id+" "+name;
 if(/science|physics|biology|space|astronomy/.test(key))return "atom";
 if(/technology|comput|developer|software|device|ai|artificial/.test(key))return "chip";
 if(/history|museum|heritage|archive|culture/.test(key))return "landmark";
 if(/education|learning|university|course|school|math/.test(key))return "book";
 if(/reference|encyclop|library|knowledge|wiki/.test(key))return "book";
 if(/government|society|public|international|organisation/.test(key))return "government";
 if(/health|medicine|medical|hospital/.test(key))return "health";
 if(/news|media|broadcast|report/.test(key))return "news";
 if(/business|econom|finance|market|statistics/.test(key))return "chart";
 if(/geography|environment|climate|nature|map|conservation/.test(key))return "globe";
 if(/art|entertainment|film|music|creative/.test(key))return "palette";
 if(/gaming|game|community/.test(key))return "gamepad";
 if(/sport|recreation|olympic|football|rugby/.test(key))return "ball";
 if(/food|agriculture|farm/.test(key))return "leaf";
 if(/law|rights|legal/.test(key))return "scales";
 if(/travel|transport|rail/.test(key))return "train";
 if(/communication|social|community|platform/.test(key))return "chat";
 if(node.kind==="WEBSITE")return "website";
 if(node.kind==="PAGE")return "document";
 if(node.kind==="SECTION")return "sections";
 return "document";
}
function drawIcon(ctx,node,x,y,size,accent){
 const type=iconType(node),r=size/2;
 ctx.save();ctx.translate(x,y);ctx.strokeStyle=accent;ctx.fillStyle="rgba(255,255,255,.08)";
 ctx.lineWidth=Math.max(4,size*.055);ctx.lineCap="round";ctx.lineJoin="round";
 const line=(a,b,c,d)=>{ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke()};
 if(type==="atom"){
  ctx.beginPath();ctx.ellipse(0,0,r*.95,r*.34,.55,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.ellipse(0,0,r*.95,r*.34,-.55,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.arc(0,0,r*.13,0,Math.PI*2);ctx.fillStyle=accent;ctx.fill();
 }else if(type==="chip"){
  ctx.strokeRect(-r*.55,-r*.55,r*1.1,r*1.1);
  for(let i=-2;i<=2;i++){line(i*r*.2,-r*.8,i*r*.2,-r*.55);line(i*r*.2,r*.55,i*r*.2,r*.8);line(-r*.8,i*r*.2,-r*.55,i*r*.2);line(r*.55,i*r*.2,r*.8,i*r*.2)}
  ctx.strokeRect(-r*.25,-r*.25,r*.5,r*.5);
 }else if(type==="landmark"||type==="government"){
  line(-r*.72,r*.48,r*.72,r*.48);line(-r*.62,r*.58,r*.62,r*.58);
  ctx.beginPath();ctx.moveTo(-r*.78,-r*.12);ctx.lineTo(0,-r*.62);ctx.lineTo(r*.78,-r*.12);ctx.closePath();ctx.stroke();
  for(let i=-1;i<=1;i++)line(i*r*.38,-r*.08,i*r*.38,r*.42);
 }else if(type==="book"){
  ctx.beginPath();ctx.moveTo(0,-r*.55);ctx.quadraticCurveTo(-r*.45,-r*.72,-r*.72,-r*.48);ctx.lineTo(-r*.72,r*.48);ctx.quadraticCurveTo(-r*.35,r*.28,0,r*.55);ctx.quadraticCurveTo(r*.35,r*.28,r*.72,r*.48);ctx.lineTo(r*.72,-r*.48);ctx.quadraticCurveTo(r*.45,-r*.72,0,-r*.55);ctx.stroke();line(0,-r*.55,0,r*.55);
 }else if(type==="health"){
  ctx.strokeRect(-r*.58,-r*.58,r*1.16,r*1.16);line(0,-r*.34,0,r*.34);line(-r*.34,0,r*.34,0);
 }else if(type==="news"||type==="document"||type==="sections"){
  ctx.strokeRect(-r*.52,-r*.65,r*1.04,r*1.3);line(-r*.3,-r*.25,r*.3,-r*.25);line(-r*.3,0,r*.3,0);line(-r*.3,r*.25,r*.16,r*.25);
 }else if(type==="chart"){
  line(-r*.6,r*.55,-r*.6,-r*.55);line(-r*.6,r*.55,r*.65,r*.55);
  ctx.fillRect(-r*.38,r*.08,r*.2,r*.45);ctx.fillRect(-r*.08,-r*.18,r*.2,r*.71);ctx.fillRect(r*.22,-r*.48,r*.2,r*1.01);
 }else if(type==="globe"||type==="website"){
  ctx.beginPath();ctx.arc(0,0,r*.62,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.ellipse(0,0,r*.28,r*.62,0,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.ellipse(0,0,r*.62,r*.25,0,0,Math.PI*2);ctx.stroke();
 }else if(type==="palette"){
  ctx.beginPath();ctx.arc(0,0,r*.62,.2,Math.PI*1.85);ctx.stroke();
  [[-.2,-.25],[.2,-.35],[.42,.05],[-.35,.2]].forEach(([a,b])=>{ctx.beginPath();ctx.arc(a*r,b*r,r*.09,0,Math.PI*2);ctx.fillStyle=accent;ctx.fill()});
 }else if(type==="gamepad"){
  ctx.beginPath();ctx.moveTo(-r*.58,-r*.2);ctx.quadraticCurveTo(-r*.7,-r*.55,-r*.35,-r*.55);ctx.lineTo(r*.35,-r*.55);ctx.quadraticCurveTo(r*.7,-r*.55,r*.58,-r*.2);ctx.lineTo(r*.78,r*.4);ctx.quadraticCurveTo(r*.8,r*.7,r*.5,r*.58);ctx.lineTo(-r*.5,r*.58);ctx.quadraticCurveTo(-r*.8,r*.7,-r*.78,r*.4);ctx.closePath();ctx.stroke();line(-r*.35,0,-r*.05,0);line(-r*.2,-r*.15,-r*.2,r*.15);ctx.beginPath();ctx.arc(r*.32,-r*.08,r*.07,0,Math.PI*2);ctx.fillStyle=accent;ctx.fill();
 }else if(type==="ball"){
  ctx.beginPath();ctx.arc(0,0,r*.62,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(0,0,r*.3,0,Math.PI*2);ctx.stroke();line(-r*.55,-r*.2,r*.55,r*.2);
 }else if(type==="leaf"){
  ctx.beginPath();ctx.moveTo(-r*.55,r*.5);ctx.bezierCurveTo(-r*.8,-r*.35,r*.2,-r*.8,r*.62,-r*.55);ctx.bezierCurveTo(r*.7,r*.15,r*.1,r*.7,-r*.55,r*.5);ctx.stroke();line(-r*.45,r*.42,r*.38,-r*.42);
 }else if(type==="scales"){
  line(0,-r*.58,0,r*.5);line(-r*.48,-r*.28,r*.48,-r*.28);line(-r*.65,r*.52,r*.65,r*.52);
  line(-r*.48,-r*.28,-r*.68,r*.2);line(-r*.48,-r*.28,-r*.28,r*.2);line(r*.48,-r*.28,r*.28,r*.2);line(r*.48,-r*.28,r*.68,r*.2);
  ctx.beginPath();ctx.arc(-r*.48,r*.22,r*.2,0,Math.PI);ctx.stroke();ctx.beginPath();ctx.arc(r*.48,r*.22,r*.2,0,Math.PI);ctx.stroke();
 }else if(type==="train"){
  ctx.strokeRect(-r*.48,-r*.58,r*.96,r*1.05);ctx.strokeRect(-r*.3,-r*.38,r*.6,r*.35);ctx.beginPath();ctx.arc(-r*.25,r*.56,r*.1,0,Math.PI*2);ctx.arc(r*.25,r*.56,r*.1,0,Math.PI*2);ctx.stroke();
 }else if(type==="chat"){
  ctx.beginPath();ctx.moveTo(-r*.55,-r*.4);ctx.quadraticCurveTo(-r*.55,-r*.58,-r*.3,-r*.58);ctx.lineTo(r*.4,-r*.58);ctx.quadraticCurveTo(r*.58,-r*.58,r*.58,-r*.35);ctx.lineTo(r*.58,r*.22);ctx.quadraticCurveTo(r*.58,r*.4,r*.35,r*.4);ctx.lineTo(-r*.15,r*.4);ctx.lineTo(-r*.48,r*.68);ctx.lineTo(-r*.4,r*.4);ctx.quadraticCurveTo(-r*.55,r*.35,-r*.55,r*.15);ctx.closePath();ctx.stroke();line(-r*.3,-r*.08,r*.3,-r*.08);
 }else{
  line(-r*.5,-r*.3,r*.5,-r*.3);line(-r*.5,0,r*.5,0);line(-r*.5,r*.3,r*.25,r*.3);
 }
 ctx.restore();
}
function panelTexture(node){
 const canvas=document.createElement("canvas");canvas.width=512;canvas.height=300;
 const ctx=canvas.getContext("2d");
 const kind=node.kind,accent="#"+(colors[kind]||0x79d9ed).toString(16).padStart(6,"0");
 const grad=ctx.createLinearGradient(0,0,512,300);grad.addColorStop(0,"#1a3451");grad.addColorStop(.55,"#0c1b30");grad.addColorStop(1,"#050b16");
 ctx.fillStyle=grad;ctx.fillRect(0,0,512,300);
 ctx.strokeStyle=accent;ctx.lineWidth=4;ctx.strokeRect(2,2,508,296);
 ctx.fillStyle=accent;ctx.globalAlpha=.08;ctx.fillRect(12,12,488,276);ctx.globalAlpha=1;
 ctx.fillStyle=accent;ctx.beginPath();ctx.arc(76,150,48,0,Math.PI*2);ctx.fill();
 if(kind==="WEBSITE"){
  const initials=(node.name||"W").split(/\s+/).map(w=>w[0]).slice(0,2).join("").toUpperCase();
  ctx.fillStyle="#061020";ctx.font="bold 43px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(initials,76,150);
 }else drawIcon(ctx,node,76,150,70,accent);
 ctx.textAlign="left";ctx.textBaseline="alphabetic";
 ctx.fillStyle="#93abc8";ctx.font="bold 12px system-ui";ctx.fillText(kind,145,88);
 ctx.fillStyle="#f4f8ff";ctx.font="700 24px system-ui";
 const title=String(node.name||"").slice(0,70);
 ctx.fillText(title.length>28?title.slice(0,27)+"…":title,145,132);
 let subtitle="";
 if(kind==="PAGE")subtitle=node.url||"";
 else if(kind==="PARAGRAPH")subtitle=node.desc||"";
 if(subtitle){
  ctx.fillStyle="#a8bbd2";ctx.font=kind==="PARAGRAPH"?"12px system-ui":"13px system-ui";
  if(kind==="PARAGRAPH"||kind==="SECTION")wrapCanvasText(ctx,subtitle,145,164,330,19);
  else ctx.fillText(subtitle.slice(0,48),145,166);
 }
 ctx.fillStyle=accent;ctx.fillRect(145,224,Math.min(170,24+(node.children?.length||0)*9),3);
 ctx.fillStyle="#748ba7";ctx.font="10px system-ui";ctx.fillText("INFOMESH",145,230);
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=2;return tex;
}
function wrapCanvasText(ctx,text,x,y,maxWidth,lineHeight){const words=String(text||"").split(/\s+/);let line="";for(const word of words){const test=line?line+" "+word:word;if(ctx.measureText(test).width>maxWidth&&line){ctx.fillText(line,x,y);line=word;y+=lineHeight}else line=test}ctx.fillText(line,x,y)}
function roundedShape(w,h,r){const s=new THREE.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);return s}
function cardDimensions(kind){
 return {CATEGORY:[5.8,3.25],SUBCATEGORY:[4.8,2.7],WEBSITE:[4.25,2.4],PAGE:[3.65,2.05],SECTION:[3.15,1.78],PARAGRAPH:[2.8,1.58]}[kind]||[3.1,1.8];
}
function makeIconOrb(node){
 const group=new THREE.Group(),radius=node.kind==="CATEGORY"?.92:node.kind==="SUBCATEGORY"?.68:.48,accent=colors[node.kind]||0x8b9cff;
 group.add(new THREE.Mesh(new THREE.SphereGeometry(radius,24,18),new THREE.MeshStandardMaterial({color:0x101c36,metalness:.42,roughness:.24,emissive:accent,emissiveIntensity:.32})));
 group.add(new THREE.Mesh(new THREE.SphereGeometry(radius*1.22,20,14),new THREE.MeshBasicMaterial({color:accent,transparent:true,opacity:.09,side:THREE.BackSide,depthWrite:false})));
 const orbit=new THREE.Mesh(new THREE.TorusGeometry(radius*1.48,.012,6,56),new THREE.MeshBasicMaterial({color:accent,transparent:true,opacity:.62}));orbit.rotation.set(.72,.18,.34);group.add(orbit);
 const canvas=document.createElement("canvas");canvas.width=256;canvas.height=256;
 const ctx=canvas.getContext("2d");
 if(node.kind==="WEBSITE"){
  const initials=(node.name||"W").split(/\\s+/).map(part=>part[0]).slice(0,2).join("").toUpperCase();
  const grad=ctx.createLinearGradient(28,28,228,228);grad.addColorStop(0,"#"+accent.toString(16).padStart(6,"0"));grad.addColorStop(1,"#172846");
  ctx.fillStyle=grad;ctx.beginPath();ctx.arc(128,128,104,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle="rgba(255,255,255,.72)";ctx.lineWidth=5;ctx.stroke();
  ctx.fillStyle="#ffffff";ctx.font="800 88px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(initials,128,132);
 }else drawIcon(ctx,node,128,128,150,"#"+accent.toString(16).padStart(6,"0"));
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
 const icon=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));
 icon.scale.set(radius*1.45,radius*1.45,1);icon.position.z=radius*.82;group.add(icon);
 const label=makeLabel(node.name,0xeaf4ff);label.position.set(0,-radius-.55,0);label.scale.multiplyScalar(node.kind==="CATEGORY"?1.18:node.kind==="SUBCATEGORY"?.92:.82);group.add(label);
 group.userData.nodeId=node.id;return group;
}
function makeInfoCard(node){
 // Every navigable object is a named 3D panel. The starfield is background only.
 const [w,h]=cardDimensions(node.kind),group=new THREE.Group(),texture=panelTexture(node);
 const accent=colors[node.kind]||0x79d9ed;
 const backing=new THREE.Mesh(new THREE.BoxGeometry(w,h,.22),new THREE.MeshStandardMaterial({color:0x10243a,metalness:.38,roughness:.34,emissive:accent,emissiveIntensity:.035}));
 group.add(backing);
 const edge=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w+.08,h+.08,.24)),new THREE.LineBasicMaterial({color:accent,transparent:true,opacity:.8}));
 group.add(edge);
 const material=new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide,toneMapped:false});
 const front=new THREE.Mesh(new THREE.PlaneGeometry(w-.06,h-.06),material);front.position.z=.116;group.add(front);
 const back=new THREE.Mesh(new THREE.PlaneGeometry(w-.06,h-.06),material);back.position.z=-.116;back.rotation.y=Math.PI;group.add(back);
 group.userData.nodeId=node.id;return group;
}
function makeUrlPlaque(node){
 const canvas=document.createElement("canvas");canvas.width=768;canvas.height=128;
 const ctx=canvas.getContext("2d");ctx.fillStyle="#071426";ctx.fillRect(0,0,768,128);
 ctx.strokeStyle="#a58cff";ctx.lineWidth=4;ctx.strokeRect(2,2,764,124);
 ctx.fillStyle="#bbaaff";ctx.font="bold 20px system-ui";ctx.fillText("WEBSITE ADDRESS",22,38);
 ctx.fillStyle="#f2f6ff";ctx.font="22px system-ui";ctx.fillText(String(node.url||"").slice(0,62),22,82);
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(5.1,.85),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide,toneMapped:false}));
 mesh.position.copy(positionFor(node)).add(new THREE.Vector3(0,-1.35,.2));return mesh;
}
function positionFor(node){
 if(!node.parent)return new THREE.Vector3(0,0,0);
 const siblings=node.parent.children||[];
 const i=Number.isInteger(node._slotIndex)?node._slotIndex:Math.max(0,siblings.indexOf(node));
 const count=Number.isInteger(node._slotCount)?node._slotCount:Math.max(1,siblings.length);
 if(node.kind==="CATEGORY"&&node.parent.kind==="ROOT"){
  const [x,y,z]=galaxyPosition(i);
  return new THREE.Vector3(x,y,z);
 }
 const base=positionFor(node.parent);
 let forward=node.parent._navForward?.clone();
 if(!forward||forward.lengthSq()<1e-8)forward=base.clone().normalize();
 if(forward.lengthSq()<1e-8)forward.set(0,0,1);
 forward.normalize();
 const reference=Math.abs(forward.y)>.92?new THREE.Vector3(0,0,1):new THREE.Vector3(0,1,0);
 const right=new THREE.Vector3().crossVectors(forward,reference).normalize();
 const up=new THREE.Vector3().crossVectors(right,forward).normalize();
 const offset=childOffset(node.kind,i,count);
 return base.addScaledVector(forward,offset.depth)
  .addScaledVector(right,offset.right)
  .addScaledVector(up,offset.up);
}
function disposeObject(id){
 const item=objects.get(id);if(!item)return;
 rootGroup.remove(item.mesh);
 item.mesh.traverse(child=>{if(child.geometry)child.geometry.dispose();if(child.material){const mats=Array.isArray(child.material)?child.material:[child.material];mats.forEach(m=>{if(m.map)m.map.dispose();m.dispose()})}});
 objects.delete(id);visible.delete(id);
 const plaque=urlPlaques.get(id);if(plaque){rootGroup.remove(plaque);plaque.geometry.dispose();plaque.material.map?.dispose();plaque.material.dispose();urlPlaques.delete(id)}
}
let loadingBranch=false;
async function fetchLayer(node,offset=0){
 const endpoint=node.kind==="ROOT"?"/api/roots?limit=32&offset="+offset:"/api/children?parent_id="+encodeURIComponent(node.id)+"&limit=32&offset="+offset;
 const response=await fetch(apiBase+endpoint,{headers:{accept:"application/json"}});
 if(!response.ok)throw new Error("Layer request failed ("+response.status+")");
 const data=await response.json();node.has_more=Boolean(data.has_more);
 node.nextOffset=Number.isFinite(data.next_offset)?data.next_offset:offset+(data.children||[]).length;
 return (data.children||[]).map(row=>({
  id:row.id,name:row.label,kind:String(row.node_type||"").toUpperCase(),
  url:row.canonical_url||"",desc:row.description||"",children:[],
  has_children:Boolean(row.has_children),apiLoaded:false
 }));
}
async function fetchMoreChildren(node){
 if(!node.has_more||node.loadingMore)return;
 node.loadingMore=true;
 try{
  let more;
  if(apiBase)more=await fetchLayer(node,node.nextOffset??(node.children||[]).length);
  else{
   const offset=node.nextOffset??(node.children||[]).length,rows=(node._siteRows||[]).slice(offset,offset+32);
   more=rows.map((row,index)=>{const [, ,id,name,url]=row.split("|");return {id,name,kind:"WEBSITE",url,children:[],_slotIndex:offset+index,_slotCount:node._siteRows.length}});
   node.nextOffset=offset+rows.length;node.has_more=node.nextOffset<node._siteRows.length;
  }
  const known=new Set((node.children||[]).map(child=>child.id));
  const fresh=more.filter(child=>!known.has(child.id));
  node.children=node.children||[];node.children.push(...fresh);
  if(activeNode===node){
   fresh.forEach(child=>{registerNode(child,node);addNode(child,1)});
   el("#count").textContent=objects.size+" ACTIVE PANELS · "+node.children.length+" IN THIS LAYER";
   if(fresh.length)el("#status").textContent="NEW REGION DISCOVERED · "+fresh.length+" MORE NODES";
  }
 }catch(error){el("#status").textContent="MORE REGIONS COULD NOT LOAD · "+(error?.message||"RETRY BY ZOOMING")}
 finally{node.loadingMore=false}
}
async function setActive(node){
 if(loadingBranch)return;
 loadingBranch=true;
 try{
  // Every layer inherits the direction the user is travelling through the map.
  // Children are then arranged ahead of that focus, not on an unreachable sphere.
  if(node!==tree){
   if(node.parent?._navForward)node._navForward=node.parent._navForward.clone();
   else node._navForward=new THREE.Vector3(...navigationDirection(camera.position,controls.target));
   if(node._navForward.lengthSq()<1e-8)node._navForward.set(0,0,1);
   node._navForward.normalize();
  }
  if(apiBase&&!node.apiLoaded&&(node.kind==="ROOT"||node.kind==="WEBSITE"||node.kind==="PAGE"||node.has_children!==false)){
   el("#status").textContent="LOADING · "+node.name.toUpperCase();
   node.children=await fetchLayer(node);node.apiLoaded=true;
  }else if(!apiBase&&node._siteRows&&!node._sitesLoaded){
   const rows=node._siteRows;
   node.children=node.children||[];
   const known=new Set(node.children.map(child=>child.id));
   rows.slice(0,32).forEach((row,index)=>{
    const [, ,id,name,url]=row.split("|");
    if(!known.has(id))node.children.push({id,name,kind:"WEBSITE",url,children:[],_slotIndex:index,_slotCount:rows.length});
   });
   node.nextOffset=Math.min(32,rows.length);node.has_more=node.nextOffset<rows.length;
   node._sitesLoaded=true;
  }
  const path=[];for(let p=node;p;p=p.parent)path.unshift(p);
  for(let i=0;i<path.length;i++)registerNode(path[i],i?path[i-1]:null);
  const rootCategories=tree.children||[];
  rootCategories.forEach(category=>{
   registerNode(category,tree);
   // Face each region toward the viewer's approach vector so off-axis panels do not disappear edge-on.
   const direction=positionFor(category).clone().sub(camera.position);
   if(direction.lengthSq()<1e-8)direction.set(0,0,-1);
   category._navForward=direction.normalize();
  });
  const keep=new Set(rootCategories.map(category=>category.id));
  path.slice(-2).filter(n=>n.kind!=="ROOT").forEach(n=>keep.add(n.id));
  const children=node.children||[];
  children.forEach(child=>{registerNode(child,node);keep.add(child.id)});
  // Keep the next topic layer visible at a small, distance-scaled size.
  // This makes the universe feel continuous instead of appearing only after a layer switch.
  const previews=[];
  if(node===tree){
   for(const category of rootCategories){
    for(const sub of (category.children||[]).slice(0,24)){
     registerNode(sub,category);keep.add(sub.id);previews.push(sub);
    }
   }
  }else if(node.kind==="CATEGORY"){
   for(const sub of children){
    const sites=sub._siteRows||[];
    sites.slice(0,12).forEach((row,index)=>{
     const [, ,id,name,url]=row.split("|");
     const site={id,name,kind:"WEBSITE",url,children:[],_slotIndex:index,_slotCount:sites.length};
     registerNode(site,sub);keep.add(site.id);previews.push(site);
    });
    for(const site of (sub.children||[]).slice(0,12)){
     registerNode(site,sub);keep.add(site.id);previews.push(site);
    }
   }
  }
  for(const id of [...objects.keys()])if(!keep.has(id))disposeObject(id);
  for(const id of [...records.keys()])if(!keep.has(id))records.delete(id);
  rootCategories.forEach(category=>addNode(category,node===tree?1:(path.includes(category)?1:.48)));
  path.slice(-2).filter(n=>n.kind!=="ROOT").forEach(n=>addNode(n,1));
  children.forEach(child=>addNode(child,1));
  previews.forEach(preview=>addNode(preview,.24));
  activeNode=node;
  node._enteredAtDistance=controls.getDistance();
  expanded.clear();expanded.add(node.id);
  if(node.kind==="WEBSITE"&&node.url&&!urlPlaques.has(node.id)){
   const plaque=makeUrlPlaque(node);rootGroup.add(plaque);urlPlaques.set(node.id,plaque);
  }
  el("#count").textContent=objects.size+" ACTIVE PANELS · "+children.length+" IN THIS LAYER";
  if(!apiBase&&node.kind==="WEBSITE"&&!children.length)el("#status").textContent="WEBSITE ADDRESS READY · LIVE PAGE INDEX NOT CONNECTED";
  if(apiBase&&node.has_more)el("#status").textContent="MORE RESULTS AVAILABLE · ZOOM INTO A TOPIC";
 }catch(error){
  console.error("INFOMESH layer load failed",error);
  el("#status").textContent="COULD NOT LOAD THIS LAYER · "+(error?.message||"TRY AGAIN");
 }finally{loadingBranch=false}
}
function addWebsiteFavicon(group,node){
 if(node.kind!=="WEBSITE"||!node.url)return;
 let host;
 try{host=new URL(node.url).hostname}catch{return}
 const loader=new THREE.TextureLoader();
 loader.setCrossOrigin("anonymous");
 loader.load("https://www.google.com/s2/favicons?domain="+encodeURIComponent(host)+"&sz=128",texture=>{
  if(objects.get(node.id)?.mesh!==group){texture.dispose();return}
  texture.colorSpace=THREE.SRGBColorSpace;
  const icon=new THREE.Mesh(
   new THREE.PlaneGeometry(.82,.82),
   new THREE.MeshBasicMaterial({map:texture,transparent:true,side:THREE.DoubleSide,depthWrite:false})
  );
  icon.position.set(-cardDimensions("WEBSITE")[0]*.31,0,.145);
  group.add(icon);
 },undefined,()=>{});
}
function addNode(node,lodScale=1){
 if(objects.has(node.id)){
  objects.get(node.id).mesh.scale.setScalar(lodScale);
  return;
 }
 const p=positionFor(node),mesh=makeInfoCard(node);
 mesh.scale.setScalar(lodScale);
 mesh.position.copy(p);
 // Keep floating panels broadside to the direction of travel, not edge-on.
 const forward=node._navForward?.clone()||p.clone().sub(camera.position).normalize();
 if(forward.lengthSq()>1e-8)mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),forward.normalize().negate());
 mesh.userData.nodeId=node.id;rootGroup.add(mesh);
 objects.set(node.id,{mesh,label:null});visible.add(node.id);
 addWebsiteFavicon(mesh,node);
}
const urlPlaques=new Map();
const enterDistance=ENTER_DISTANCE;
const exitDistance={CATEGORY:34,SUBCATEGORY:26,WEBSITE:20,PAGE:15,SECTION:11,PARAGRAPH:8};
function autoExplore(now){
 if(loadingBranch||travel||now-lastAutoExplore<75)return;lastAutoExplore=now;
 // Panning across the galaxy is allowed at every depth. Only run the
 // zoom-out transition when the camera is still centred on the active node.
 const focusGap=controls.target.distanceTo(positionFor(activeNode));
 const focusedOnActive=focusGap<=Math.max(18,(activeNode.depth||0)*3);
 const moreBase={ROOT:30,CATEGORY:12,SUBCATEGORY:7,WEBSITE:4.5,PAGE:3.2,SECTION:2.3}[activeNode.kind]||0;
 const loadedPages=Math.floor((activeNode.nextOffset||0)/32);
 const moreThreshold=moreBase/Math.pow(1.55,loadedPages);
 if(activeNode.has_more&&moreThreshold>0&&controls.getDistance()<moreThreshold)void fetchMoreChildren(activeNode);
 const enteredAt=activeNode._enteredAtDistance??(activeNode.kind==="ROOT"?118:Infinity);
 // Entering a layer does not reset camera zoom. Only return to its parent
 // after the user deliberately zooms back out past the distance they entered at.
 if(activeNode!==tree&&focusedOnActive&&controls.getDistance()>Math.max(exitDistance[activeNode.kind]||0,enteredAt*1.42)){
  const parent=activeNode.parent;
  if(parent){
   void setActive(parent).then(()=>{
    if(activeNode===parent){
     beginTravel(parent);
     el("#status").textContent="MOVING OUT TO · "+parent.name.toUpperCase();
    }
   });
   return;
  }
 }
 let candidate=null,best=Infinity;
 for(const node of activeNode.children||[]){
  const limit=enterDistance[node.kind]||0;
  const destination=positionFor(node);
  const targetGap=controls.target.distanceTo(destination);
  const zoomLimit=activeNode.kind==="ROOT"?90:(exitDistance[activeNode.kind]||30);
  // Zoom-to-cursor moves the exploration target towards the panel. Measure
  // that target, not camera-to-panel distance (the panel is ahead of the lens).
  if(isZoomReady(targetGap,node.kind)&&controls.getDistance()<zoomLimit&&targetGap<best){candidate=node;best=targetGap}
 }
 if(candidate){
  void setActive(candidate).then(()=>{
   if(activeNode===candidate){
    // Translate the camera with the moving focus. Re-aiming the target alone
    // makes OrbitControls spin around an old, fixed point and feels like a turntable.
    beginTravel(candidate);
    el("#status").textContent="MOVING INTO · "+candidate.name.toUpperCase();
   }
  });
 }
}
function beginTravel(node){
 const nextTarget=positionFor(node),shift=nextTarget.clone().sub(controls.target);
 travel={fromCamera:camera.position.clone(),toCamera:camera.position.clone().add(shift),fromTarget:controls.target.clone(),toTarget:nextTarget.clone(),started:performance.now(),duration:620,node};
 controls.enabled=false;
}
function updateTravel(now){
 if(!travel)return;
 const t=Math.min(1,(now-travel.started)/travel.duration),e=t*t*(3-2*t);
 camera.position.lerpVectors(travel.fromCamera,travel.toCamera,e);
 controls.target.lerpVectors(travel.fromTarget,travel.toTarget,e);
 if(t>=1){const node=travel.node;travel=null;controls.enabled=true;controls.update();el("#status").textContent="EXPLORING · "+node.name.toUpperCase()}
}
function focus(node){if(!node)return;selected=node.id;reveal(node);const p=positionFor(node);controls.target.copy(p);const direction=camera.position.clone().sub(controls.target).normalize();if(direction.lengthSq()<.1)direction.set(0,0,1);camera.position.copy(p.clone().add(direction.multiplyScalar(Math.max(5,7-node.depth*.35))));controls.update();updateDetails(node);el("#details-panel").classList.add("open");el("#details-toggle").setAttribute("aria-expanded","true");highlight()}
function drawCrossLinks(){for(const n of records.values()){if(!visible.has(n.id)||!n.related)continue;for(const id of n.related){if(!visible.has(id)||!records.has(id))continue;const key=[n.id,id].sort().join("::");if(crossEdges.has(key))continue;const a=positionFor(n),b=positionFor(records.get(id));const curve=new THREE.QuadraticBezierCurve3(a,a.clone().lerp(b,.5).add(new THREE.Vector3(0,2.4,0)),b);const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(24)),new THREE.LineDashedMaterial({color:0x527ba8,dashSize:.35,gapSize:.22,transparent:true,opacity:.55}));line.computeLineDistances();rootGroup.add(line);crossEdges.add(key)}}}
function highlight(){objects.forEach((o,id)=>{const active=id===selected;if(o.mesh.material?.emissiveIntensity!==undefined)o.mesh.material.emissiveIntensity=active?.8:.32;o.mesh.scale.setScalar(active?1.08:1)})}
function updateDetails(n){const parent=n.parent?'<p class="crumb">IN '+n.parent.name+'</p>':"";const url=n.url?'<p><a style="color:#5bd8ed" target="_blank" rel="noopener" href="'+n.url+'">Open original website/page ↗</a></p>':"";const desc=n.desc||({CATEGORY:"A major region of the public internet.",SUBCATEGORY:"A smaller subject area. Open it to discover websites.",WEBSITE:"A public website. Open it to explore its pages.",PAGE:"A page within this website. Open it to see sections.",SECTION:"A section within a page. Open it to see paragraph-level content.",PARAGRAPH:"A small text fragment. Real captured text and evidence will be shown when indexing is connected."}[n.kind]||"The top level of the map.");el("#detail").innerHTML='<div class="kind">'+n.kind+' · '+n.id+'</div>'+parent+'<h2>'+n.name+'</h2><p>'+desc+'</p>'+url+'<div class="connections"><small>'+(n.children?.length? "OPEN "+n.children.length+" CHILD NODES":"END OF CURRENT SAMPLE BRANCH")+'</small><div id="links"></div></div>';const box=el("#links");(n.children||[]).forEach(child=>{const b=document.createElement("button");b.textContent="↘  "+child.name+"  ·  "+child.kind;b.addEventListener("click",()=>focus(child));box.append(b)});if(n.parent){const b=document.createElement("button");b.textContent="↑  Back to "+n.parent.name;b.addEventListener("click",()=>focus(n.parent));box.append(b)}}
function renderCategories(){const nav=el("#categories");nav.innerHTML="";(tree.children||[]).forEach(n=>{const b=document.createElement("button");b.className="category"+(n.id===selected?" active":"");b.textContent="◈  "+n.name;b.addEventListener("click",()=>focus(n));nav.append(b)})}
function addUniverseStars(){
 // A genuinely large galaxy: a navigable near disk plus distant spiral arms.
 const count=16000,positions=new Float32Array(count*3);
 for(let i=0;i<11000;i++){
  const arm=i%5,t=Math.random(),angle=arm*Math.PI*2/5+t*7.1+(Math.random()-.5)*.48,r=70+t*2050;
  positions[i*3]=Math.cos(angle)*r+(Math.random()-.5)*(8+t*22);
  positions[i*3+1]=(Math.random()-.5)*(5+t*34);
  positions[i*3+2]=Math.sin(angle)*r+(Math.random()-.5)*(8+t*22);
 }
 for(let i=11000;i<count;i++){
  const a=Math.random()*Math.PI*2,r=55+Math.random()*2250;
  positions[i*3]=Math.cos(a)*r;
  positions[i*3+1]=(Math.random()-.5)*(12+Math.random()*38);
  positions[i*3+2]=Math.sin(a)*r;
 }
 const geometry=new THREE.BufferGeometry();geometry.setAttribute("position",new THREE.BufferAttribute(positions,3));
 const stars=new THREE.Points(geometry,new THREE.PointsMaterial({color:0xc5dcff,size:1.8,sizeAttenuation:false,transparent:true,opacity:.9,depthWrite:false}));
 stars.frustumCulled=false;scene.add(stars);
 // Distant arms sit well beyond the central map but remain within camera range.
 const far=new Float32Array(7200*3);
 for(let i=0;i<7200;i++){
  const arm=i%5,t=Math.random(),angle=arm*Math.PI*2/5+t*5.3+(Math.random()-.5)*.42,r=1050+t*3150;
  far[i*3]=Math.cos(angle)*r+(Math.random()-.5)*24;
  far[i*3+1]=(Math.random()-.5)*(18+t*55);
  far[i*3+2]=Math.sin(angle)*r+(Math.random()-.5)*24;
 }
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(far,3));
 const distant=new THREE.Points(g,new THREE.PointsMaterial({color:0x788dff,size:2.2,sizeAttenuation:false,transparent:true,opacity:.72,depthWrite:false}));
 distant.frustumCulled=false;scene.add(distant);
}
function init(){
 scene=new THREE.Scene();scene.background=new THREE.Color(0x010208);
 camera=new THREE.PerspectiveCamera(58,1,.1,12000);camera.position.set(0,0,118);
 renderer=new THREE.WebGLRenderer({alpha:true,antialias:false,powerPreference:"low-power"});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 el("#three").append(renderer.domElement);
 addUniverseStars();
 scene.add(new THREE.AmbientLight(0xaac9ed,1.25));
 const light=new THREE.PointLight(0x5bd8ed,55,90);light.position.set(4,8,12);scene.add(light);
 const fill=new THREE.PointLight(0x5b79ff,22,80);fill.position.set(-12,-6,-8);scene.add(fill);
 rootGroup=new THREE.Group();scene.add(rootGroup);
 controls=new OrbitControls(camera,renderer.domElement);
 controls.enableDamping=true;controls.dampingFactor=.085;controls.enablePan=true;controls.screenSpacePanning=true;
 controls.minDistance=.65;controls.maxDistance=5200;controls.rotateSpeed=.62;controls.panSpeed=1.0;controls.zoomSpeed=1.12;controls.zoomToCursor=true;
 controls.touches.ONE=THREE.TOUCH.ROTATE;controls.touches.TWO=THREE.TOUCH.DOLLY_PAN;
 const resize=()=>{const host=el("#three"),w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)};
 if("ResizeObserver" in window)new ResizeObserver(resize).observe(el("#three"));else window.addEventListener("resize",resize);
 resize();
 let lastFrame=performance.now();
 renderer.setAnimationLoop(()=>{
  const now=performance.now();updateTravel(now);controls.update();
  if(now-lastFrame>75){autoExplore(now);lastFrame=now}
  renderer.render(scene,camera);
 });
}
function search(){const q=el("#search").value.trim().toLowerCase(),panel=el("#search-results");if(!q){panel.hidden=true;return}const matches=[...records.values()].filter(x=>(x.name+" "+x.kind+" "+(x.desc||"")).toLowerCase().includes(q)).slice(0,10);panel.innerHTML="";panel.hidden=false;if(!matches.length){panel.innerHTML="<p class=\"empty-result\">No match in the current seed map. Live indexing is the next stage.</p>";return}for(const n of matches){const b=document.createElement("button");b.className="search-result";b.innerHTML="<span>"+n.name+"</span><small>"+n.kind+"</small>";b.addEventListener("click",()=>{let p=n.parent;while(p){reveal(p);p=p.parent}focus(n);panel.hidden=true;el("#search").blur()});panel.append(b)}}
async function start(){
 try{
  if(!apiBase){
   el("#status").textContent="LOADING 10,000 PUBLIC WEB DOMAINS · CLASSIFYING TOPICS";
   const count=await loadDomainCatalogue();
   el("#status").textContent=count.toLocaleString()+" WEBSITES MAPPED · ZOOM INTO A REGION";
  }
  init();
  await setActive(tree);
  tree._enteredAtDistance=controls.getDistance();
  if(!apiBase)el("#status").textContent="10,000 WEBSITES · ZOOM INTO A REGION";
 }catch(error){
  console.error("INFOMESH startup failed",error);
  const status=el("#status");if(status)status.textContent="3D MAP COULD NOT START · "+(error?.message||"RELOAD TO RETRY");
 }
}
start();
