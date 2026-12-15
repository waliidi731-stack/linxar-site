(function(){
var h=document.documentElement,b=document.getElementById("lang");
function ph(){var q=document.getElementById("q");if(q)q.placeholder=h.dataset.lang==="ar"?"ابحث عن توزيعة...":"Filter distros..."}
function set(l){h.dataset.lang=l;h.lang=l;h.dir=l==="ar"?"rtl":"ltr";try{localStorage.setItem("lx-lang",l)}catch(e){}ph()}
if(b)b.onclick=function(){set(h.dataset.lang==="ar"?"en":"ar")};
ph();
/* list page: text filter, category chips, arrow keys */
var q=document.getElementById("q"),links=[].slice.call(document.querySelectorAll("#list a")),chips=[].slice.call(document.querySelectorAll("#chips button")),cat="all";
function apply(){var v=q?q.value.trim().toLowerCase():"";links.forEach(function(a){a.parentNode.hidden=!((!v||a.dataset.k.indexOf(v)>=0)&&(cat==="all"||a.dataset.c.indexOf(" "+cat+" ")>=0))})}
function pick(c){cat=c;chips.forEach(function(x){x.setAttribute("aria-pressed",String(x.dataset.c===c))});apply()}
if(q)q.oninput=apply;
chips.forEach(function(x){x.onclick=function(){pick(x.dataset.c);try{history.replaceState(null,"",x.dataset.c==="all"?location.pathname:"#"+x.dataset.c)}catch(e){}}});
if(chips.length){var hs=location.hash.slice(1);if(hs&&chips.some(function(x){return x.dataset.c===hs}))pick(hs)}
if(links.length)document.addEventListener("keydown",function(e){
 if(e.key!=="ArrowDown"&&e.key!=="ArrowUp")return;
 var vis=links.filter(function(a){return!a.parentNode.hidden}),i=vis.indexOf(document.activeElement);
 if(!vis.length)return;e.preventDefault();
 i=e.key==="ArrowDown"?(i+1)%vis.length:(i<=0?vis.length-1:i-1);vis[i].focus()});
/* distro page: load free-licensed screenshots from Wikimedia Commons */
var sec=document.getElementById("shots");
if(sec){
 var box=sec.querySelector(".shots"),toks=sec.dataset.t.split(","),key="lx-shots-"+sec.dataset.s;
 var nm=function(x){return x.toLowerCase().replace(/\W/g,"")};
 var txt=function(s){try{return new DOMParser().parseFromString(s||"","text/html").body.textContent.trim()}catch(e){return""}};
 var show=function(list){
  list.forEach(function(i){
   var f=document.createElement("figure"),im=document.createElement("img"),c=document.createElement("figcaption"),a=document.createElement("a");
   im.src=i.u;im.alt=i.t;im.loading="lazy";
   a.href=i.p;a.target="_blank";a.rel="noopener noreferrer";a.textContent="Wikimedia Commons";
   c.appendChild(document.createTextNode((i.a||"")+" - "+(i.l||"")+" - "));c.appendChild(a);
   f.appendChild(im);f.appendChild(c);box.appendChild(f)});
  if(list.length)sec.hidden=false};
 var cached=null;try{cached=JSON.parse(localStorage.getItem(key))}catch(e){}
 if(cached&&Date.now()-cached.t<6048e5){show(cached.v)}
 else{
  var url="https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=25&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1000&gsrsearch="+encodeURIComponent(sec.dataset.q);
  fetch(url).then(function(r){return r.json()}).then(function(j){
   var pages=Object.values((j.query||{}).pages||{}).sort(function(a,b){return(a.index||0)-(b.index||0)}),out=[];
   pages.forEach(function(p){
    if(out.length>=3)return;var i=(p.imageinfo||[])[0];if(!i)return;
    var t=nm(p.title);if(!toks.some(function(k){return t.indexOf(k)>=0}))return;
    if(/logo|icon|wallpaper|diagram|banner|poster|flag|svg/i.test(p.title))return;
    if(["image/jpeg","image/png","image/webp"].indexOf(i.mime)<0||(i.width||0)<800)return;
    var m=i.extmetadata||{};
    out.push({u:i.thumburl||i.url,t:p.title.replace(/^File:/,"").replace(/\.\w+$/,""),a:txt((m.Artist||{}).value)||"Unknown",l:txt((m.LicenseShortName||{}).value),p:i.descriptionurl})});
   try{localStorage.setItem(key,JSON.stringify({t:Date.now(),v:out}))}catch(e){}
   show(out)}).catch(function(){})}
}
})();
