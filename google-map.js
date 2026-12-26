/* Google Maps delivery picker. */
const googleMapsKey='AIzaSyBcMLlhqMI9zCr9FPBVxx_2i3tsY7d95SY';
const freeMapFallback=mountDeliveryMap;
const closeBeforeGoogleMap=closeDialog;
let googleMap=null,googlePin=null,googleLoad=null,googleRun=0;
function clearGoogleMap(){
  googleRun++;
  if(googlePin){googlePin.map=null;googlePin=null}
  if(googleMap&&window.google?.maps){google.maps.event.clearInstanceListeners(googleMap)}
  googleMap=null;
}
closeDialog=function(){clearGoogleMap();closeBeforeGoogleMap()};
function loadGoogleMaps(){
  if(window.google?.maps?.Map)return Promise.resolve(window.google.maps);
  if(googleLoad)return googleLoad;
  googleLoad=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    const timer=setTimeout(()=>reject(new Error('Google Maps yuklanmadi')),20000);
    window.vestoraGoogleMapsReady=()=>{
      clearTimeout(timer);
      if(window.google?.maps)resolve(window.google.maps);
      else reject(new Error('Google Maps mavjud emas'));
    };
    script.onerror=()=>{clearTimeout(timer);reject(new Error('Google Maps yuklanmadi'))};
    script.src='https://maps.googleapis.com/maps/api/js?key='+encodeURIComponent(googleMapsKey)+'&libraries=marker&loading=async&callback=vestoraGoogleMapsReady';
    document.head.appendChild(script);
  }).catch(e=>{googleLoad=null;throw e});
  return googleLoad;
}
mountDeliveryMap=async function(){
  clearGoogleMap();disposeFreeMap();
  const run=googleRun,box=document.getElementById('map'),city=document.getElementById('citySelect'),status=document.getElementById('location');
  box.style.height='300px';box.textContent='Google Maps yuklanmoqda…';
  const gps=document.createElement('button');
  gps.type='button';gps.className='pill';gps.textContent='📍 Joylashuvimni olish';
  box.insertAdjacentElement('afterend',gps);
  let center={lat:41.3111,lng:69.2797};
  function mark(p){
    center={lat:p.lat,lng:p.lng};coords=[p.lat,p.lng];
    status.textContent='Belgilandi: '+p.lat.toFixed(5)+', '+p.lng.toFixed(5);
    if(!googleMap)return;
    if(!googlePin){
      googlePin=new google.maps.marker.AdvancedMarkerElement({map:googleMap,position:center,gmpDraggable:true});
      googlePin.addListener('dragend',e=>{if(e.latLng)mark({lat:e.latLng.lat(),lng:e.latLng.lng()})});
    }else googlePin.position=center;
  }
  city.onchange=()=>{
    if(city.value==='')return;
    const c=deliveryCities[Number(city.value)];
    center={lat:c[1],lng:c[2]};coords=null;
    if(googlePin){googlePin.map=null;googlePin=null}
    googleMap?.setCenter(center);googleMap?.setZoom(11);
    status.textContent=c[0]+' tanlandi. Xaritadan aniq joyni belgilang.';
  };
  gps.onclick=()=>{
    if(!navigator.geolocation){status.textContent='GPS bu brauzerda mavjud emas.';return}
    status.textContent='Joylashuv so‘ralmoqda…';
    navigator.geolocation.getCurrentPosition(p=>{
      if(!box.isConnected||run!==googleRun)return;
      const point={lat:p.coords.latitude,lng:p.coords.longitude};
      mark(point);googleMap?.setCenter(point);googleMap?.setZoom(16);
    },()=>{if(box.isConnected)status.textContent='Joylashuv olinmadi. Xaritadan nuqtani tanlang.'},{timeout:10000});
  };
  function fallback(){
    if(run!==googleRun||!box.isConnected)return;
    clearGoogleMap();gps.remove();
    const replacement=document.createElement('div');replacement.id='map';box.replaceWith(replacement);
    freeMapFallback();
    const msg=document.createElement('p');msg.className='small';
    msg.textContent='Google Maps yuklanmadi. Muqobil xarita ochilmoqda.';
    replacement.insertAdjacentElement('beforebegin',msg);
  }
  window.gm_authFailure=fallback;
  try{
    const api=await loadGoogleMaps();
    if(run!==googleRun||!box.isConnected)return;
    const {Map}=await api.importLibrary('maps');
    const {AdvancedMarkerElement}=await api.importLibrary('marker');
    if(run!==googleRun||!box.isConnected)return;
    box.textContent='';
    googleMap=new Map(box,{center,zoom:11,mapId:'DEMO_MAP_ID',mapTypeControl:false,streetViewControl:false});
    googleMap.addListener('click',e=>{if(e.latLng)mark({lat:e.latLng.lat(),lng:e.latLng.lng()})});
    attachLocationSearch(box,city,status,(lat,lng,address,viewport)=>{
      mark({lat,lng});
      if(viewport)googleMap.fitBounds(viewport);
      else{googleMap.setCenter({lat,lng});googleMap.setZoom(15)}
      const field=document.getElementById('caddress');
      if(field&&address&&(!field.value.trim()||field.value===field.dataset.suggestedAddress)){
        field.value=address;field.dataset.suggestedAddress=address;
      }
    });
    if(coords)mark({lat:coords[0],lng:coords[1]});
    window.gm_authFailure=fallback;
    status.textContent='Google Maps’dan uyingiz joylashuvini bosing.';
  }catch{fallback()}
};
if(typeof yandexButton!=='undefined')yandexButton.remove();
