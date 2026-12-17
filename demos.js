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
function directory(){
 const customers=app==='Customer Master',records=customers?db.customers:db.specs;
 const heads=customers?['Account name','Contact','City']:['Finish name','System','Gloss'];
 const values=records[editing]||['','',''];
 return table([...heads,'Action'],records.map((r,i)=>[...r.map(esc),action('Edit',i)]))+form((editing===null?'Add ':'Edit ')+(customers?'customer':'finish'),heads.map((h,i)=>field(h,input('v'+i,values[i],'text','maxlength="80"'))),'Save record');
}
function orderTable(orders,actions){
 return table(['Order','Customer / finish','Weight','Stage','Production slot',...(actions?['Action']:[])],orders.map(o=>[o[0],esc(db.customers[o[1]][0])+'<small>'+esc(db.specs[o[2]][0])+'</small>',fmt(o[3])+' lb',esc(o[4]),o[5]?esc(o[5]+' · '+o[6]):'Unscheduled',...(actions?[o[4]==='Shipped'?'Complete':action(o[4]==='Entered'?'Schedule':o[4]==='Scheduled'?'Mark coated':'Mark shipped',db.orders.indexOf(o))]:[])]));
}
function orders(){
 if(app==='Order Entry')return form('Create customer order',[field('Customer',select('customer',opts(db.customers.map(r=>r[0])))),field('Finish',select('finish',opts(db.specs.map(r=>r[0])))),field('Weight (lb)',input('weight','','number','min="1" max="1000000" step="1"'))],'Create order')+orderTable(db.orders,false);
 if(app==='Order Tracking'&&editing===null)return orderTable(db.orders,true);
 const eligible=db.orders.filter(o=>o[4]==='Entered'||o[4]==='Scheduled');
 const choices=editing===null?eligible:[db.orders[editing]];
 return (choices.length?form('Assign production slot',[field('Order',select('order',choices.map(o=>'<option value="'+db.orders.indexOf(o)+'">'+o[0]+'</option>').join(''))),field('Coating line',select('line','<option>Line A</option><option>Line B</option>')),field('Run date',input('date','2026-12-18','date'))],'Save schedule'):'')+orderTable(db.orders.filter(o=>o[4]==='Scheduled').sort((a,b)=>a[6].localeCompare(b[6])),false);
}
function inventory(){
 return table(['Coil','Material','Width','Weight','Location','Action'],db.coils.map((c,i)=>[c[0],c[1],c[2]+' in',fmt(c[3])+' lb',esc(c[4]),action('Move coil',i)]))+(editing===null?'':form('Move '+db.coils[editing][0],[field('Destination',select('bay',['Bay A','Bay B','Bay C'].filter(b=>b!==db.coils[editing][4]).map(b=>'<option>'+b+'</option>').join('')))],'Confirm move'));
}
function report(){
 const data=historyRows.filter(r=>!line||line===r[1]),total=i=>data.reduce((a,r)=>a+r[i],0);
 const prod=app==='Production Reports',quality=app==='Quality Reports';
 const metrics=prod?[['Coated weight',fmt(total(3))+' lb'],['Runs',data.length],['Average run',fmt(Math.round(total(3)/data.length))+' lb']]:quality?[['Inspections',total(4)],['Passed',total(5)],['Pass rate',(100*total(5)/total(4)).toFixed(1)+'%']]:[['Dispatches',total(6)],['On time',total(7)],['Late',total(6)-total(7)]];
 return '<div class="report-tools">'+field('Coating line',select('reportLine',['','Line A','Line B'].map(v=>'<option value="'+v+'" '+(line===v?'selected':'')+'>'+(v||'All lines')+'</option>').join('')))+'</div><div class="metrics">'+metrics.map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>'+table(['Date','Line','Finish',...(prod?['Coated weight']:quality?['Inspected','Passed']:['Dispatched','On time'])],data.map(r=>[...r.slice(0,3),...(prod?[fmt(r[3])+' lb']:quality?r.slice(4,6):r.slice(6))]));
}
function draw(){
 dlg.innerHTML='<header class="demo-head"><div><span class="eyebrow">'+esc(category)+' · SAMPLE DATA</span><h2 id="demo-title">'+esc(app)+'</h2></div><button class="btn btn-light" data-close>Close</button></header><div class="demo-body"><p role="status">'+esc(notice)+'</p>'+(category==='Reporting'?report():category==='Data maintenance'?directory():app==='Coil Inventory'?inventory():orders())+'</div>';
}
function save(message){
 notice=message;try{localStorage.setItem('precoat-demo-v1',JSON.stringify(db))}catch{notice+=' Changes last for this session.'}
 editing=null;draw();
}
document.addEventListener('click',e=>{
 const card=e.target.closest('.app');if(!card)return;
 app=card.querySelector('strong').textContent;category=card.querySelector('small').textContent;editing=null;line='';notice='';draw();dlg.showModal();
});
dlg.addEventListener('click',e=>{
 if(e.target.closest('[data-close]')||e.target===dlg){dlg.close();return}
 const btn=e.target.closest('[data-id]');if(!btn)return;
 editing=Number(btn.dataset.id);
 if(app==='Order Tracking'&&db.orders[editing][4]!=='Entered'){
 const o=db.orders[editing];o[4]=stages[stages.indexOf(o[4])+1];save(o[0]+' is now '+o[4].toLowerCase()+'.');return;
 }
 draw();const el=dlg.querySelector('form input,form select');if(el)el.focus();
});
dlg.addEventListener('change',e=>{if(e.target.name==='reportLine'){line=e.target.value;draw();dlg.querySelector('[name=reportLine]').focus()}});
dlg.addEventListener('submit',e=>{
 e.preventDefault();const f=new FormData(e.target),val=k=>String(f.get(k)).trim();
 if(category==='Data maintenance'){
 const records=app==='Customer Master'?db.customers:db.specs;const row=[0,1,2].map(i=>val('v'+i));if(row.some(v=>!v)){notice='Enter a value for each field.';dlg.querySelector('[role=status]').textContent=notice;return}
 records[editing??records.length]=row;save(row[0]+' saved.');
 }else if(app==='Order Entry'){
 const id='SO-'+(4101+db.orders.length);db.orders.unshift([id,+val('customer'),+val('finish'),+val('weight'),'Entered','','']);save(id+' created. Open Order Tracking to schedule it.');
 }else if(app==='Coil Inventory'){const c=db.coils[editing];c[4]=val('bay');save(c[0]+' moved to '+c[4]+'.')}
 else{const o=db.orders[+val('order')];o.splice(4,3,'Scheduled',val('line'),val('date'));save(o[0]+' scheduled on '+o[5]+'.')}
});
