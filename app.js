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


/* Generated catalogue: all entries use one shared page/section/text template.
   These are seed destinations, not claims that their contents have been crawled. */
const catalogueRows = `
Technology & Computing|Developer platforms|github|GitHub|https://github.com/
Technology & Computing|Developer platforms|gitlab|GitLab|https://about.gitlab.com/
Technology & Computing|Developer platforms|stackoverflow|Stack Overflow|https://stackoverflow.com/
Technology & Computing|Developer platforms|codepen|CodePen|https://codepen.io/
Technology & Computing|Developer platforms|replit|Replit|https://replit.com/
Technology & Computing|Developer platforms|vercel|Vercel|https://vercel.com/
Technology & Computing|Developer platforms|cloudflare|Cloudflare|https://www.cloudflare.com/
Technology & Computing|Developer platforms|netlify|Netlify|https://www.netlify.com/
Technology & Computing|Software & devices|microsoft|Microsoft|https://www.microsoft.com/
Technology & Computing|Software & devices|apple|Apple|https://www.apple.com/
Technology & Computing|Software & devices|google|Google|https://www.google.com/
Technology & Computing|Software & devices|mozilla|Mozilla|https://www.mozilla.org/
Technology & Computing|Software & devices|linux|Linux|https://www.linux.org/
Technology & Computing|Software & devices|android|Android|https://www.android.com/
Technology & Computing|Software & devices|python|Python|https://www.python.org/
Technology & Computing|Software & devices|nodejs|Node.js|https://nodejs.org/
Technology & Computing|AI & research|huggingface|Hugging Face|https://huggingface.co/
Technology & Computing|AI & research|kaggle|Kaggle|https://www.kaggle.com/
Technology & Computing|AI & research|pytorch|PyTorch|https://pytorch.org/
Technology & Computing|AI & research|tensorflow|TensorFlow|https://www.tensorflow.org/
Technology & Computing|AI & research|openai|OpenAI|https://openai.com/
Technology & Computing|AI & research|arxiv|arXiv|https://arxiv.org/
Science & Nature|Space & astronomy|esa|European Space Agency|https://www.esa.int/
Science & Nature|Space & astronomy|spacex|SpaceX|https://www.spacex.com/
Science & Nature|Space & astronomy|noaa|NOAA|https://www.noaa.gov/
Science & Nature|Space & astronomy|eso|European Southern Observatory|https://www.eso.org/
Science & Nature|Space & astronomy|jpl|NASA Jet Propulsion Laboratory|https://www.jpl.nasa.gov/
Science & Nature|Research & science|nature|Nature|https://www.nature.com/
Science & Nature|Research & science|science-mag|Science|https://www.science.org/
Science & Nature|Research & science|newscientist|New Scientist|https://www.newscientist.com/
Science & Nature|Research & science|scientificamerican|Scientific American|https://www.scientificamerican.com/
Science & Nature|Research & science|royalsociety|The Royal Society|https://royalsociety.org/
Education & Learning|Universities|mit|MIT|https://www.mit.edu/
Education & Learning|Universities|harvard|Harvard University|https://www.harvard.edu/
Education & Learning|Universities|oxford|University of Oxford|https://www.ox.ac.uk/
Education & Learning|Universities|cambridge|University of Cambridge|https://www.cam.ac.uk/
Education & Learning|Universities|ucl|UCL|https://www.ucl.ac.uk/
Education & Learning|Universities|stanford|Stanford University|https://www.stanford.edu/
Education & Learning|Courses & learning|coursera|Coursera|https://www.coursera.org/
Education & Learning|Courses & learning|edx|edX|https://www.edx.org/
Education & Learning|Courses & learning|futurelearn|FutureLearn|https://www.futurelearn.com/
Education & Learning|Courses & learning|openlearn|OpenLearn|https://www.open.edu/openlearn/
Education & Learning|Courses & learning|teded|TED-Ed|https://ed.ted.com/
Education & Learning|Courses & learning|brilliant|Brilliant|https://brilliant.org/
Reference & Knowledge|Reference libraries|britannica|Encyclopaedia Britannica|https://www.britannica.com/
Reference & Knowledge|Reference libraries|wikimedia|Wikimedia Commons|https://commons.wikimedia.org/
Reference & Knowledge|Reference libraries|wikidata|Wikidata|https://www.wikidata.org/
Reference & Knowledge|Reference libraries|archive|Internet Archive|https://archive.org/
Reference & Knowledge|Reference libraries|dictionary|Merriam-Webster|https://www.merriam-webster.com/
Reference & Knowledge|Reference libraries|oed|Oxford Reference|https://www.oxfordreference.com/
News & Media|International news|guardian|The Guardian|https://www.theguardian.com/
News & Media|International news|apnews|Associated Press|https://apnews.com/
News & Media|International news|aljazeera|Al Jazeera|https://www.aljazeera.com/
News & Media|International news|dw|DW|https://www.dw.com/
News & Media|International news|france24|France 24|https://www.france24.com/
News & Media|International news|npr|NPR|https://www.npr.org/
News & Media|International news|pbs|PBS|https://www.pbs.org/
News & Media|Technology news|techcrunch|TechCrunch|https://techcrunch.com/
News & Media|Technology news|theverge|The Verge|https://www.theverge.com/
News & Media|Technology news|wired|WIRED|https://www.wired.com/
News & Media|Technology news|arstechnica|Ars Technica|https://arstechnica.com/
Business & Economy|Finance & markets|ft|Financial Times|https://www.ft.com/
Business & Economy|Finance & markets|bloomberg|Bloomberg|https://www.bloomberg.com/
Business & Economy|Finance & markets|cnbc|CNBC|https://www.cnbc.com/
Business & Economy|Finance & markets|federalreserve|Federal Reserve|https://www.federalreserve.gov/
Business & Economy|Finance & markets|imf|International Monetary Fund|https://www.imf.org/
Business & Economy|Finance & markets|oecd|OECD|https://www.oecd.org/
Business & Economy|Business & commerce|forbes|Forbes|https://www.forbes.com/
Business & Economy|Business & commerce|hbr|Harvard Business Review|https://hbr.org/
Business & Economy|Business & commerce|shopify|Shopify|https://www.shopify.com/
Business & Economy|Business & commerce|stripe|Stripe|https://stripe.com/
Government & Society|Public institutions|parliament|UK Parliament|https://www.parliament.uk/
Government & Society|Public institutions|europa|European Union|https://european-union.europa.eu/
Government & Society|Public institutions|usa-gov|USA.gov|https://www.usa.gov/
Government & Society|Public institutions|congress|U.S. Congress|https://www.congress.gov/
Government & Society|Public institutions|data-gov|Data.gov|https://www.data.gov/
Government & Society|International organisations|unicef|UNICEF|https://www.unicef.org/
Government & Society|International organisations|unesco|UNESCO|https://www.unesco.org/
Government & Society|International organisations|wto|World Trade Organization|https://www.wto.org/
Government & Society|International organisations|unhcr|UNHCR|https://www.unhcr.org/
Health & Medicine|Medical knowledge|medline|MedlinePlus|https://medlineplus.gov/
Health & Medicine|Medical knowledge|mayoclinic|Mayo Clinic|https://www.mayoclinic.org/
Health & Medicine|Medical knowledge|clevelandclinic|Cleveland Clinic|https://my.clevelandclinic.org/
Health & Medicine|Medical knowledge|pubmed|PubMed|https://pubmed.ncbi.nlm.nih.gov/
Health & Medicine|Medical knowledge|cochrane|Cochrane|https://www.cochrane.org/
Geography & Environment|Maps & geographic data|openstreetmap|OpenStreetMap|https://www.openstreetmap.org/
Geography & Environment|Maps & geographic data|nationalgeographic|National Geographic|https://www.nationalgeographic.com/
Geography & Environment|Maps & geographic data|usgs|USGS|https://www.usgs.gov/
Geography & Environment|Maps & geographic data|ordnancesurvey|Ordnance Survey|https://www.ordnancesurvey.co.uk/
Geography & Environment|Climate & conservation|ipcc|IPCC|https://www.ipcc.ch/
Geography & Environment|Climate & conservation|wwf|WWF|https://www.worldwildlife.org/
Geography & Environment|Climate & conservation|iucn|IUCN|https://www.iucn.org/
Geography & Environment|Climate & conservation|greenpeace|Greenpeace|https://www.greenpeace.org/
History & Culture|Museums & heritage|vam|Victoria and Albert Museum|https://www.vam.ac.uk/
History & Culture|Museums & heritage|metmuseum|The Metropolitan Museum of Art|https://www.metmuseum.org/
History & Culture|Museums & heritage|louvre|Louvre Museum|https://www.louvre.fr/en
History & Culture|Museums & heritage|smithsonian|Smithsonian Institution|https://www.si.edu/
History & Culture|Archives & heritage|nationalarchives|The National Archives (UK)|https://www.nationalarchives.gov.uk/
History & Culture|Archives & heritage|loc|Library of Congress|https://www.loc.gov/
History & Culture|Archives & heritage|europeana|Europeana|https://www.europeana.eu/
Arts & Entertainment|Film & television|imdb|IMDb|https://www.imdb.com/
Arts & Entertainment|Film & television|rottentomatoes|Rotten Tomatoes|https://www.rottentomatoes.com/
Arts & Entertainment|Film & television|letterboxd|Letterboxd|https://letterboxd.com/
Arts & Entertainment|Music & creative arts|bandcamp|Bandcamp|https://bandcamp.com/
Arts & Entertainment|Music & creative arts|soundcloud|SoundCloud|https://soundcloud.com/
Arts & Entertainment|Music & creative arts|spotify|Spotify|https://www.spotify.com/
Arts & Entertainment|Music & creative arts|behance|Behance|https://www.behance.net/
Arts & Entertainment|Music & creative arts|deviantart|DeviantArt|https://www.deviantart.com/
Gaming|Game platforms|steam|Steam|https://store.steampowered.com/
Gaming|Game platforms|epicgames|Epic Games|https://www.epicgames.com/
Gaming|Game platforms|roblox|Roblox|https://www.roblox.com/
Gaming|Game platforms|minecraft|Minecraft|https://www.minecraft.net/
Gaming|Game platforms|itch|itch.io|https://itch.io/
Gaming|Game platforms|gog|GOG|https://www.gog.com/
Gaming|Game communities & reference|minecraftwiki|Minecraft Wiki|https://minecraft.wiki/
Gaming|Game communities & reference|fandom|Fandom|https://www.fandom.com/
Gaming|Game communities & reference|ign|IGN|https://www.ign.com/
Gaming|Game communities & reference|gamespot|GameSpot|https://www.gamespot.com/
Sport & Recreation|Sport organisations|fifa|FIFA|https://www.fifa.com/
Sport & Recreation|Sport organisations|uefa|UEFA|https://www.uefa.com/
Sport & Recreation|Sport organisations|premierleague|Premier League|https://www.premierleague.com/
Sport & Recreation|Sport organisations|formula1|Formula 1|https://www.formula1.com/
Sport & Recreation|Sport organisations|thefa|The FA|https://www.thefa.com/
Food & Agriculture|Food & farming knowledge|fsa|Food Standards Agency|https://www.food.gov.uk/
Food & Agriculture|Food & farming knowledge|usda|USDA|https://www.usda.gov/
Food & Agriculture|Food & farming knowledge|rhs|Royal Horticultural Society|https://www.rhs.org.uk/
Food & Agriculture|Food & farming knowledge|inaturalist|iNaturalist|https://www.inaturalist.org/
Law & Rights|Legal reference|bailii|BAILII|https://www.bailii.org/
Law & Rights|Legal reference|eurlex|EUR-Lex|https://eur-lex.europa.eu/
Law & Rights|Legal reference|supremecourt|UK Supreme Court|https://www.supremecourt.uk/
Travel & Transport|Travel information|nationalrail|National Rail|https://www.nationalrail.co.uk/
Travel & Transport|Travel information|tfl|Transport for London|https://tfl.gov.uk/
Travel & Transport|Travel information|networkrail|Network Rail|https://www.networkrail.co.uk/
Travel & Transport|Travel information|iata|IATA|https://www.iata.org/
Travel & Transport|Travel information|tripadvisor|Tripadvisor|https://www.tripadvisor.com/
Travel & Transport|Travel information|wikivoyage|Wikivoyage|https://www.wikivoyage.org/
Communication & Communities|Social platforms|reddit|Reddit|https://www.reddit.com/
Communication & Communities|Social platforms|discord|Discord|https://discord.com/
Communication & Communities|Social platforms|mastodon|Mastodon|https://joinmastodon.org/
Communication & Communities|Social platforms|bluesky|Bluesky|https://bsky.app/
Communication & Communities|Social platforms|threads|Threads|https://www.threads.net/
Communication & Communities|Social platforms|linkedin|LinkedIn|https://www.linkedin.com/
Communication & Communities|Social platforms|facebook|Facebook|https://www.facebook.com/
Communication & Communities|Social platforms|instagram|Instagram|https://www.instagram.com/
Communication & Communities|Social platforms|tiktok|TikTok|https://www.tiktok.com/
Communication & Communities|Social platforms|youtube|YouTube|https://www.youtube.com/
`;
const siteTemplateSections=["Overview","Main content","Topics and navigation","Resources and related links"];
const generatedCategories=new Map();
for(const row of catalogueRows.trim().split("\n")){
 const [category,subcategory,id,name,url]=row.split("|");
 if(!generatedCategories.has(category))generatedCategories.set(category,new Map());
 const subs=generatedCategories.get(category);
 if(!subs.has(subcategory))subs.set(subcategory,[]);
 const pageId=id+"-template-home";
 subs.get(subcategory).push({id,name,kind:"WEBSITE",url,template:"standard-public-website-v1",children:[{
  id:pageId,name:"Homepage",kind:"PAGE",url,template:"standard-page-v1",
  children:siteTemplateSections.map((section,i)=>({id:id+"-template-section-"+i,name:section,kind:"SECTION",template:"standard-section-v1",
   children:[{id:id+"-template-text-"+i,name:"Content awaiting verified capture",kind:"PARAGRAPH",desc:"Generated placeholder only. This will be replaced by source-linked text after the public page is successfully indexed.",template:"standard-text-v1"}]}))
 }]});
}
for(const [category,subs] of generatedCategories){
 const id="catalog-"+category.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
 tree.children.push({id,name:category,kind:"CATEGORY",children:[...subs].map(([name,sites],i)=>({id:id+"-sub-"+i,name,kind:"SUBCATEGORY",children:sites}))});
}
/* Generated catalogue: each website follows one reusable template. */
const catalogueRows = "Technology & Computing|Developer platforms|github|GitHub|https://github.com/\nTechnology & Computing|Developer platforms|gitlab|GitLab|https://about.gitlab.com/\nTechnology & Computing|Developer platforms|stackoverflow|Stack Overflow|https://stackoverflow.com/\nTechnology & Computing|Developer platforms|codepen|CodePen|https://codepen.io/\nTechnology & Computing|Developer platforms|replit|Replit|https://replit.com/\nTechnology & Computing|Developer platforms|vercel|Vercel|https://vercel.com/\nTechnology & Computing|Developer platforms|cloudflare|Cloudflare|https://www.cloudflare.com/\nTechnology & Computing|Software & devices|microsoft|Microsoft|https://www.microsoft.com/\nTechnology & Computing|Software & devices|apple|Apple|https://www.apple.com/\nTechnology & Computing|Software & devices|google|Google|https://www.google.com/\nTechnology & Computing|Software & devices|mozilla|Mozilla|https://www.mozilla.org/\nTechnology & Computing|Software & devices|linux|Linux|https://www.linux.org/\nTechnology & Computing|Software & devices|android|Android|https://www.android.com/\nTechnology & Computing|Software & devices|python|Python|https://www.python.org/\nTechnology & Computing|AI & research|huggingface|Hugging Face|https://huggingface.co/\nTechnology & Computing|AI & research|kaggle|Kaggle|https://www.kaggle.com/\nTechnology & Computing|AI & research|pytorch|PyTorch|https://pytorch.org/\nTechnology & Computing|AI & research|tensorflow|TensorFlow|https://www.tensorflow.org/\nTechnology & Computing|AI & research|openai|OpenAI|https://openai.com/\nTechnology & Computing|AI & research|arxiv|arXiv|https://arxiv.org/\nScience & Nature|Space & astronomy|esa|European Space Agency|https://www.esa.int/\nScience & Nature|Space & astronomy|spacex|SpaceX|https://www.spacex.com/\nScience & Nature|Space & astronomy|noaa|NOAA|https://www.noaa.gov/\nScience & Nature|Space & astronomy|eso|European Southern Observatory|https://www.eso.org/\nScience & Nature|Research & science|nature|Nature|https://www.nature.com/\nScience & Nature|Research & science|newscientist|New Scientist|https://www.newscientist.com/\nScience & Nature|Research & science|scientificamerican|Scientific American|https://www.scientificamerican.com/\nEducation & Learning|Universities|mit|MIT|https://www.mit.edu/\nEducation & Learning|Universities|harvard|Harvard University|https://www.harvard.edu/\nEducation & Learning|Universities|oxford|University of Oxford|https://www.ox.ac.uk/\nEducation & Learning|Universities|cambridge|University of Cambridge|https://www.cam.ac.uk/\nEducation & Learning|Universities|ucl|UCL|https://www.ucl.ac.uk/\nEducation & Learning|Universities|stanford|Stanford University|https://www.stanford.edu/\nEducation & Learning|Courses & learning|coursera|Coursera|https://www.coursera.org/\nEducation & Learning|Courses & learning|edx|edX|https://www.edx.org/\nEducation & Learning|Courses & learning|futurelearn|FutureLearn|https://www.futurelearn.com/\nEducation & Learning|Courses & learning|openlearn|OpenLearn|https://www.open.edu/openlearn/\nReference & Knowledge|Reference libraries|britannica|Encyclopaedia Britannica|https://www.britannica.com/\nReference & Knowledge|Reference libraries|wikimedia|Wikimedia Commons|https://commons.wikimedia.org/\nReference & Knowledge|Reference libraries|wikidata|Wikidata|https://www.wikidata.org/\nReference & Knowledge|Reference libraries|archive|Internet Archive|https://archive.org/\nReference & Knowledge|Reference libraries|merriam|Merriam-Webster|https://www.merriam-webster.com/\nNews & Media|International news|guardian|The Guardian|https://www.theguardian.com/\nNews & Media|International news|apnews|Associated Press|https://apnews.com/\nNews & Media|International news|aljazeera|Al Jazeera|https://www.aljazeera.com/\nNews & Media|International news|dw|DW|https://www.dw.com/\nNews & Media|International news|france24|France 24|https://www.france24.com/\nNews & Media|International news|npr|NPR|https://www.npr.org/\nNews & Media|Technology news|techcrunch|TechCrunch|https://techcrunch.com/\nNews & Media|Technology news|theverge|The Verge|https://www.theverge.com/\nNews & Media|Technology news|wired|WIRED|https://www.wired.com/\nNews & Media|Technology news|arstechnica|Ars Technica|https://arstechnica.com/\nBusiness & Economy|Finance & markets|ft|Financial Times|https://www.ft.com/\nBusiness & Economy|Finance & markets|bloomberg|Bloomberg|https://www.bloomberg.com/\nBusiness & Economy|Finance & markets|cnbc|CNBC|https://www.cnbc.com/\nBusiness & Economy|Finance & markets|imf|International Monetary Fund|https://www.imf.org/\nBusiness & Economy|Finance & markets|oecd|OECD|https://www.oecd.org/\nGovernment & Society|Public institutions|parliament|UK Parliament|https://www.parliament.uk/\nGovernment & Society|Public institutions|europa|European Union|https://european-union.europa.eu/\nGovernment & Society|Public institutions|usa-gov|USA.gov|https://www.usa.gov/\nGovernment & Society|Public institutions|congress|U.S. Congress|https://www.congress.gov/\nGovernment & Society|International organisations|unicef|UNICEF|https://www.unicef.org/\nGovernment & Society|International organisations|unesco|UNESCO|https://www.unesco.org/\nGovernment & Society|International organisations|wto|World Trade Organization|https://www.wto.org/\nHealth & Medicine|Medical knowledge|medline|MedlinePlus|https://medlineplus.gov/\nHealth & Medicine|Medical knowledge|mayoclinic|Mayo Clinic|https://www.mayoclinic.org/\nHealth & Medicine|Medical knowledge|pubmed|PubMed|https://pubmed.ncbi.nlm.nih.gov/\nHealth & Medicine|Medical knowledge|cochrane|Cochrane|https://www.cochrane.org/\nGeography & Environment|Maps & geographic data|openstreetmap|OpenStreetMap|https://www.openstreetmap.org/\nGeography & Environment|Maps & geographic data|nationalgeographic|National Geographic|https://www.nationalgeographic.com/\nGeography & Environment|Maps & geographic data|usgs|USGS|https://www.usgs.gov/\nGeography & Environment|Climate & conservation|ipcc|IPCC|https://www.ipcc.ch/\nGeography & Environment|Climate & conservation|wwf|WWF|https://www.worldwildlife.org/\nGeography & Environment|Climate & conservation|iucn|IUCN|https://www.iucn.org/\nHistory & Culture|Museums & heritage|vam|Victoria and Albert Museum|https://www.vam.ac.uk/\nHistory & Culture|Museums & heritage|metmuseum|The Metropolitan Museum of Art|https://www.metmuseum.org/\nHistory & Culture|Museums & heritage|louvre|Louvre Museum|https://www.louvre.fr/en\nHistory & Culture|Museums & heritage|smithsonian|Smithsonian Institution|https://www.si.edu/\nHistory & Culture|Archives & heritage|nationalarchives|The National Archives (UK)|https://www.nationalarchives.gov.uk/\nHistory & Culture|Archives & heritage|loc|Library of Congress|https://www.loc.gov/\nArts & Entertainment|Film & television|imdb|IMDb|https://www.imdb.com/\nArts & Entertainment|Film & television|rottentomatoes|Rotten Tomatoes|https://www.rottentomatoes.com/\nArts & Entertainment|Film & television|letterboxd|Letterboxd|https://letterboxd.com/\nArts & Entertainment|Music & creative arts|bandcamp|Bandcamp|https://bandcamp.com/\nArts & Entertainment|Music & creative arts|soundcloud|SoundCloud|https://soundcloud.com/\nArts & Entertainment|Music & creative arts|spotify|Spotify|https://www.spotify.com/\nArts & Entertainment|Music & creative arts|behance|Behance|https://www.behance.net/\nGaming|Game platforms|steam|Steam|https://store.steampowered.com/\nGaming|Game platforms|epicgames|Epic Games|https://www.epicgames.com/\nGaming|Game platforms|roblox|Roblox|https://www.roblox.com/\nGaming|Game platforms|minecraft|Minecraft|https://www.minecraft.net/\nGaming|Game platforms|itch|itch.io|https://itch.io/\nGaming|Game communities|minecraftwiki|Minecraft Wiki|https://minecraft.wiki/\nGaming|Game communities|ign|IGN|https://www.ign.com/\nGaming|Game communities|gamespot|GameSpot|https://www.gamespot.com/\nSport & Recreation|Sport organisations|fifa|FIFA|https://www.fifa.com/\nSport & Recreation|Sport organisations|uefa|UEFA|https://www.uefa.com/\nSport & Recreation|Sport organisations|premierleague|Premier League|https://www.premierleague.com/\nSport & Recreation|Sport organisations|formula1|Formula 1|https://www.formula1.com/\nFood & Agriculture|Food & farming knowledge|fsa|Food Standards Agency|https://www.food.gov.uk/\nFood & Agriculture|Food & farming knowledge|usda|USDA|https://www.usda.gov/\nFood & Agriculture|Food & farming knowledge|rhs|Royal Horticultural Society|https://www.rhs.org.uk/\nLaw & Rights|Legal reference|bailii|BAILII|https://www.bailii.org/\nLaw & Rights|Legal reference|eurlex|EUR-Lex|https://eur-lex.europa.eu/\nLaw & Rights|Legal reference|supremecourt|UK Supreme Court|https://www.supremecourt.uk/\nTravel & Transport|Travel information|nationalrail|National Rail|https://www.nationalrail.co.uk/\nTravel & Transport|Travel information|tfl|Transport for London|https://tfl.gov.uk/\nTravel & Transport|Travel information|networkrail|Network Rail|https://www.networkrail.co.uk/\nTravel & Transport|Travel information|tripadvisor|Tripadvisor|https://www.tripadvisor.com/\nCommunication & Communities|Social platforms|reddit|Reddit|https://www.reddit.com/\nCommunication & Communities|Social platforms|discord|Discord|https://discord.com/\nCommunication & Communities|Social platforms|mastodon|Mastodon|https://joinmastodon.org/\nCommunication & Communities|Social platforms|bluesky|Bluesky|https://bsky.app/\nCommunication & Communities|Social platforms|linkedin|LinkedIn|https://www.linkedin.com/\nCommunication & Communities|Social platforms|facebook|Facebook|https://www.facebook.com/\nCommunication & Communities|Social platforms|instagram|Instagram|https://www.instagram.com/\nCommunication & Communities|Social platforms|tiktok|TikTok|https://www.tiktok.com/\nCommunication & Communities|Social platforms|youtube|YouTube|https://www.youtube.com/";
const templateSections = ["Overview","Main content","Topics and navigation","Resources and related links"];
const generatedCategories = new Map();
for (const row of catalogueRows.split("\n")) {
 const [category,subcategory,id,name,url] = row.split("|");
 if (!generatedCategories.has(category)) generatedCategories.set(category,new Map());
 const subs=generatedCategories.get(category);
 if (!subs.has(subcategory)) subs.set(subcategory,[]);
 subs.get(subcategory).push({id,name,kind:"WEBSITE",url,template:"standard-public-website-v1",children:[{
  id:id+"-template-home",name:"Homepage",kind:"PAGE",url,template:"standard-page-v1",
  children:templateSections.map((section,i)=>({id:id+"-template-section-"+i,name:section,kind:"SECTION",template:"standard-section-v1",
   children:[{id:id+"-template-text-"+i,name:"Content awaiting verified capture",kind:"PARAGRAPH",desc:"Generated placeholder only; replaced with source-linked text after compliant public indexing.",template:"standard-text-v1"}]}))
 }]});
}
for (const [category,subs] of generatedCategories) {
 const id="catalog-"+category.toLowerCase().replaceAll(" ","-").replaceAll("&","and");
 const existing=tree.children.find(node=>node.kind==="CATEGORY"&&node.name===category);
 const additions=[...subs].map(([name,sites],i)=>({id:id+"-sub-"+i,name,kind:"SUBCATEGORY",children:sites}));
 if(existing) existing.children.push(...additions);
 else tree.children.push({id,name:category,kind:"CATEGORY",children:additions});
}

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
