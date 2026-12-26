/* Optional Yandex Maps JS API v3 integration. */
const previousDeliveryMap=mountDeliveryMap;
const previousCloseDialog=closeDialog;
let yandexMap=null, yandexMarker=null, yandexLoad=null;
function getYandexKey(){return read('yandexKey','')||'d9d3c292-06d6-4acd-b98d-ca0540fb3098'}
if(!read('yandexKeyProvided',false)){
  save('yandexKey','d9d3c292-06d6-4acd-b98d-ca0540fb3098');
  save('yandexKeyProvided',true);
}
function yandexSettings(){
  const reopenCheckout=!!document.getElementById('citySelect');
  dialog('Yandex xarita sozlamalari',
    '<p class="small">Yandex Maps JavaScript API kalitini quyiga kiriting.</p>'+
    '<form id="yandexSettingsForm"><label for="yandexKeyInput">API kaliti</label>'+
    '<input id="yandexKeyInput" type="password" autocomplete="off" placeholder="Kalitni kiriting">'+
    '<p class="small">Kalit shu brauzerda saqlanadi.</p>'+
    '<button class="primary" type="submit">Saqlash</button>'+
    '<p id="yandexSaveMessage" class="small" role="status"></p></form>');
  const input=document.getElementById('yandexKeyInput');
  input.value=getYandexKey();
  document.getElementById('yandexSettingsForm').onsubmit=e=>{
    e.preventDefault();
    const key=input.value.trim();
    try{
      localStorage.setItem('vestora_yandexKey',JSON.stringify(key));
      if(getYandexKey()!==key)throw new Error('Saqlanmadi');
      if(yandexLoad){location.reload();return}
      closeDialog();
      notify(key?'Yandex sozlamalari saqlandi':'Yandex kaliti olib tashlandi');
      if(reopenCheckout)checkout();
    }catch{
      document.getElementById('yandexSaveMessage').textContent='Brauzer ma’lumotni saqlay olmadi. Saytni start.bat orqali oching.';
    }
  };
  input.focus();
}
const yandexButton=document.createElement('button');
yandexButton.className='plain';yandexButton.textContent='Yandex xarita sozlamalari';
yandexButton.onclick=yandexSettings;
document.querySelector('footer').appendChild(yandexButton);
function loadYandex(key){
  if(yandexLoad)return yandexLoad;
  yandexLoad=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    const timer=setTimeout(()=>reject(new Error('Xarita yuklanmadi')),15000);
    script.src='https://api-maps.yandex.ru/v3/?apikey='+encodeURIComponent(key)+'&lang=en_US';
    script.onload=async()=>{
      try{await window.ymaps3.ready;clearTimeout(timer);resolve(window.ymaps3)}
      catch(e){clearTimeout(timer);reject(e)}
    };
    script.onerror=()=>{clearTimeout(timer);reject(new Error('Xarita yuklanmadi'))};
    document.head.appendChild(script);
  });
  return yandexLoad;
}
closeDialog=function(){
  if(yandexMap){try{yandexMap.destroy()}catch{} yandexMap=null;yandexMarker=null}
  previousCloseDialog();
};
mountDeliveryMap=async function(){
  const box=document.getElementById('map'),key=getYandexKey();
  if(!key){
    if(typeof showMapPreview==='function')showMapPreview();else previousDeliveryMap();
    const b=document.createElement('button');b.type='button';b.className='textbtn';
    b.textContent='Yandex Maps ulash';b.onclick=yandexSettings;
    box.insertAdjacentElement('afterend',b);
    return;
  }
  box.textContent='Yandex xaritasi yuklanmoqda…';
  try{
    const api=await loadYandex(key);
    if(!box.isConnected)return;
    const {YMap,YMapDefaultSchemeLayer,YMapDefaultFeaturesLayer,YMapMarker,YMapListener}=api;
    box.textContent='';box.style.height='260px';
    yandexMap=new YMap(box,{location:{center:[69.2797,41.3111],zoom:11}});
    yandexMap.addChild(new YMapDefaultSchemeLayer({}));
    yandexMap.addChild(new YMapDefaultFeaturesLayer({}));
    function mark(lnglat){
      coords=[lnglat[1],lnglat[0]];
      if(yandexMarker)yandexMarker.update({coordinates:lnglat});
      else{
        const pin=document.createElement('div');pin.textContent='📍';pin.style.fontSize='30px';
        yandexMarker=new YMapMarker({coordinates:lnglat},pin);
        yandexMap.addChild(yandexMarker);
      }
      document.getElementById('location').textContent='Belgilandi: '+coords.map(n=>n.toFixed(5)).join(', ');
    }
    yandexMap.addChild(new YMapListener({layer:'any',onClick:(object,event)=>{
      if(event?.coordinates)mark(event.coordinates);
    }}));
    const city=document.getElementById('citySelect');
    city.onchange=()=>{
      if(city.value==='')return;
      const c=deliveryCities[Number(city.value)],point=[c[2],c[1]];
      yandexMap.setLocation({center:point,zoom:11,duration:300});mark(point);
    };
  }catch(e){
    if(!box.isConnected)return;
    if(yandexMap){try{yandexMap.destroy()}catch{}yandexMap=null;yandexMarker=null}
    box.textContent='';
    previousDeliveryMap();
    document.getElementById('location').textContent='Yandex yuklanmadi. Muqobil xarita ochildi.';
    const b=document.createElement('button');b.type='button';b.className='textbtn';
    b.textContent='Yandex sozlamalari';b.onclick=yandexSettings;box.insertAdjacentElement('afterend',b);
  }
};
