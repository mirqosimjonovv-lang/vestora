const $=id=>document.getElementById(id);
const readLocal=(key,defaultValue)=>{try{return JSON.parse(localStorage.getItem('vestora_'+key))??defaultValue}catch{return defaultValue}};
const writeLocal=(key,value)=>localStorage.setItem('vestora_'+key,JSON.stringify(value));
const escapeText=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const currency=n=>Math.round(Number(n)||0).toLocaleString('uz-UZ')+' so‘m';
const digits=s=>String(s||'').replace(/\D/g,'');
const dateText=s=>s&&!isNaN(new Date(s))?new Date(s).toLocaleString('uz-UZ',{dateStyle:'medium',timeStyle:'short'}):'Sana ko‘rsatilmagan';
const day=s=>{if(!s)return '';const d=new Date(s);return isNaN(d)?'':d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const titles={dashboard:'Bosh sahifa',orders:'Buyurtmalar',customers:'Mijozlar',products:'Mahsulotlar',reports:'Hisobotlar',settings:'Sozlamalar'};
const statuses=['Yangi','Tasdiqlandi','Yetkazilmoqda','Yetkazildi','Bekor qilindi'];
let page='dashboard',orders=[],products=[],customers=[],query='',filterStatus='',from='',to='';
function refreshData(){
  orders=readLocal('orders',[]);products=readLocal('products',[]);
  const directory=new Map();
  for(const c of [...orders.slice().reverse(),...readLocal('customers',[]),readLocal('user',{})]){
    if(!c.phone||!c.name)continue;
    const key=digits(c.phone),old=directory.get(key)||{};
    directory.set(key,{...old,...c,createdAt:old.createdAt||c.createdAt});
  }
  customers=[...directory.values()].map(c=>({...c,orders:orders.filter(o=>digits(o.phone)===digits(c.phone))}));
}
function toast(s){const m=$('message');m.textContent=s;m.classList.add('visible');clearTimeout(window.messageTimer);window.messageTimer=setTimeout(()=>m.classList.remove('visible'),2600)}
function itemName(id){return products.find(p=>p.id===id)?.name||'Mahsulot #'+id}
function filteredOrders(){
  const q=query.toLowerCase();
  return orders.filter(o=>(!filterStatus||o.status===filterStatus)&&
    (!from||day(o.createdAt)>=from)&&(!to||(day(o.createdAt)&&day(o.createdAt)<=to))&&
    (!q||[o.id,o.name,o.phone,o.address].join(' ').toLowerCase().includes(q)));
}
function stats(list){
  const delivered=list.filter(o=>o.status==='Yetkazildi');
  return {revenue:delivered.reduce((a,o)=>a+Number(o.total||0),0),delivered:delivered.length,
    pending:list.filter(o=>['Yangi','Tasdiqlandi','Yetkazilmoqda'].includes(o.status)).length};
}
function cards(entries){return '<div class="cards">'+entries.map(([label,value])=>'<div class="card"><span>'+escapeText(label)+'</span><strong>'+escapeText(value)+'</strong></div>').join('')+'</div>'}
function orderTable(list){
  if(!list.length)return '<p class="empty">Buyurtmalar topilmadi.</p>';
  return '<table><thead><tr><th>Raqam</th><th>Mijoz</th><th>Sana</th><th>Summa</th><th>Holat</th><th></th></tr></thead><tbody>'+
    list.map(o=>'<tr><td>#'+escapeText(o.id)+'</td><td>'+escapeText(o.name)+'</td><td>'+escapeText(dateText(o.createdAt))+'</td><td>'+currency(o.total)+'</td><td><span class="status">'+escapeText(o.status)+'</span></td><td><button class="secondary" data-order="'+escapeText(o.id)+'">Ko‘rish</button></td></tr>').join('')+'</tbody></table>';
}
function searchBar(placeholder){return '<div class="toolbar"><input id="listSearch" type="search" placeholder="'+escapeText(placeholder)+'" value="'+escapeText(query)+'"></div>'}
function showDashboard(){
  const s=stats(orders);
  $('content').innerHTML=cards([['Buyurtmalar',orders.length],['Kutilayotgan',s.pending],['Mijozlar',customers.length],['Yetkazilgan savdo',currency(s.revenue)]])+
    '<section class="panel"><h2>So‘nggi buyurtmalar</h2>'+orderTable(orders.slice(0,8))+
    '<button class="secondary" data-go="orders" style="margin-top:15px">Barcha buyurtmalar</button></section>';
}
function showOrders(){
  $('content').innerHTML='<section class="panel"><div class="toolbar"><input id="listSearch" type="search" placeholder="Raqam, ism yoki telefon" value="'+escapeText(query)+'">'+
    '<select id="statusFilter"><option value="">Barcha holatlar</option>'+statuses.map(s=>'<option '+(s===filterStatus?'selected':'')+'>'+s+'</option>').join('')+'</select></div><div id="orderList">'+orderTable(filteredOrders())+'</div></section>';
}
function showCustomers(){
  $('content').innerHTML='<section class="panel">'+searchBar('Ism, telefon yoki manzil')+'<div id="customerList"></div></section>';
  renderCustomers();
}
function renderCustomers(){
  const q=query.toLowerCase(),list=customers.filter(c=>[c.name,c.phone,c.address].join(' ').toLowerCase().includes(q));
  $('customerList').innerHTML=list.length?'<table><thead><tr><th>Ism</th><th>Telefon</th><th>Manzil</th><th>Buyurtmalar</th><th></th></tr></thead><tbody>'+
    list.map(c=>'<tr><td>'+escapeText(c.name)+'</td><td>'+escapeText(c.phone)+'</td><td>'+escapeText(c.address)+'</td><td>'+c.orders.length+'</td><td><button class="secondary" data-customer="'+escapeText(digits(c.phone))+'">Profil</button></td></tr>').join('')+'</tbody></table>':'<p class="empty">Mijozlar topilmadi.</p>';
}
function showProducts(){
  $('content').innerHTML='<section class="panel">'+searchBar('Mahsulot nomi')+'<button class="primary" data-new-product>Mahsulot qo‘shish</button><div id="productList"></div></section>';
  renderProducts();
}
function renderProducts(){
  const list=products.filter(p=>!p.archived&&p.name.toLowerCase().includes(query.toLowerCase()));
  $('productList').innerHTML=list.length?'<table><thead><tr><th>Nomi</th><th>Toifa</th><th>Narx</th><th>Chegirma</th><th>Ombor</th><th></th></tr></thead><tbody>'+
    list.map(p=>'<tr><td>'+escapeText(p.name)+'</td><td>'+escapeText(p.cat)+'</td><td>'+currency(p.price)+'</td><td>'+Number(p.off||0)+'%</td><td>'+Number(p.stock)+'</td><td><button class="secondary" data-product="'+p.id+'">Tahrirlash</button></td></tr>').join('')+'</tbody></table>':'<p class="empty">Mahsulotlar topilmadi. Do‘kon sahifasini avval oching.</p>';
}
function showReports(){
  $('content').innerHTML='<section class="panel"><div class="toolbar"><label>Boshlanish <input type="date" id="dateFrom" value="'+escapeText(from)+'"></label>'+
    '<label>Tugash <input type="date" id="dateTo" value="'+escapeText(to)+'"></label><button class="secondary" data-export>CSV yuklab olish</button></div>'+
    '<p class="muted">Savdo summasiga faqat yetkazilgan buyurtmalar kiradi. Sanasi eski yozuvlarda bo‘lmasligi mumkin.</p></section><div id="reportContent"></div>';
  renderReport();
}
function reportOrders(){return orders.filter(o=>(!from||day(o.createdAt)>=from)&&(!to||(day(o.createdAt)&&day(o.createdAt)<=to)))}
function renderReport(){
  const list=reportOrders(),s=stats(list),counts=new Map();
  list.filter(o=>o.status==='Yetkazildi').forEach(o=>(o.items||[]).forEach(x=>counts.set(x.id,(counts.get(x.id)||0)+Number(x.qty||0))));
  const best=[...counts].sort((a,b)=>b[1]-a[1]);
  $('reportContent').innerHTML=cards([['Savdo summasi',currency(s.revenue)],['Yetkazilgan',s.delivered],['Kutilayotgan',s.pending],['Jami buyurtma',list.length]])+
    '<section class="panel"><h2>Ko‘p sotilgan mahsulotlar</h2>'+(best.length?'<table><thead><tr><th>Mahsulot</th><th>Soni</th></tr></thead><tbody>'+best.map(([id,n])=>'<tr><td>'+escapeText(itemName(id))+'</td><td>'+n+'</td></tr>').join('')+'</tbody></table>':'<p class="empty">Yetkazilgan savdo hali yo‘q.</p>')+'</section>'+
    '<section class="panel"><h2>Davr buyurtmalari</h2>'+orderTable(list)+'</section>';
}
function render(){
  refreshData();$('pageTitle').textContent=titles[page];
  document.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
  ({dashboard:showDashboard,orders:showOrders,customers:showCustomers,products:showProducts,reports:showReports,settings:showSettings}[page])();
}
function go(p){if(!titles[p])return;page=p;query='';filterStatus='';render()}
function modal(html){$('detailBody').innerHTML=html;if(!$('detailDialog').open)$('detailDialog').showModal()}
function orderDetail(id){
  const o=orders.find(x=>String(x.id)===String(id));if(!o)return;
  const location=Array.isArray(o.coords)?'https://www.google.com/maps?q='+encodeURIComponent(o.coords.join(',')):'';
  modal('<h2>Buyurtma #'+escapeText(o.id)+'</h2><p>'+escapeText(o.name)+' · '+escapeText(o.phone)+'</p>'+
    '<p>'+escapeText(o.address)+'</p><p class="muted">'+escapeText(dateText(o.createdAt))+' · '+escapeText(o.payment)+'</p>'+
    (location?'<p><a href="'+location+'" target="_blank" rel="noopener">Xaritada ko‘rish ↗</a></p>':'')+
    '<h3>Mahsulotlar</h3>'+(o.items||[]).map(x=>'<p>'+escapeText(itemName(x.id))+' · '+escapeText(x.size)+' × '+Number(x.qty)+'</p>').join('')+
    '<strong>'+currency(o.total)+'</strong><form id="orderStatusForm" data-id="'+escapeText(o.id)+'"><label>Holat</label><select name="status">'+
    statuses.map(s=>'<option '+(s===o.status?'selected':'')+'>'+s+'</option>').join('')+'</select><button class="primary">Saqlash</button></form>');
}
function showSettings(){
  $('content').innerHTML='<section class="panel"><h2>Do‘kon ko‘rinishi</h2>'+
    '<p><label><input type="checkbox" id="saleSetting" '+(readLocal('sale',true)?'checked':'')+'> Yangi yil chegirmalari</label></p>'+
    '<p><label><input type="checkbox" id="snowSetting" '+(readLocal('snow',true)?'checked':'')+'> Qor animatsiyasi</label></p>'+
    '<button class="primary" id="saveSettings">Saqlash</button></section>';
}
function customerDetail(phone){
  const c=customers.find(x=>digits(x.phone)===phone);if(!c)return;
  modal('<h2>Mijoz profili</h2><p>'+escapeText(c.name)+'</p><p>'+escapeText(c.phone)+'</p><p>'+escapeText(c.address)+'</p>'+
    '<h3>Buyurtmalar</h3>'+orderTable(c.orders));
}
function productDetail(id){
  const p=products.find(x=>x.id===id)||{name:'',cat:'Ayollar',price:0,off:0,stock:0,img:''};
  modal('<h2>'+ (id?'Mahsulotni tahrirlash':'Yangi mahsulot')+'</h2><form id="productForm" data-id="'+(id||0)+'">'+
    '<label>Nomi</label><input name="name" required value="'+escapeText(p.name)+'">'+
    '<label>Toifa</label><select name="cat">'+['Ayollar','Erkaklar','Oyoq kiyim'].map(c=>'<option '+(c===p.cat?'selected':'')+'>'+c+'</option>').join('')+'</select>'+
    '<label>Narx</label><input name="price" type="number" min="1" required value="'+Number(p.price)+'">'+
    '<label>Chegirma (%)</label><input name="off" type="number" min="0" max="90" required value="'+Number(p.off)+'">'+
    '<label>Omborda</label><input name="stock" type="number" min="0" required value="'+Number(p.stock)+'">'+
    '<label>Rasm manzili</label><input name="img" required value="'+escapeText(p.img)+'">'+
    '<button class="primary">Saqlash</button></form>');
}
function exportReport(){
  const rows=[['Buyurtma','Sana','Holat','Summa'],...reportOrders().map(o=>[o.id,dateText(o.createdAt),o.status,o.total])];
  const csv=rows.map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='vestora-hisobot.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.page)go(b.dataset.page);
  else if(b.dataset.go)go(b.dataset.go);
  else if(b.dataset.order)orderDetail(b.dataset.order);
  else if(b.dataset.customer)customerDetail(b.dataset.customer);
  else if(b.dataset.product)productDetail(Number(b.dataset.product));
  else if(b.hasAttribute('data-new-product'))productDetail(0);
  else if(b.hasAttribute('data-export'))exportReport();
  else if(b.id==='saveSettings'){
    writeLocal('sale',$('saleSetting').checked);writeLocal('snow',$('snowSetting').checked);toast('Sozlamalar saqlandi');
  }
  else if(b.id==='closeDetail')$('detailDialog').close();
});
document.addEventListener('input',e=>{
  if(e.target.id!=='listSearch')return;
  query=e.target.value;
  if(page==='orders')$('orderList').innerHTML=orderTable(filteredOrders());
  if(page==='customers')renderCustomers();
  if(page==='products')renderProducts();
});
document.addEventListener('change',e=>{
  if(e.target.id==='statusFilter'){filterStatus=e.target.value;$('orderList').innerHTML=orderTable(filteredOrders())}
  if(e.target.id==='dateFrom'){from=e.target.value;renderReport()}
  if(e.target.id==='dateTo'){to=e.target.value;renderReport()}
});
document.addEventListener('submit',e=>{
  if(e.target.id==='orderStatusForm'){
    e.preventDefault();const o=orders.find(x=>String(x.id)===e.target.dataset.id);
    if(o){
      const next=new FormData(e.target).get('status');
      if((o.status==='Bekor qilindi')!==(next==='Bekor qilindi')){
        const quantities=new Map();
        for(const item of o.items||[])quantities.set(item.id,(quantities.get(item.id)||0)+Number(item.qty||0));
        const restoring=next==='Bekor qilindi';
        if(!restoring&&[...quantities].some(([id,n])=>(products.find(p=>p.id===id)?.stock??0)<n)){
          toast('Omborda yetarli mahsulot yo‘q');return;
        }
        for(const [id,n] of quantities){const p=products.find(x=>x.id===id);if(p)p.stock=Number(p.stock)+(restoring?n:-n)}
        writeLocal('products',products);
      }
      o.status=next;writeLocal('orders',orders);
    }
    $('detailDialog').close();render();toast('Buyurtma holati saqlandi');
  }
  if(e.target.id==='productForm'){
    e.preventDefault();const f=new FormData(e.target),id=Number(e.target.dataset.id);
    const p={...(products.find(x=>x.id===id)||{}),id:id||Date.now(),name:f.get('name'),cat:f.get('cat'),price:Number(f.get('price')),off:Number(f.get('off')),stock:Number(f.get('stock')),img:f.get('img')};
    if(id)products=products.map(x=>x.id===id?p:x);else products.push(p);
    writeLocal('products',products);$('detailDialog').close();render();toast('Mahsulot saqlandi');
  }
});
window.addEventListener('storage',render);
render();
