/* Map preview and manual location entry for environments without an API map. */
const apiDeliveryMap=mountDeliveryMap;
mountDeliveryMap=function(){
  if(getYandexKey()){apiDeliveryMap();return}
  showMapPreview();
};
function showMapPreview(){
  const box=document.getElementById('map');
  box.style.height='260px';
  const frame=document.createElement('iframe');
  frame.title='Yandex xarita ko‘rinishi';
  frame.style.cssText='width:100%;height:100%;border:0;border-radius:5px';
  frame.src='https://yandex.com/map-widget/v1/?ll=69.2797%2C41.3111&z=11';
  box.replaceChildren(frame);
  const city=document.getElementById('citySelect');
  const link=document.createElement('a');
  link.textContent='Yandex Maps’da alohida ochish ↗';
  link.target='_blank';link.rel='noopener';
  link.href='https://yandex.com/maps/?ll=69.2797%2C41.3111&z=11';
  box.insertAdjacentElement('afterend',link);
  city.onchange=()=>{
    if(city.value==='')return;
    const c=deliveryCities[Number(city.value)],ll=c[2]+','+c[1];
    frame.src='https://yandex.com/map-widget/v1/?ll='+encodeURIComponent(ll)+'&z=11';
    link.href='https://yandex.com/maps/?ll='+encodeURIComponent(ll)+'&z=11';
  };
  document.getElementById('location').textContent='Bu xarita ko‘rinishi. Aniq nuqtani quyida koordinata orqali kiriting.';
  const panel=document.createElement('div');
  panel.innerHTML='<label for="manualCoords">Koordinata (ixtiyoriy)</label><input id="manualCoords" placeholder="41.3111, 69.2797"><button type="button" class="textbtn" id="useCoords">Joylashuvni belgilash</button><p class="small" id="coordsHelp">Yandex xaritasida joyning koordinatasini olib, kenglik va uzunlik tartibida kiriting. To‘liq manzilni ham yozing.</p>';
  document.getElementById('location').insertAdjacentElement('afterend',panel);
  document.getElementById('useCoords').onclick=()=>{
    const parts=document.getElementById('manualCoords').value.trim().split(/\s*,\s*/).map(Number);
    const [lat,lng]=parts;
    if(parts.length!==2||!Number.isFinite(lat)||!Number.isFinite(lng)||lat<35||lat>47||lng<55||lng>75){
      document.getElementById('coordsHelp').textContent='Masalan: 41.3111, 69.2797 shaklida kiriting.';
      return;
    }
    coords=[lat,lng];
    document.getElementById('location').textContent='Belgilandi: '+lat+', '+lng;
    frame.src='https://yandex.com/map-widget/v1/?ll='+encodeURIComponent(lng+','+lat)+'&z=16';
    link.href='https://yandex.com/maps/?ll='+encodeURIComponent(lng+','+lat)+'&z=16';
  };
}
