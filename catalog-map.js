/* Catalog expansion and delivery map for the VESTORA browser demo. */
const extraCatalog = [
  ['Ayollar','Klassik bej palto',980000,'photo-1539533018447-63fcce2678e3'],
  ['Ayollar','Qishki uzun palto',1080000,'photo-1543076447-215ad9ba6923'],
  ['Ayollar','Yumshoq sviter',460000,'photo-1434389677669-e08b4cac3105'],
  ['Ayollar','Kundalik futbolka',190000,'photo-1562157873-818bc0726f68'],
  ['Ayollar','Klassik jinsi shim',410000,'photo-1542272604-787c3835535d'],
  ['Ayollar','Nafis uzun ko‘ylak',740000,'photo-1515372039744-b8f02a3ae446'],
  ['Ayollar','Yengil ko‘ylak',520000,'photo-1496747611176-843222e1e57c'],
  ['Ayollar','Shahar uslubidagi kurtka',820000,'photo-1591047139829-d91aecb6caea'],
  ['Ayollar','Klassik oq ko‘ylak',340000,'photo-1598033129183-c4f50c736f10'],
  ['Ayollar','Qishki moda to‘plami',890000,'photo-1483985988355-763728e1935b'],
  ['Erkaklar','Qalin qishki kurtka',890000,'photo-1551028719-00167b16eac5'],
  ['Erkaklar','Klassik palto',1190000,'photo-1539533018447-63fcce2678e3'],
  ['Erkaklar','Kundalik futbolka',180000,'photo-1521572163474-6864f9cf17ab'],
  ['Erkaklar','Jinsi shim',430000,'photo-1473966968600-fa801b869a1a'],
  ['Erkaklar','Oq klassik ko‘ylak',360000,'photo-1598033129183-c4f50c736f10'],
  ['Erkaklar','Qishki sviter',490000,'photo-1434389677669-e08b4cac3105'],
  ['Erkaklar','Charm kurtka',1250000,'photo-1551028719-00167b16eac5'],
  ['Erkaklar','Kundalik ko‘ylak',380000,'photo-1602810318383-e386cc2a3ccf'],
  ['Erkaklar','Oversize futbolka',220000,'photo-1562157873-818bc0726f68'],
  ['Erkaklar','Kuzgi kurtka',760000,'photo-1591047139829-d91aecb6caea']
];
if (!read('catalogExpanded',false)) {
  extraCatalog.forEach(([cat,name,price,img],i)=>{
    if (!products.some(p=>p.id===100+i)) products.push({id:100+i,cat,name,price,img,off:[10,15,20,25,30][i%5],stock:10+i%12});
  });
  save('products',products);
  save('catalogExpanded',true);
}
const photoAlternatives = {
  Ayollar:['photo-1539533018447-63fcce2678e3','photo-1434389677669-e08b4cac3105','photo-1515372039744-b8f02a3ae446','photo-1496747611176-843222e1e57c'],
  Erkaklar:['photo-1591047139829-d91aecb6caea','photo-1551028719-00167b16eac5','photo-1521572163474-6864f9cf17ab','photo-1598033129183-c4f50c736f10']
};
function garmentFallback(cat) {
  const color=cat==='Ayollar'?'#967b68':'#566b61';
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 510"><defs><linearGradient id="b" x2="1" y2="1"><stop stop-color="#e9e3d6"/><stop offset="1" stop-color="#bdb7a9"/></linearGradient><linearGradient id="g" x2="1" y2=".5"><stop stop-color="'+color+'"/><stop offset="1" stop-color="#403b35"/></linearGradient></defs><path fill="url(#b)" d="M0 0h400v510H0z"/><path d="M145 104l-57 31-52 179 52 17 42-111-8 193h156l-8-193 42 111 52-17-52-179-57-31-55 26z" fill="url(#g)" stroke="#53483d" stroke-width="3"/><path d="M145 104l55 26-24 46-38-56m117-16-55 26 24 46 38-56M200 130v283" fill="none" stroke="#c4b6a2" stroke-width="3"/><g fill="#c4b6a2"><circle cx="208" cy="194" r="3"/><circle cx="208" cy="233" r="3"/><circle cx="208" cy="272" r="3"/></g></svg>';
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
function recoverCatalogPhoto(img) {
  if (!(img instanceof HTMLImageElement)||!img.closest('.photo')) return;
  const p=products.find(x=>x.name===img.alt);
  const alternatives=photoAlternatives[p?.cat]||photoAlternatives.Erkaklar;
  const attempt=Number(img.dataset.attempt||0);
  img.dataset.attempt=String(attempt+1);
  if(attempt<alternatives.length) img.src='https://images.unsplash.com/'+alternatives[attempt]+'?auto=format&fit=crop&w=850&q=85';
  else if(!img.dataset.fallback){img.dataset.fallback='1';img.src=garmentFallback(p?.cat);}
}
document.addEventListener('error',e=>recoverCatalogPhoto(e.target),true);
render();
document.querySelectorAll('.photo img').forEach(img=>{if(img.complete&&!img.naturalWidth)recoverCatalogPhoto(img)});

const deliveryCities=[
  ['Toshkent',41.3111,69.2797],['Samarqand',39.6542,66.9597],
  ['Buxoro',39.7747,64.4286],['Andijon',40.7821,72.3442],
  ['Namangan',40.9983,71.6726],['Farg‘ona',40.3864,71.7864],
  ['Qarshi',38.8606,65.7891],['Nukus',42.4619,59.6166],
  ['Urganch',41.5500,60.6333],['Jizzax',40.1158,67.8422],
  ['Guliston',40.4897,68.7842],['Termiz',37.2242,67.2783],
  ['Navoiy',40.1039,65.3689],['O‘zbekiston bo‘ylab',41.3,64.8]
];
function projectPoint(lat,lng,z){
  const scale=256*2**z, sin=Math.sin(Math.max(-85,Math.min(85,lat))*Math.PI/180);
  return [(lng+180)/360*scale,(0.5-Math.log((1+sin)/(1-sin))/(4*Math.PI))*scale];
}
function unprojectPoint(x,y,z){
  const scale=256*2**z;
  return [Math.atan(Math.sinh(Math.PI*(1-2*y/scale)))*180/Math.PI,((x/scale*360)%360+360)%360-180];
}
function mountDeliveryMap(){
  const box=document.getElementById('map');
  let center=[41.3111,69.2797], zoom=11, drag=null, offline=false, tileErrors=0;
  box.style.cssText+=';position:relative;overflow:hidden;touch-action:none;cursor:crosshair;background:#dce3d7';
  box.innerHTML='<div class="mapTiles"></div><div class="mapPin" style="display:none;position:absolute;transform:translate(-50%,-100%);font-size:28px;pointer-events:none">📍</div><div style="position:absolute;top:8px;right:8px;display:grid;gap:3px"><button type="button" class="mapZoom" data-step="1">+</button><button type="button" class="mapZoom" data-step="-1">−</button></div><div style="position:absolute;bottom:0;right:0;background:#fff9;font-size:10px;padding:2px">© OpenStreetMap contributors</div>';
  const tiles=box.querySelector('.mapTiles'), pin=box.querySelector('.mapPin');
  tiles.style.cssText='position:absolute;inset:0;pointer-events:none';
  const offlineButton=document.createElement('button');
  offlineButton.type='button';offlineButton.textContent='Hududlar';
  offlineButton.style.cssText='position:absolute;left:8px;top:8px;background:white;border:1px solid #b4b4a8;border-radius:4px;padding:5px 9px';
  box.appendChild(offlineButton);
  function showRegions(){
    offline=true;tiles.style.pointerEvents='auto';tiles.innerHTML='';pin.style.display='none';
    offlineButton.textContent='Xaritaga qaytish';
    const sx=lng=>(lng-55)/20*600, sy=lat=>(46-lat)/11*320;
    const outline=[[56,45],[59,45.5],[61,44.7],[63,43.6],[66,42.6],[68,41.5],[70,42.2],[72.5,41.5],[73.1,40.2],[70.5,39.5],[68.4,37],[67,37],[65.5,38.2],[63,39.4],[60,41.2],[58,42],[56,41.5],[56,45]];
    const shape=outline.map(([lng,lat])=>sx(lng)+','+sy(lat)).join(' ');
    tiles.innerHTML='<svg viewBox="0 0 600 320" style="width:100%;height:100%;background:#dce5df"><polygon points="'+shape+'" fill="#b6cbb4" stroke="#647f68" stroke-width="2"/>'+deliveryCities.slice(0,-1).map(([name,lat,lng],i)=>'<g data-city="'+i+'" style="cursor:pointer"><circle cx="'+sx(lng)+'" cy="'+sy(lat)+'" r="6" fill="#203c32" stroke="white" stroke-width="2"/><title>'+esc(name)+'</title></g>').join('')+'</svg>';
    tiles.querySelectorAll('[data-city]').forEach(g=>g.addEventListener('click',e=>{
      e.stopPropagation();const i=Number(g.dataset.city),city=deliveryCities[i];
      coords=city.slice(1);document.getElementById('citySelect').value=String(i);
      document.getElementById('location').textContent=city[0]+' tanlandi. To‘liq manzilni kiriting.';
    }));
  }
  offlineButton.onclick=()=>{
    if(offline){offline=false;tileErrors=0;tiles.style.pointerEvents='none';offlineButton.textContent='Hududlar';draw();}
    else showRegions();
  };
  function draw(){
    if(offline)return;
    const w=box.clientWidth,h=box.clientHeight,[cx,cy]=projectPoint(...center,zoom);
    const left=cx-w/2,top=cy-h/2,n=2**zoom;
    tiles.innerHTML='';
    for(let x=Math.floor(left/256);x<=Math.floor((left+w)/256);x++){
      for(let y=Math.floor(top/256);y<=Math.floor((top+h)/256);y++){
        if(y<0||y>=n)continue;
        const im=document.createElement('img');
        im.alt='';im.draggable=false;
        im.onerror=()=>{if(!offline&&++tileErrors>=3)showRegions()};
        im.style.cssText='position:absolute;width:256px;height:256px;left:'+(x*256-left)+'px;top:'+(y*256-top)+'px';
        im.src='https://tile.openstreetmap.org/'+zoom+'/'+((x%n+n)%n)+'/'+y+'.png';
        tiles.appendChild(im);
      }
    }
    if(coords){const [px,py]=projectPoint(...coords,zoom);pin.style.display='block';pin.style.left=(px-left)+'px';pin.style.top=(py-top)+'px';}
  }
  function mark(point){
    coords=point;
    document.getElementById('location').textContent='Belgilandi: '+coords.map(n=>n.toFixed(5)).join(', ');
    draw();
  }
  box.querySelectorAll('.mapZoom').forEach(b=>{
    b.style.cssText='width:34px;height:34px;background:white;border:1px solid #b4b4a8;border-radius:4px;font-size:20px';
    b.onclick=()=>{zoom=Math.max(5,Math.min(18,zoom+Number(b.dataset.step)));draw()};
  });
  box.addEventListener('pointerdown',e=>{
    if(offline||e.target.closest('button'))return;
    drag={x:e.clientX,y:e.clientY,origin:projectPoint(...center,zoom)};
    box.setPointerCapture(e.pointerId);
  });
  box.addEventListener('pointermove',e=>{
    if(!drag)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)>5){drag.moved=true;center=unprojectPoint(drag.origin[0]-dx,drag.origin[1]-dy,zoom);draw();}
  });
  box.addEventListener('pointerup',e=>{
    if(!drag)return;
    if(!drag.moved){
      const r=box.getBoundingClientRect(),[cx,cy]=projectPoint(...center,zoom);
      mark(unprojectPoint(cx+e.clientX-r.left-r.width/2,cy+e.clientY-r.top-r.height/2,zoom));
    }
    drag=null;
  });
  box.addEventListener('pointercancel',()=>{drag=null});
  document.getElementById('citySelect').onchange=e=>{
    const city=deliveryCities[Number(e.target.value)];
    if(!city||e.target.value==='')return;
    center=city.slice(1);zoom=11;
    if(offline){coords=center;document.getElementById('location').textContent=city[0]+' tanlandi. To‘liq manzilni kiriting.';}
    else mark(center);
  };
  draw();
}
checkout=function(){
  coords=null;
  dialog('Yetkazib berish','<form onsubmit="event.preventDefault();placeOrder()"><label>Ism</label><input id="cname" required value="'+esc(user.name)+'"><label>Telefon</label><input id="cphone" type="tel" required value="'+esc(user.phone)+'"><label>Shahar</label><select id="citySelect"><option value="">Shaharni tanlang</option>'+deliveryCities.map((c,i)=>'<option value="'+i+'">'+esc(c[0])+'</option>').join('')+'</select><label>To‘liq manzil</label><input id="caddress" required value="'+esc(user.address)+'"><p class="small">Xaritani suring va aniq joyni bosing. Xarita internetga ulanadi. Yuklanmasa, shahar va manzilni kiriting.</p><div id="map"></div><div id="location" class="small">Joylashuv belgilanmagan.</div><label>To‘lov usuli</label><select id="payment"><option>Yetkazilganda naqd</option><option>Yetkazilganda karta</option></select><button class="primary">Buyurtmani tasdiqlash · '+money(total())+'</button></form>');
  mountDeliveryMap();
};
document.addEventListener('submit',e=>{
  const city=document.getElementById('citySelect'),address=document.getElementById('caddress');
  if(city&&address&&city.value!==''){
    const name=deliveryCities[Number(city.value)][0];
    if(!address.value.startsWith(name+', '))address.value=name+', '+address.value;
  }
},true);
// Keep a usable banner when the first remote photo is unavailable.
const bannerPhotos=['photo-1539533018447-63fcce2678e3','photo-1543076447-215ad9ba6923','photo-1591047139829-d91aecb6caea'];
function loadBanner(i=0){
  if(i>=bannerPhotos.length)return;
  const url='https://images.unsplash.com/'+bannerPhotos[i]+'?auto=format&fit=crop&w=2200&q=88';
  const image=new Image();
  image.onload=()=>{document.querySelector('.hero').style.backgroundImage='url("'+url+'")'};
  image.onerror=()=>loadBanner(i+1);
  image.src=url;
}
loadBanner();
