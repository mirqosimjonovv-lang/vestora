/* Profile and checkout address selectors. */
function normalizeRegion(s){
  return String(s||'').toLowerCase().replace(/[’‘ʻʼ'`]/g,"'").trim();
}
function districtsFor(region){
  const key=Object.keys(uzDistricts).find(k=>normalizeRegion(k)===normalizeRegion(region));
  return key?uzDistricts[key]:[];
}
function fillDistricts(select,region,selected=''){
  select.replaceChildren(new Option('Tuman yoki shaharni tanlang',''));
  for(const name of districtsFor(region))select.add(new Option(name,name));
  if(Array.from(select.options).some(o=>o.value===selected))select.value=selected;
}
profile=function(){
  dialog('Shaxsiy profil',
    '<form id="profileAddressForm">'+
    '<label for="profileName">Ism</label><input id="profileName" required autocomplete="name" value="'+esc(user.name)+'">'+
    '<label for="profilePhone">Telefon</label><input id="profilePhone" type="tel" required autocomplete="tel" value="'+esc(user.phone)+'">'+
    '<label for="profileRegion">Viloyat yoki hudud</label><select id="profileRegion" required></select>'+
    '<label for="profileDistrict">Tuman yoki shahar</label><select id="profileDistrict" required></select>'+
    '<label for="profileDetail">Mahalla, ko‘cha va uy</label><input id="profileDetail" required placeholder="Mahalla, ko‘cha, uy raqami" value="'+esc(user.detail||(!user.region?user.address:'')||'')+'">'+
    '<button class="primary" type="submit">Profilni saqlash</button></form>'+
    '<h3>Buyurtmalarim</h3>'+orders.filter(o=>o.phone===user.phone).map(o=>'<div class="lineitem">#'+esc(o.id)+' · '+esc(o.status)+' · '+money(o.total)+'</div>').join('')+
    '<p class="small">Profil shu brauzerda saqlanadi.</p>');
  const region=document.getElementById('profileRegion'),district=document.getElementById('profileDistrict');
  region.add(new Option('Viloyat yoki hududni tanlang',''));
  for(const name of Object.keys(uzDistricts))region.add(new Option(name,name));
  const saved=Object.keys(uzDistricts).find(k=>normalizeRegion(k)===normalizeRegion(user.region));
  if(saved)region.value=saved;
  fillDistricts(district,region.value,user.district);
  region.onchange=()=>fillDistricts(district,region.value);
  document.getElementById('profileAddressForm').onsubmit=e=>{
    e.preventDefault();
    const detail=document.getElementById('profileDetail').value.trim();
    user={...user,name:document.getElementById('profileName').value.trim(),
      phone:document.getElementById('profilePhone').value.trim(),
      region:region.value,district:district.value,detail,
      address:[region.value,district.value,detail].filter(Boolean).join(', ')};
    save('user',user);closeDialog();notify('Profil manzili saqlandi');
  };
};
const checkoutBeforeProfileAddress=checkout;
checkout=function(){
  checkoutBeforeProfileAddress();
  const city=document.getElementById('citySelect'),address=document.getElementById('caddress');
  if(!city||!address)return;
  const district=document.createElement('select');
  district.id='checkoutDistrict';district.required=true;
  const label=document.createElement('label');label.htmlFor=district.id;label.textContent='Tuman yoki shahar';
  city.insertAdjacentElement('afterend',label);label.insertAdjacentElement('afterend',district);
  const broad=Array.from(city.options).find(o=>o.textContent==='O‘zbekiston bo‘ylab');
  if(broad)broad.remove();
  function updateDistricts(selected=''){
    const region=city.value!==''?deliveryCities[Number(city.value)]?.[0]:'';
    fillDistricts(district,region,selected);
  }
  city.required=true;
  city.addEventListener('change',()=>updateDistricts());
  const option=Array.from(city.options).find(o=>o.value!==''&&normalizeRegion(o.textContent)===normalizeRegion(user.region));
  if(option){
    city.value=option.value;city.dispatchEvent(new Event('change'));
    updateDistricts(user.district||'');
    if(user.detail)address.value=user.detail;
  }else updateDistricts();
  city.form.addEventListener('submit',()=>{
    const region=city.options[city.selectedIndex]?.textContent||'';
    let detail=address.value.trim();
    if(detail.startsWith(region+', '))detail=detail.slice(region.length+2);
    address.dataset.detail=detail;
    address.value=[region,district.value,detail].filter(Boolean).join(', ');
  },true);
};
const placeOrderBeforeProfileAddress=placeOrder;
placeOrder=function(){
  const city=document.getElementById('citySelect'),district=document.getElementById('checkoutDistrict');
  const data=city&&district?{
    region:city.options[city.selectedIndex]?.textContent||'',
    district:district.value,detail:document.getElementById('caddress').dataset.detail||''
  }:null;
  const before=orders.length;
  placeOrderBeforeProfileAddress();
  if(data&&orders.length>before){user={...user,...data};save('user',user)}
};
