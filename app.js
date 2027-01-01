const KEY = "clipvault.resources.v1";
const COLLECTION_KEY = "clipvault.collections.v1";
const defaults = [
  { id: "design", name: "Design inspiration", color: "#a88cff" },
  { id: "development", name: "Development", color: "#c7f36b" },
  { id: "ai", name: "AI & technology", color: "#69c9e8" },
  { id: "read-later", name: "Read later", color: "#ffad7a" }
];
const seeds = [
  { id:"seed1", title:"The Laws of UX", url:"https://lawsofux.com/", description:"A collection of principles designers can use to build better user interfaces.", type:"article", collection:"design", tags:["ux","design"], favorite:true },
  { id:"seed2", title:"JavaScript.info", url:"https://javascript.info/", description:"A modern JavaScript tutorial from fundamentals to advanced concepts.", type:"article", collection:"development", tags:["javascript","learning"], favorite:false },
  { id:"seed3", title:"Three.js Journey", url:"https://threejs-journey.com/", description:"Learn to create immersive 3D experiences for the web.", type:"course", collection:"development", tags:["threejs","3d"], favorite:true },
  { id:"seed4", title:"Hugging Face", url:"https://huggingface.co/", description:"Explore models, datasets and tools from the open machine learning community.", type:"tool", collection:"ai", tags:["ai","ml"], favorite:false },
  { id:"seed5", title:"The Missing README", url:"https://missing.csail.mit.edu/", description:"Tools and techniques that make computer scientists more productive.", type:"course", collection:"read-later", tags:["terminal","learning"], favorite:false }
].map((item, index) => ({ ...item, createdAt: Date.now() - (index + 1) * 86400000, color:["#443b66","#5a4c28","#244c4c","#66502b","#334c66"][index] }));
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const read = (key, fallback) => { try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; } catch { return fallback; } };
let collections = read(COLLECTION_KEY, defaults);
let resources = read(KEY, null) ?? seeds;
let view = "all", filter = "all", activeCollection = null, layout = "grid", toastTimer;
const save = () => { localStorage.setItem(KEY, JSON.stringify(resources)); localStorage.setItem(COLLECTION_KEY, JSON.stringify(collections)); };
const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" })[char]);
const domain = url => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; } };
const collectionName = id => collections.find(item => item.id === id)?.name ?? "Unsorted";
const typeName = type => ({ article:"Article", video:"Video", tool:"Tool", course:"Course", other:"Resource" })[type] ?? "Resource";
function toast(message) { const node=$("#toast"); node.textContent=message; node.classList.add("show"); clearTimeout(toastTimer); toastTimer=setTimeout(()=>node.classList.remove("show"),2200); }
function dateText(timestamp) { const days=Math.floor((Date.now()-timestamp)/86400000); return days===0?"Today":days===1?"Yesterday":days<7?`${days} days ago`:new Date(timestamp).toLocaleDateString(undefined,{month:"short",day:"numeric"}); }
function renderCollections() {
  $("#collectionList").innerHTML=collections.map(item=>`<button class="collection-item ${activeCollection===item.id?"active":""}" data-collection="${esc(item.id)}"><i style="--dot:${esc(item.color)}"></i>${esc(item.name)}<span>${resources.filter(resource=>resource.collection===item.id).length}</span></button>`).join("");
  $("#resourceCollection").innerHTML='<option value="">No collection</option>'+collections.map(item=>`<option value="${esc(item.id)}">${esc(item.name)}</option>`).join("");
}
function render() {
  renderCollections();
  $("#allCount").textContent=resources.length;
  $("#totalStat").textContent=String(resources.length).padStart(2,"0");
  $("#collectionStat").textContent=String(collections.length).padStart(2,"0");
  $("#favoriteStat").textContent=String(resources.filter(item=>item.favorite).length).padStart(2,"0");
  $("#momentumStat").textContent=resources.filter(item=>item.createdAt>Date.now()-604800000).length;
  const title=activeCollection?collectionName(activeCollection):({all:"All resources",favorites:"Favorites",recent:"Recently added"}[view]??"All resources");
  $("#breadcrumbTitle").textContent=title; $("#pageTitle").innerHTML=`${esc(title)}<span>.</span>`;
  $("#pageSubtitle").textContent=activeCollection?"A focused corner of your knowledge space.":view==="favorites"?"The resources you want close at hand.":view==="recent"?"The latest additions to your library.":"A home for the things you don't want to forget.";
  $("#sectionTitle").textContent=activeCollection?title:view==="favorites"?"Your favorites":view==="recent"?"Recently saved":"Your library";
  let list=[...resources];
  if(activeCollection) list=list.filter(item=>item.collection===activeCollection);
  else if(view==="favorites") list=list.filter(item=>item.favorite);
  else if(view==="recent") list=list.sort((a,b)=>b.createdAt-a.createdAt).slice(0,8);
  if(filter!=="all") list=list.filter(item=>item.type===filter);
  const query=$("#searchInput").value.trim().toLowerCase();
  if(query) list=list.filter(item=>[item.title,item.description,item.url,domain(item.url),...(item.tags??[]),collectionName(item.collection)].join(" ").toLowerCase().includes(query));
  const sort=$("#sortSelect").value;
  if(sort==="newest") list.sort((a,b)=>b.createdAt-a.createdAt);
  if(sort==="oldest") list.sort((a,b)=>a.createdAt-b.createdAt);
  if(sort==="az") list.sort((a,b)=>a.title.localeCompare(b.title));
  $("#resultCount").textContent=`${list.length} ${list.length===1?"resource":"resources"}`;
  const grid=$("#resourceGrid"); grid.classList.toggle("list-layout",layout==="list");
  grid.innerHTML=list.map(item=>`<article class="resource-card"><div class="card-visual" style="--card-bg:${esc(item.color||"#28352a")}"><span class="type-pill">${esc(typeName(item.type))}</span><span class="visual-letter">${esc((item.title||"R")[0].toUpperCase())}</span></div><div class="card-body"><div class="card-topline"><span class="card-domain">${esc(domain(item.url))}</span><button class="favorite-button ${item.favorite?"is-favorite":""}" data-action="favorite" data-id="${esc(item.id)}" aria-label="${item.favorite?"Remove":"Add"} ${esc(item.title)} ${item.favorite?"from":"to"} favorites" aria-pressed="${Boolean(item.favorite)}">${item.favorite?"♥":"♡"}</button></div><h3>${esc(item.title)}</h3><p class="card-description">${esc(item.description||"No note added yet.")}</p><div class="tag-row">${(item.tags??[]).slice(0,3).map(tag=>`<span class="tag">#${esc(tag)}</span>`).join("")}</div><div class="card-footer"><span class="saved-date">${dateText(item.createdAt)} · ${esc(collectionName(item.collection))}</span><div><button class="text-action" data-action="details" data-id="${esc(item.id)}">Details</button><button class="text-action" data-action="open" data-id="${esc(item.id)}">Open ↗</button></div></div></div></article>`).join("");
  $("#emptyState").classList.toggle("hidden",list.length>0); grid.classList.toggle("hidden",list.length===0);
}
function openModal(id) { $("#"+id).classList.remove("hidden"); document.body.style.overflow="hidden"; }
function closeModal(id) { $("#"+id).classList.add("hidden"); if(!$$(".overlay:not(.hidden)").length) document.body.style.overflow=""; }
function validURL(value) { try { return ["http:","https:"].includes(new URL(value).protocol); } catch { return false; } }
function resetForm() { $("#resourceForm").reset(); delete $("#resourceForm").dataset.editId; $("#modalTitle").innerHTML="Save something worth keeping<span>.</span>"; renderCollections(); }
function addResource(event) {
  event.preventDefault();
  const url=$("#resourceUrl").value.trim(), title=$("#resourceTitle").value.trim();
  if(!validURL(url)) return toast("Enter a valid http or https URL.");
  if(!title) return toast("Add a title first.");
  const tags=$("#resourceTags").value.split(",").map(tag=>tag.trim().replace(/^#/,"")).filter(Boolean).slice(0,8);
  const colors=["#443b66","#5a4c28","#244c4c","#334c66","#5b3b45","#3e4c36"];
  resources.unshift({id:crypto.randomUUID?.()??String(Date.now()),url,title,description:$("#resourceDescription").value.trim(),type:$("#resourceType").value,collection:$("#resourceCollection").value,tags,favorite:false,createdAt:Date.now(),color:colors[Math.floor(Math.random()*colors.length)]});
  save(); view="all"; activeCollection=null; filter="all";
  $$(".nav-item").forEach(node=>node.classList.toggle("active",node.dataset.view==="all"));
  $$(".filter-tab").forEach(node=>node.classList.toggle("active",node.dataset.filter==="all"));
  closeModal("addModal"); render(); toast("Saved to your library ✦");
}
function submitForm(event) {
  const id=$("#resourceForm").dataset.editId;
  if(!id) return addResource(event);
  event.preventDefault();
  const item=resources.find(resource=>resource.id===id), url=$("#resourceUrl").value.trim();
  if(!item||!validURL(url)) return toast("Enter a valid URL.");
  Object.assign(item,{url,title:$("#resourceTitle").value.trim(),description:$("#resourceDescription").value.trim(),type:$("#resourceType").value,collection:$("#resourceCollection").value,tags:$("#resourceTags").value.split(",").map(tag=>tag.trim().replace(/^#/,"")).filter(Boolean)});
  resetForm(); save(); closeModal("addModal"); render(); toast("Resource updated");
}
function details(id) {
  const item=resources.find(resource=>resource.id===id); if(!item) return;
  $("#detailContent").innerHTML=`<p class="eyebrow">RESOURCE DETAILS</p><h2 id="detailTitle">${esc(item.title)}</h2><a class="detail-url" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.url)}</a><p class="detail-description">${esc(item.description||"No note added yet.")}</p><div class="detail-meta"><span class="tag">${esc(typeName(item.type))}</span><span class="tag">${esc(collectionName(item.collection))}</span>${(item.tags??[]).map(tag=>`<span class="tag">#${esc(tag)}</span>`).join("")}</div><div class="detail-actions"><button class="primary-button" data-action="open" data-id="${esc(item.id)}">Open resource ↗</button><button class="secondary-button" data-action="favorite" data-id="${esc(item.id)}">${item.favorite?"Remove favorite":"Add to favorites"}</button><button class="secondary-button" data-action="edit" data-id="${esc(item.id)}">Edit</button><button class="secondary-button" data-action="delete" data-id="${esc(item.id)}">Delete</button></div>`;
  openModal("detailModal");
}
function act(action,id) {
  const item=resources.find(resource=>resource.id===id); if(!item) return;
  if(action==="favorite") { item.favorite=!item.favorite; save(); render(); if(!$("#detailModal").classList.contains("hidden")) details(id); toast(item.favorite?"Added to favorites":"Removed from favorites"); }
  if(action==="open") window.open(item.url,"_blank","noopener,noreferrer");
  if(action==="details") details(id);
  if(action==="delete"&&confirm(`Delete “${item.title}” from your library?`)) { resources=resources.filter(resource=>resource.id!==id); save(); closeModal("detailModal"); render(); toast("Resource deleted"); }
  if(action==="edit") { closeModal("detailModal"); resetForm(); $("#resourceUrl").value=item.url; $("#resourceTitle").value=item.title; $("#resourceDescription").value=item.description; $("#resourceType").value=item.type; $("#resourceCollection").value=item.collection||""; $("#resourceTags").value=(item.tags??[]).join(", "); $("#resourceForm").dataset.editId=id; $("#modalTitle").textContent="Update your resource."; openModal("addModal"); }
}
function addCollection() {
  const name=prompt("Name your new collection:"); if(!name?.trim()) return;
  if(collections.some(item=>item.name.toLowerCase()===name.trim().toLowerCase())) return toast("That collection already exists.");
  const colors=["#a88cff","#c7f36b","#69c9e8","#ffad7a","#ff8a9a"];
  collections.push({id:"collection-"+Date.now(),name:name.trim(),color:colors[collections.length%colors.length]}); save(); render(); toast("Collection created");
}
$("#openAdd").addEventListener("click",()=>{resetForm();openModal("addModal");});
$("#emptyAdd").addEventListener("click",()=>{resetForm();openModal("addModal");});
$("#addCollection").addEventListener("click",addCollection);
$("#resourceForm").addEventListener("submit",submitForm);
$$("[data-close]").forEach(button=>button.addEventListener("click",()=>closeModal(button.dataset.close)));
$$(".overlay").forEach(overlay=>overlay.addEventListener("click",event=>{if(event.target===overlay)closeModal(overlay.id);}));
$("#resourceGrid").addEventListener("click",event=>{const button=event.target.closest("[data-action]");if(button)act(button.dataset.action,button.dataset.id);});
$("#detailContent").addEventListener("click",event=>{const button=event.target.closest("[data-action]");if(button)act(button.dataset.action,button.dataset.id);});
$$(".nav-item").forEach(button=>button.addEventListener("click",()=>{view=button.dataset.view;activeCollection=null;$$(".nav-item").forEach(node=>node.classList.toggle("active",node===button));render();}));
$("#collectionList").addEventListener("click",event=>{const button=event.target.closest("[data-collection]");if(button){activeCollection=button.dataset.collection;view="all";$$(".nav-item").forEach(node=>node.classList.remove("active"));render();}});
$("#filterTabs").addEventListener("click",event=>{const button=event.target.closest("[data-filter]");if(!button)return;filter=button.dataset.filter;$$(".filter-tab").forEach(node=>node.classList.toggle("active",node===button));render();});
$("#sortSelect").addEventListener("change",render);
$("#searchInput").addEventListener("input",render);
$$(".view-button").forEach(button=>button.addEventListener("click",()=>{layout=button.dataset.layout;$$(".view-button").forEach(node=>{node.classList.toggle("active",node===button);node.setAttribute("aria-pressed",String(node===button));});render();}));
$("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#shortcutHint").addEventListener("click",()=>$("#searchInput").focus());
document.addEventListener("keydown",event=>{if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="k"){event.preventDefault();$("#searchInput").focus();}if(event.key==="Escape")$$(".overlay:not(.hidden)").forEach(overlay=>closeModal(overlay.id));});
render();
