/* OpenFreeMap delivery picker. No API key required. */
let freeMap=null, freeMarker=null, freeMapLibrary=null, freeMapRun=0;
const closeBeforeFreeMap=closeDialog;
function disposeFreeMap(){
  freeMapRun++;
  if(freeMarker){freeMarker.remove();freeMarker=null}
  if(freeMap){freeMap.remove();freeMap=null}
}
closeDialog=function(){disposeFreeMap();closeBeforeFreeMap()};
function loadMapLibre(){
  if(window.maplibregl)return Promise.resolve(window.maplibregl);
  if(freeMapLibrary)return freeMapLibrary;
  freeMapLibrary=new Promise((resolve,reject)=>{
    const css=document.createElement('link');
    css.rel='stylesheet';
    css.href='https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css';
    document.head.appendChild(css);
    const js=document.createElement('script');
    js.src='https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js';
    const timer=setTimeout(()=>reject(new Error('MapLibre yuklanmadi')),15000);
    js.onload=()=>{clearTimeout(timer);window.maplibregl?resolve(window.maplibregl):reject(new Error('MapLibre mavjud emas'))};
    js.onerror=()=>{clearTimeout(timer);reject(new Error('MapLibre yuklanmadi'))};
    document.head.appendChild(js);
  }).catch(e=>{freeMapLibrary=null;throw e});
  return freeMapLibrary;
}
mountDeliveryMap=async function(){
  disposeFreeMap();
  const run=freeMapRun,box=document.getElementById('map');
  const city=document.getElementById('citySelect'),status=document.getElementById('location');
  box.style.height='300px';box.textContent='OpenFreeMap yuklanmoqda…';
  const controls=document.createElement('div');
  controls.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin:8px 0';
  controls.innerHTML='<button type="button" class="pill" id="gpsButton">📍 Joylashuvimni olish</button><button type="button" class="textbtn" id="mapAlternative">Muqobil manzil kiritish</button>';
  box.insertAdjacentElement('afterend',controls);
  document.getElementById('mapAlternative').onclick=()=>{
    disposeFreeMap();
    controls.remove();
    box.replaceWith(Object.assign(document.createElement('div'),{id:'map'}));
    showMapPreview();
  };
  status.textContent='Xaritadan uyingiz joylashuvini bosing.';
  let pendingCity=null;
  function selectPoint(lng,lat){
    if(!Number.isFinite(lat)||!Number.isFinite(lng))return;
    coords=[lat,lng];
    status.textContent='Belgilandi: '+lat.toFixed(5)+', '+lng.toFixed(5);
    if(!freeMap)return;
    if(!freeMarker){
      freeMarker=new maplibregl.Marker({color:'#203c32',draggable:true}).setLngLat([lng,lat]).addTo(freeMap);
      freeMarker.on('dragend',()=>{
        const p=freeMarker.getLngLat();coords=[p.lat,p.lng];
        status.textContent='Belgilandi: '+p.lat.toFixed(5)+', '+p.lng.toFixed(5);
      });
    }else freeMarker.setLngLat([lng,lat]);
  }
  city.onchange=()=>{
    if(city.value==='')return;
    const c=deliveryCities[Number(city.value)];
    coords=null;
    if(freeMarker){freeMarker.remove();freeMarker=null}
    pendingCity=[c[2],c[1]];
    if(freeMap)freeMap.flyTo({center:pendingCity,zoom:11});
    status.textContent=c[0]+' tanlandi. Xaritadan aniq joyni belgilang.';
  };
  document.getElementById('gpsButton').onclick=()=>{
    if(!navigator.geolocation){status.textContent='Bu brauzer GPS’ni qo‘llamaydi.';return}
    status.textContent='Joylashuv so‘ralmoqda…';
    navigator.geolocation.getCurrentPosition(p=>{
      if(!box.isConnected)return;
      const lng=p.coords.longitude,lat=p.coords.latitude;
      selectPoint(lng,lat);pendingCity=[lng,lat];
      if(freeMap)freeMap.flyTo({center:[lng,lat],zoom:16});
    },()=>{if(box.isConnected)status.textContent='Joylashuv olinmadi. Brauzer ruxsatini tekshiring yoki xaritadan tanlang.'},{timeout:10000});
  };
  function fallback(){
    if(run!==freeMapRun||!box.isConnected)return;
    disposeFreeMap();controls.remove();
    const replacement=document.createElement('div');replacement.id='map';box.replaceWith(replacement);
    showMapPreview();
    status.textContent='OpenFreeMap yuklanmadi. Yandex xaritasi orqali muqobil tanlash mumkin.';
  }
  try{
    const lib=await loadMapLibre();
    if(run!==freeMapRun||!box.isConnected)return;
    box.textContent='';
    freeMap=new lib.Map({
      container:box,style:'https://tiles.openfreemap.org/styles/liberty',
      center:pendingCity||[69.2797,41.3111],zoom:11,attributionControl:true
    });
    freeMap.addControl(new lib.NavigationControl(),'top-right');
    freeMap.on('click',e=>selectPoint(e.lngLat.lng,e.lngLat.lat));
    let loaded=false;
    freeMap.on('load',()=>{
      loaded=true;freeMap?.resize();
      if(coords)selectPoint(coords[1],coords[0]);
    });
    setTimeout(()=>{if(!loaded&&run===freeMapRun)fallback()},20000);
    setTimeout(()=>{if(run===freeMapRun)freeMap?.resize()},250);
  }catch{fallback()}
};
