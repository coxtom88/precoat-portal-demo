const stages=['Entered','Scheduled','Coated','Shipped'];
const initial={
 customers:[['Northline Panels','Avery Reed','St. Louis'],['Summit Building Supply','Jordan Park','Chicago'],['Prairie Fabrication','Sam Ellis','Tulsa']],
 specs:[['Harbor Blue','Polyester','Low gloss'],['Slate Gray','PVDF','Matte'],['Alpine White','SMP','Satin']],
 coils:[['CL-2401','Galvanized steel',48,18400,'Bay A'],['CL-2402','Aluminum',42,13600,'Bay B'],['CL-2403','Galvanized steel',36,15900,'Bay A'],['CL-2404','Cold rolled steel',48,20100,'Bay C']],
 orders:[['SO-4101',0,0,12000,'Scheduled','Line A','2026-12-18'],['SO-4102',1,2,16000,'Entered','',''],['SO-4103',2,1,9500,'Coated','Line B','2026-12-16'],['SO-4104',1,0,8000,'Shipped','Line A','2026-12-15']]
};
let db=structuredClone(initial);
try{const saved=localStorage.getItem('precoat-demo-v1');if(saved)db=JSON.parse(saved)}catch{}
const historyRows=[
 ['2026-12-14','Line A','Harbor Blue',17800,24,24,3,3],['2026-12-14','Line B','Slate Gray',14600,20,19,2,2],
 ['2026-12-15','Line A','Alpine White',19300,26,25,4,3],['2026-12-15','Line B','Harbor Blue',15800,21,21,2,2],
 ['2026-12-16','Line A','Slate Gray',18200,25,24,3,3],['2026-12-16','Line B','Alpine White',16900,22,22,3,2]];
const dlg=document.querySelector('dialog');
dlg.classList.add('workspace');
dlg.setAttribute('aria-labelledby','demo-title');
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=v=>Number(v).toLocaleString('en-US');
const opts=values=>values.map((v,i)=>'<option value="'+i+'">'+esc(v)+'</option>').join('');
const field=(label,control)=>'<label>'+label+control+'</label>';
const input=(name,value='',type='text',attrs='')=>'<input class="form-control" required name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'>';
const select=(name,options)=>'<select class="form-select" name="'+name+'">'+options+'</select>';
const action=(label,id)=>'<button type="button" class="btn btn-outline-primary btn-sm" data-id="'+id+'">'+label+'</button>';
const table=(heads,rows)=>'<div class="table-wrap"><table class="table"><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const form=(heading,fields,button)=>'<form class="demo-form"><h3>'+heading+'</h3><div class="fields">'+fields.join('')+'</div><button class="btn btn-primary">'+button+'</button></form>';
let app,category,editing=null,line='',notice='';
const orderForCoil={'CL-2401':'SO-4101','CL-2402':'SO-4102','CL-2403':'SO-4103','CL-2404':'SO-4104','CL-2418':'SO-4218Q'};
if(!db.inspections){
 db.coils.push(['CL-2418','Galvanized steel',48,18200,'Bay C']);
 db.orders.unshift(['SO-4218Q',0,0,18200,'Coated','Line B','2026-12-16']);
 db.inspections={'CL-2418':[{kind:'Hold',note:'Harbor Blue finish has visible streaking along the drive-side edge.',at:'2026-12-16T15:30:00Z'}]};
}
let traced='',traceSearch='';
function history(id){return db.inspections[id]||[]}
function held(id){const entries=history(id);return entries.length>0&&entries.at(-1).kind!=='Released'}
function linkedCoil(order){return db.coils.find(c=>orderForCoil[c[0]]===order[0])?.[0]}
function traceButton(id){return '<button class="btn btn-link btn-sm px-0" type="button" data-trace="'+esc(id)+'">'+esc(id)+'</button>'}
function traceView(){
 const coil=db.coils.find(c=>c[0]===traced);
 if(!coil)return '<form class="demo-form"><label>Find a coil or order'+input('traceQuery',traceSearch,'search','placeholder="Coil or order ID"')+'</label><button class="btn btn-primary mt-2">Search</button></form>'+table(['Coil','Order','Quality'],db.coils.filter(c=>(c[0]+' '+orderForCoil[c[0]]).toLowerCase().includes(traceSearch.toLowerCase())).map(c=>[traceButton(c[0]),esc(orderForCoil[c[0]]),held(c[0])?'On hold':'No active hold']));
 const order=db.orders.find(o=>o[0]===orderForCoil[traced]);
 const entries=history(traced),last=entries.at(-1),blocked=held(traced);
 const reason=entries.findLast(x=>x.kind==='Hold');
 const details=[['Order',order[0]],['Customer',db.customers[order[1]][0]],['Finish',db.specs[order[2]][0]],['Production',order[5]?order[5]+' · '+order[6]:'Unscheduled'],['Location',coil[4]],['Shipment',blocked?'Blocked by quality hold':order[4]==='Shipped'?'Shipped':'Pending']];
 const timeline=entries.map(x=>'<li><strong>'+esc(x.kind)+'</strong> · '+esc(new Date(x.at).toLocaleString())+'<br>'+esc(x.note)+'</li>').join('');
 let controls='';
 if(order[4]==='Coated'){
 if(!blocked)controls=form('Place a quality hold',[field('Reason',input('reason','','text','maxlength="240"'))],'Place hold');
 else if(last.kind==='Passed')controls='<button class="btn btn-primary" data-release>Release coil for shipment</button>';
 else controls=form('Record reinspection',[field('Result',select('result','<option value="">Choose result</option><option>Passed</option><option>Failed</option>')),field('Inspection findings',input('findings','','text','maxlength="240"'))],'Save reinspection');
 }
 return '<div class="d-flex gap-3 mb-3"><button class="btn btn-outline-primary btn-sm" data-lookup>Find another coil</button><button class="btn btn-outline-primary btn-sm" data-orders>Order tracking</button></div><h3>'+esc(traced)+'</h3>'+(blocked?'<div class="alert alert-warning"><strong>Quality hold · shipment blocked</strong><br>'+esc(reason.note)+'</div>':'')+'<dl class="metrics">'+details.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl><h4>Inspection history</h4>'+(timeline?'<ol>'+timeline+'</ol>':'<p>No inspections recorded.</p>')+controls;
}
function traceClick(e){
 const button=e.target.closest('[data-trace],[data-lookup],[data-orders],[data-release]');if(!button)return false;
 if(button.hasAttribute('data-release')){
 if(!held(traced)||history(traced).at(-1).kind!=='Passed')return true;
 history(traced).push({kind:'Released',note:'Cleared for shipment after passing reinspection.',at:new Date().toISOString()});save('Coil released. Shipping is now available in Order Tracking.');return true;
 }
 editing=null;notice='';traced=button.dataset.trace||'';traceSearch='';
 launcherName='';
 if(button.hasAttribute('data-orders')){app='Order Tracking';category='Order management'}else{app='Coil Journey';category='Operations'}
 draw();dlg.querySelector('h2').tabIndex=-1;dlg.querySelector('h2').focus();return true;
}
function traceSubmit(val){
 if(!traced){traceSearch=val('traceQuery');const match=db.coils.find(c=>[c[0],orderForCoil[c[0]]].some(v=>v.toLowerCase()===traceSearch.toLowerCase()));if(match)traced=match[0];notice=!match&&!db.coils.some(c=>(c[0]+' '+orderForCoil[c[0]]).toLowerCase().includes(traceSearch.toLowerCase()))?'No matching coil or order.':'';draw();return}
 const order=db.orders.find(o=>o[0]===orderForCoil[traced]);if(order?.[4]!=='Coated')return;
 const blocked=held(traced),kind=blocked?val('result'):'Hold',note=val(blocked?'findings':'reason');
 if(!note||(blocked&&!['Failed','Passed'].includes(kind))){notice='Enter findings and choose a result when reinspecting.';dlg.querySelector('[role=status]').textContent=notice;return}
 (db.inspections[traced]??=[]).push({kind,note,at:new Date().toISOString()});
 save(kind==='Passed'?'Reinspection passed. Release the coil when ready.':kind==='Failed'?'Reinspection failed. The shipment remains blocked.':'Quality hold recorded.');
}

function directory(){
 const customers=app==='Customer Master',records=customers?db.customers:db.specs;
 const heads=customers?['Account name','Contact','City']:['Finish name','System','Gloss'];
 const values=records[editing]||['','',''];
 return table([...heads,'Action'],records.map((r,i)=>[...r.map(esc),action('Edit',i)]))+form((editing===null?'Add ':'Edit ')+(customers?'customer':'finish'),heads.map((h,i)=>field(h,input('v'+i,values[i],'text','maxlength="80"'))),'Save record');
}
function orderTable(orders,actions){
 return table(['Order','Customer / finish','Weight','Stage','Production slot',...(actions?['Action']:[])],orders.map(o=>[o[0],esc(db.customers[o[1]][0])+'<small>'+esc(db.specs[o[2]][0])+'</small>',fmt(o[3])+' lb',esc(o[4])+(linkedCoil(o)?'<small>'+traceButton(linkedCoil(o))+'</small>':''),o[5]?esc(o[5]+' · '+o[6]):'Unscheduled',...(actions?[held(linkedCoil(o))?'Quality hold':o[4]==='Shipped'?'Complete':action(o[4]==='Entered'?'Schedule':o[4]==='Scheduled'?'Mark coated':'Mark shipped',db.orders.indexOf(o))]:[])]));
}
function orders(){
 if(app==='Order Entry')return form('Create customer order',[field('Customer',select('customer',opts(db.customers.map(r=>r[0])))),field('Finish',select('finish',opts(db.specs.map(r=>r[0])))),field('Weight (lb)',input('weight','','number','min="1" max="1000000" step="1"'))],'Create order')+orderTable(db.orders,false);
 if(app==='Order Tracking'&&editing===null)return '<button class="btn btn-outline-primary mb-3" data-lookup>Find coil or order</button>'+orderTable(db.orders,true);
 const eligible=db.orders.filter(o=>o[4]==='Entered'||o[4]==='Scheduled');
 const choices=editing===null?eligible:[db.orders[editing]];
 return (choices.length?form('Assign production slot',[field('Order',select('order',choices.map(o=>'<option value="'+db.orders.indexOf(o)+'">'+o[0]+'</option>').join(''))),field('Coating line',select('line','<option>Line A</option><option>Line B</option>')),field('Run date',input('date','2026-12-18','date'))],'Save schedule'):'')+orderTable(db.orders.filter(o=>o[4]==='Scheduled').sort((a,b)=>a[6].localeCompare(b[6])),false);
}
function inventory(){
 return '<button class="btn btn-outline-primary mb-3" data-lookup>Search coil journeys</button>'+table(['Coil','Material','Width','Weight','Location','Action'],db.coils.map((c,i)=>[traceButton(c[0]),c[1],c[2]+' in',fmt(c[3])+' lb',esc(c[4]),action('Move coil',i)]))+(editing===null?'':form('Move '+db.coils[editing][0],[field('Destination',select('bay',['Bay A','Bay B','Bay C'].filter(b=>b!==db.coils[editing][4]).map(b=>'<option>'+b+'</option>').join('')))],'Confirm move'));
}
function report(){
 const data=historyRows.filter(r=>!line||line===r[1]),total=i=>data.reduce((a,r)=>a+r[i],0);
 const prod=app==='Production Reports',quality=app==='Quality Reports';
 const metrics=prod?[['Coated weight',fmt(total(3))+' lb'],['Runs',data.length],['Average run',fmt(Math.round(total(3)/data.length))+' lb']]:quality?[['Inspections',total(4)],['Passed',total(5)],['Pass rate',(100*total(5)/total(4)).toFixed(1)+'%']]:[['Dispatches',total(6)],['On time',total(7)],['Late',total(6)-total(7)]];
 return '<div class="report-tools">'+field('Coating line',select('reportLine',['','Line A','Line B'].map(v=>'<option value="'+v+'" '+(line===v?'selected':'')+'>'+(v||'All lines')+'</option>').join('')))+'</div><div class="metrics">'+metrics.map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>'+table(['Date','Line','Finish',...(prod?['Coated weight']:quality?['Inspected','Passed']:['Dispatched','On time'])],data.map(r=>[...r.slice(0,3),...(prod?[fmt(r[3])+' lb']:quality?r.slice(4,6):r.slice(6))]));
}
let launcherName='';
function draw(){
 dlg.dataset.art=launcherName||app;
 dlg.innerHTML='<header class="demo-head"><div><span class="eyebrow">'+esc(category)+' · SAMPLE DATA</span><h2 id="demo-title">'+esc(app)+'</h2></div><button class="btn btn-light" data-close>Close</button></header><div class="demo-body"><p role="status">'+esc(notice)+'</p>'+(app==='Coil Journey'?traceView():category==='Reporting'?report():category==='Data maintenance'?directory():app==='Coil Inventory'?inventory():orders())+'</div>';
}
function save(message){
 notice=message;try{localStorage.setItem('precoat-demo-v1',JSON.stringify(db))}catch{notice+=' Changes last for this session.'}
 editing=null;draw();
}
document.addEventListener('click',e=>{
 const card=e.target.closest('.app');if(!card)return;
 launcherName=card.dataset.launcherName||'';
 app=card.querySelector('strong').textContent;category=card.querySelector('small').textContent;editing=null;line='';notice='';traced='';traceSearch='';draw();dlg.showModal();
});
dlg.addEventListener('click',e=>{
 if(e.target.closest('[data-close]')||e.target===dlg){dlg.close();return}
 if(traceClick(e))return;
 const btn=e.target.closest('[data-id]');if(!btn)return;
 editing=Number(btn.dataset.id);
 if(app==='Order Tracking'&&db.orders[editing][4]!=='Entered'){
 const o=db.orders[editing];if(held(linkedCoil(o))||o[4]==='Shipped'){editing=null;draw();return}o[4]=stages[stages.indexOf(o[4])+1];save(o[0]+' is now '+o[4].toLowerCase()+'.');return;
 }
 draw();const el=dlg.querySelector('form input,form select');if(el)el.focus();
});
dlg.addEventListener('change',e=>{if(e.target.name==='reportLine'){line=e.target.value;draw();dlg.querySelector('[name=reportLine]').focus()}});
dlg.addEventListener('submit',e=>{
 e.preventDefault();const f=new FormData(e.target),val=k=>String(f.get(k)).trim();
 if(app==='Coil Journey'){traceSubmit(val);return}
 if(category==='Data maintenance'){
 const records=app==='Customer Master'?db.customers:db.specs;const row=[0,1,2].map(i=>val('v'+i));if(row.some(v=>!v)){notice='Enter a value for each field.';dlg.querySelector('[role=status]').textContent=notice;return}
 records[editing??records.length]=row;save(row[0]+' saved.');
 }else if(app==='Order Entry'){
 const id='SO-'+(1+Math.max(...db.orders.filter(o=>/^SO-\d+$/.test(o[0])).map(o=>Number(o[0].slice(3)))));db.orders.unshift([id,+val('customer'),+val('finish'),+val('weight'),'Entered','','']);save(id+' created. Open Order Tracking to schedule it.');
 }else if(app==='Coil Inventory'){const c=db.coils[editing];c[4]=val('bay');save(c[0]+' moved to '+c[4]+'.')}
 else{const o=db.orders[+val('order')];o.splice(4,3,'Scheduled',val('line'),val('date'));save(o[0]+' scheduled on '+o[5]+'.')}
});
