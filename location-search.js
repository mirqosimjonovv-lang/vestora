/* Region selection and Google Places suggestions for delivery addresses. */
const regionNames=[
  'Toshkent shahri','Samarqand viloyati','Buxoro viloyati','Andijon viloyati',
  'Namangan viloyati','Farg‘ona viloyati','Qashqadaryo viloyati','Qoraqalpog‘iston Respublikasi',
  'Xorazm viloyati','Jizzax viloyati','Sirdaryo viloyati','Surxondaryo viloyati',
  'Navoiy viloyati','O‘zbekiston bo‘ylab'
];
regionNames.forEach((name,i)=>{if(deliveryCities[i])deliveryCities[i][0]=name});
deliveryCities.push(['Toshkent viloyati',41.05,69.12]);
const checkoutBeforeRegions=checkout;
checkout=function(){
  checkoutBeforeRegions();
  const city=document.getElementById('citySelect');
  if(!city)return;
  Array.from(city.options).forEach(o=>{
    if(o.value==='')o.textContent='Viloyat yoki hududni tanlang';
    else o.textContent=deliveryCities[Number(o.value)]?.[0]||o.textContent;
  });
  if(!Array.from(city.options).some(o=>o.value===String(deliveryCities.length-1))){
    const i=deliveryCities.length-1;
    city.add(new Option(deliveryCities[i][0],String(i)));
  }
  const label=city.previousElementSibling;
  if(label?.tagName==='LABEL')label.textContent='Viloyat yoki hudud';
};
function attachLocationSearch(box,city,status,selectPlace){
  if(document.getElementById('placeSearchPanel'))return;
  const panel=document.createElement('div');
  panel.id='placeSearchPanel';
  panel.innerHTML='<label for="placeQuery">Tuman, ko‘cha yoki taniqli joyni qidiring</label>'+
    '<input type="search" id="placeQuery" autocomplete="off" placeholder="Masalan: Registon yoki Urgut">'+
    '<button type="button" class="pill" id="findOnMap" style="margin-top:8px">Xaritada topish</button>'+
    '<div id="placeResults" style="display:grid;gap:4px" aria-live="polite"></div>'+
    '<p class="small" id="placeHint">Nomni yozing va ro‘yxatdan joyni tanlang.</p>';
  box.insertAdjacentElement('beforebegin',panel);
  const input=panel.querySelector('input'),results=panel.querySelector('#placeResults'),hint=panel.querySelector('#placeHint');
  let timer=null,sequence=0,token=null,placesLib=null;
  async function search(){
    const query=input.value.trim(),seq=++sequence;
    results.replaceChildren();
    if(query.length<3){hint.textContent='Kamida 3 ta belgi yozing.';return}
    hint.textContent='Qidirilmoqda…';
    try{
      placesLib=placesLib||await google.maps.importLibrary('places');
      if(seq!==sequence||!panel.isConnected)return;
      token=token||new placesLib.AutocompleteSessionToken();
      const region=city.value!==''?deliveryCities[Number(city.value)]:null;
      const request={input:query,includedRegionCodes:['uz'],region:'uz',sessionToken:token};
      if(region&&Number(city.value)!==13){
        request.locationBias={center:{lat:region[1],lng:region[2]},radius:100000};
      }
      const {suggestions}=await placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions(request);
      if(seq!==sequence||!panel.isConnected)return;
      results.replaceChildren();
      for(const suggestion of suggestions){
        const prediction=suggestion.placePrediction;
        if(!prediction)continue;
        const button=document.createElement('button');
        button.type='button';button.className='filter';
        button.style.cssText='text-align:left;border-radius:5px';
        button.textContent=prediction.text.toString();
        button.onclick=async()=>{
          const selection=++sequence;
          hint.textContent='Joylashuv olinmoqda…';
          try{
            const place=prediction.toPlace();
            await place.fetchFields({fields:['displayName','location','formattedAddress','viewport']});
            if(selection!==sequence||!panel.isConnected)return;
            if(!place.location)throw new Error('Joylashuv topilmadi');
            input.value=place.displayName||prediction.text.toString();
            results.replaceChildren();token=null;
            hint.textContent=place.formattedAddress||input.value;
            selectPlace(place.location.lat(),place.location.lng(),place.formattedAddress,place.viewport);
          }catch{
            if(panel.isConnected)hint.textContent='Joylashuv olinmadi. Qayta urinib ko‘ring.';
          }
        };
        results.appendChild(button);
      }
      hint.textContent=results.children.length?'Google Maps · Natijani tanlang.':'Joy topilmadi. Boshqa nom bilan qidiring.';
    }catch{
      if(seq===sequence&&panel.isConnected)hint.textContent='Google joy qidiruvi hozir ishlamadi. Xaritadan nuqtani bosib tanlashingiz mumkin.';
    }
  }
  input.addEventListener('input',()=>{
    clearTimeout(timer);sequence++;results.replaceChildren();
    timer=setTimeout(search,450);
  });
  async function findOnMap(){
    clearTimeout(timer);
    const query=input.value.trim();
    if(query.length<3){hint.textContent='Tuman, bino yoki ko‘cha nomidan kamida 3 ta belgi yozing.';return}
    await search();
    if(!panel.isConnected||input.value.trim()!==query)return;
    const first=results.querySelector('button');
    if(first){first.click();return}
    const seq=++sequence;
    hint.textContent='Manzil xaritadan qidirilmoqda…';
    try{
      const region=city.value!==''?deliveryCities[Number(city.value)]:null;
      const suffix=region&&Number(city.value)!==13?', '+region[0]:'';
      const geocoder=new google.maps.Geocoder();
      const response=await geocoder.geocode({
        address:query+suffix+', Uzbekistan',
        componentRestrictions:{country:'UZ'}
      });
      if(seq!==sequence||!panel.isConnected)return;
      const hit=response.results?.[0],geometry=hit?.geometry;
      if(!geometry?.location)throw new Error('Topilmadi');
      const point=geometry.location;
      results.replaceChildren();
      hint.textContent=hit.formatted_address||query;
      selectPlace(point.lat(),point.lng(),hit.formatted_address,geometry.viewport);
    }catch{
      if(seq===sequence&&panel.isConnected)hint.textContent='Joy topilmadi. Tuman, bino nomi va ko‘cha raqamini aniqroq yozing.';
    }
  }
  panel.querySelector('#findOnMap').onclick=findOnMap;
  input.addEventListener('keydown',e=>{
    if(e.key==='Enter'){
      e.preventDefault();findOnMap();
    }
  });
  city.addEventListener('change',()=>{
    clearTimeout(timer);sequence++;token=null;input.value='';results.replaceChildren();
    hint.textContent='Tanlangan hududdagi joy nomini yozing.';
  });
}
