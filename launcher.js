const directoryForm=document.querySelector('#directory-form');
const favoritesButton=document.querySelector('#favorites');
let pinned=[];
try{pinned=JSON.parse(localStorage.getItem('precoat-favorites')||'[]')}catch{}
function refreshDirectory(){
 const query=directoryForm.elements.q.value.trim().toLowerCase();
 const category=directoryForm.elements.category.value;
 const favoritesOnly=favoritesButton.getAttribute('aria-pressed')==='true';
 let count=0;
 for(const tile of document.querySelectorAll('.tile')){
  const {name,category:group}=tile.dataset;
  const favorite=pinned.includes(name);
  tile.querySelector('.pin').setAttribute('aria-pressed',String(favorite));
  tile.querySelector('.pin i').className=favorite?'bi bi-star-fill':'bi bi-star';
  tile.hidden=(favoritesOnly&&!favorite)||(location.protocol==='file:'&&((category&&category!==group)||!(name+' '+group).toLowerCase().includes(query)));
  if(!tile.hidden)count++;
 }
 document.querySelector('.count').textContent=count?count+' application'+(count===1?'':'s'):favoritesOnly?'No matching favorites. Star an application to pin it.':'No matching applications.';
}
favoritesButton.addEventListener('click',()=>{
 favoritesButton.setAttribute('aria-pressed',String(favoritesButton.getAttribute('aria-pressed')!=='true'));
 refreshDirectory();
});
directoryForm.addEventListener('input',()=>{if(location.protocol==='file:')refreshDirectory()});
directoryForm.addEventListener('submit',e=>{if(location.protocol==='file:'){e.preventDefault();refreshDirectory()}});
document.addEventListener('htmx:afterSwap',refreshDirectory);
const previews={'Production Q':'Production Reports','Production Planning':'Line Schedule','Recipes':'Coating Specs','Coil Test':'Quality Reports','Coil Map':'Coil Inventory','Orders':'Order Tracking','Shipping':'Shipment Reports','Query Reports':'Production Reports'};
document.addEventListener('click',e=>{
 const tile=e.target.closest('.tile');if(!tile)return;
 const name=tile.dataset.name;
 if(e.target.closest('.pin')){
  pinned=pinned.includes(name)?pinned.filter(v=>v!==name):[...pinned,name];
  try{localStorage.setItem('precoat-favorites',JSON.stringify(pinned))}catch{}
  refreshDirectory();return;
 }
 const demo=[...document.querySelectorAll('.demo-links .app')].find(b=>b.querySelector('strong').textContent===previews[name]);
 if(demo){
  demo.dataset.launcherName=name;
  demo.click();
  delete demo.dataset.launcherName;
  return;
 }
 const dlg=document.querySelector('dialog');
 dlg.dataset.art=name;
 dlg.innerHTML='<header class="demo-head"><div><span class="eyebrow">DEVELOPMENT PREVIEW</span><h2 id="demo-title"></h2></div><button class="btn btn-light" data-close>Close</button></header><div class="demo-body">This application is shown as a launcher preview.</div>';
 dlg.querySelector('h2').textContent=name;dlg.showModal();
});
refreshDirectory();
