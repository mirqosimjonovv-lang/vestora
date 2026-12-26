/* Refresh only the bundled demo catalogue; retain old IDs for order history. */
const newStyles=[
  ['Ayollar','Klassik ayollar blezeri',790000,'photo-1741284623564-190b4650b754','jacket'],
  ['Ayollar','Keng bichimli shim',460000,'photo-1687825471124-97b817b0e725','pants'],
  ['Ayollar','Yengsiz qizil ko‘ylak',590000,'photo-1564463836146-4e30522c2984','dress'],
  ['Ayollar','Pushti yubka',380000,'photo-1578006711491-890dec58badb','skirt'],
  ['Ayollar','Oq yengsiz top',330000,'photo-1624603225619-e29cea13732f','vest'],
  ['Erkaklar','Fermuarli xudi',490000,'photo-1584392011234-5d9aad03b3f1','hoodie'],
  ['Erkaklar','Qora svitshot',420000,'photo-1561646886-a046d47ace1a','sweatshirt'],
  ['Erkaklar','Klassik kostyum',1450000,'photo-1745270029066-8c1dfb37c03c','suit'],
  ['Erkaklar','Oq futbolka',210000,'photo-1593679668384-f810e3274d13','tee'],
  ['Erkaklar','Qora polo futbolka',320000,'photo-1614533836096-fc5a112c07a4','polo']
];
if(!read('catalogRefreshV1',false)){
  const seen=new Set();
  for(const p of products){
    const img=String(p.img||'').split('?')[0].match(/photo-[^/]+/)?.[0];
    if(!img||!(p.id>=1&&p.id<=8||p.id>=100&&p.id<=119))continue;
    if(seen.has(img))p.archived=true;
    else if(!p.archived)seen.add(img);
  }
  newStyles.forEach(([cat,name,price,img,kind],i)=>{
    const id=400+i;
    if(!products.some(p=>p.id===id))products.push({id,cat,name,price,img,kind,off:[15,20,10,15,10][i%5],stock:10+i});
  });
  save('products',products);
  save('catalogRefreshV1',true);
}
if(!read('catalogRefreshV2',false)){
  const previousImages=[
    'photo-1568252542512-9fe8fe9c87bb','photo-1594633312681-425c7b97ccd1',
    'photo-1585487000160-6ebcfceb0d03','photo-1541099649105-f69ad21f3246',
    'photo-1503341504253-d5cbe0dca8d0','photo-1556821849934-8a061ba025b0',
    'photo-1620799140408-edc6dcb6d633','photo-1594938298603-c8148c4dae35',
    'photo-1583743814966-8936f5b7be1a','photo-1618865646553-fce051b2dd84'
  ];
  const previousNames=['Klassik ayollar blezeri','Keng bichimli shim','Uzun yozgi ko‘ylak','Klassik kalta yubka','Yengsiz ustki kiyim','Kapushonli xudi','Yumshoq svitshot','Klassik kostyum','Kundalik futbolka','Polo futbolka'];
  newStyles.forEach(([cat,name,price,img,kind],i)=>{
    const p=products.find(x=>x.id===400+i);
    if(p&&p.img===previousImages[i]){
      p.img=img;p.kind=kind;
      if(p.name===previousNames[i])p.name=name;
    }
  });
  save('products',products);save('catalogRefreshV2',true);
}
const renderBeforeArchive=render;
render=function(){
  const all=products;
  products=all.filter(p=>!p.archived);
  try{renderBeforeArchive()}finally{products=all}
};
function clothingIllustration(p){
  const name=String(p?.name||'').toLowerCase();
  let kind=p?.kind||(/shim|jinsi/.test(name)?'pants':/ko‘ylak/.test(name)?'dress':/palto|kurtka|kardigan/.test(name)?'jacket':'sweatshirt');
  const shapes={
    pants:'M145 90h110l18 330h-56l-17-210-17 210h-56z',
    skirt:'M150 105h100l45 265q-95 36-190 0z',
    dress:'M155 85l45 18 45-18 20 55-30 70 64 190q-99 38-198 0l64-190-30-70z',
    vest:'M145 90l35 12 20 40 20-40 35-12 20 90-18 25 18 190H125l18-190-18-25z',
    tee:'M145 95l55 18 55-18 60 43-30 65-32-20 12 205H135l12-205-32 20-30-65z',
    polo:'M145 95l55 18 55-18 60 43-30 65-32-20 12 205H135l12-205-32 20-30-65z',
    hoodie:'M145 105q-10-65 55-70 65 5 55 70l45 28 42 180-45 13-42-116 20 190H125l20-190-42 116-45-13 42-180z',
    jacket:'M145 95l55 27 55-27 55 40 42 180-45 13-42-120 14 195H121l14-195-42 120-45-13 42-180z',
    suit:'M145 95l55 27 55-27 55 40 42 180-45 13-42-120 14 195H121l14-195-42 120-45-13 42-180z'
    ,shoe:'M45 265l25-55 58 23 38-12 45 48 70 25 57 15q30 8 30 35v18H43z'
    ,loafer:'M40 280l45-35 70 15 45 25 105 15q60 12 60 40v14H40z'
    ,boot:'M92 115h118l-8 132 60 40 67 20q36 10 36 35v20H62l9-105z'
  };
  const shape=shapes[kind]||shapes.jacket;
  const colors=['#776552','#52645a','#7b6267','#5b6476','#877a65'];
  const color=colors[(Number(p?.id)||0)%colors.length];
  const detail=['jacket','suit','polo'].includes(kind)?'<path d="M145 95l55 27-25 48-38-62m118-13-55 27 25 48 38-62M200 122v268" fill="none" stroke="#d1c1a9" stroke-width="4"/>':kind==='hoodie'?'<path d="M145 105q55 43 110 0M160 285h80l14 45H146z" fill="none" stroke="#c3b6a3" stroke-width="4"/>':'';
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 510"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#eee9dc"/><stop offset="1" stop-color="#c6bcaa"/></linearGradient><linearGradient id="cloth" x2="1" y2=".7"><stop stop-color="'+color+'"/><stop offset="1" stop-color="#3d3933"/></linearGradient></defs><path fill="url(#bg)" d="M0 0h400v510H0z"/><path d="'+shape+'" fill="url(#cloth)" stroke="#51483e" stroke-width="3" stroke-linejoin="round"/>'+detail+'</svg>';
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
// Handle failed product photos before the older shared-photo fallback.
window.addEventListener('error',e=>{
  const img=e.target;
  if(!(img instanceof HTMLImageElement)||!img.closest('.photo'))return;
  if(img.dataset.illustrated)return;
  e.stopImmediatePropagation();
  const product=products.find(p=>p.name===img.alt);
  img.dataset.illustrated='1';img.src=clothingIllustration(product);
},true);
render();
