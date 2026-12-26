/* Editorial collection controls */
(() => {
  const slides=[
    {image:'photo-1539533018447-63fcce2678e3',title:'Qishning <em>nafis</em> uslubi',label:'01 · Qishki kolleksiya',description:'Shahar uchun nafis palto, yumshoq trikotaj va kundalik obrazlar.'},
    {image:'photo-1741284623564-190b4650b754',title:'Ayollar <em>kolleksiyasi</em>',label:'02 · Ayollar',description:'Nafis bichimlar va zamonaviy ranglar bilan yangi obrazlar.'},
    {image:'photo-1745270029066-8c1dfb37c03c',title:'Erkaklar <em>uslubi</em>',label:'03 · Erkaklar',description:'Klassik kostyumlar va kundalik uslub uchun tanlangan kiyimlar.'}
  ];
  let current=0;
  const image=document.getElementById('heroImage');
  function show(index){
    current=(index+slides.length)%slides.length;
    const slide=slides[current];
    image.src='assets/'+slide.image+'.jpg';
    document.getElementById('heroTitle').innerHTML=slide.title;
    document.getElementById('heroDescription').textContent=slide.description;
    document.getElementById('heroCaption').textContent=slide.label;
    document.getElementById('heroAction').onclick=()=>goCategory(['Barchasi','Ayollar','Erkaklar'][current]);
    document.getElementById('slideNumber').textContent='0'+(current+1)+' / 0'+slides.length;
  }
  document.getElementById('prevSlide').onclick=()=>show(current-1);
  document.getElementById('nextSlide').onclick=()=>show(current+1);
  document.getElementById('headerSearch').onclick=()=>{
    document.getElementById('catalog').scrollIntoView({behavior:'smooth'});
    document.getElementById('search').focus({preventScroll:true});
  };
})();


