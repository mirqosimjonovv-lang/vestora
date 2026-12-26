/* Additional demo clothing and footwear. */
const moreStyles=[
  ['Ayollar','Denim kombinezon',760000,'photo-1774543643086-5684d210e805','dress'],
  ['Ayollar','Ko‘k denim kurtka',680000,'photo-1542571255-84471dc5581c','jacket'],
  ['Ayollar','Sariq trikotaj kardigan',470000,'photo-1628260848185-fcaff647ca9b','sweatshirt'],
  ['Ayollar','Oq nafis bluzka',390000,'photo-1758691737583-e4cbfbc78377','tee'],
  ['Ayollar','Oq denim shorti',310000,'photo-1628282927926-e34b358864fb','pants'],
  ['Erkaklar','Qalin yengsiz nimcha',610000,'photo-1772319713406-6b0ec4772086','vest'],
  ['Erkaklar','Sport jogger shimi',430000,'photo-1604088122238-48cac512c0d7','pants'],
  ['Erkaklar','Katak flanel ko‘ylak',410000,'photo-1571473447660-e37f5d485513','tee'],
  ['Erkaklar','Sport trek kurtka',540000,'photo-1791132878550-2443ce6bffd4','jacket'],
  ['Erkaklar','Jigarrang vodolazka',450000,'photo-1586020780323-342f03dce27f','sweatshirt'],
  ['Oyoq kiyim','Oq krossovka',690000,'photo-1656164847621-4665c4c397da','shoe'],
  ['Oyoq kiyim','Jigarrang charm loafer',830000,'photo-1533867617858-e7b97e060509','loafer'],
  ['Oyoq kiyim','Ayollar jigarrang botinkasi',910000,'photo-1575511757896-ecbd95b5c601','boot']
];
if(!read('catalogMoreV1',false)){
  moreStyles.forEach(([cat,name,price,img,kind],i)=>{
    const id=500+i;
    if(!products.some(p=>p.id===id))products.push({id,cat,name,price,img,kind,
      off:[10,15,20][i%3],stock:8+i,
      ...(cat==='Oyoq kiyim'?{sizes:kind==='boot'?['36','37','38','39','40','41']:['39','40','41','42','43','44','45']}: {})});
  });
  save('products',products);save('catalogMoreV1',true);
}
const renderBeforeFootwear=render;
render=function(){
  renderBeforeFootwear();
  const filters=document.getElementById('filters');
  const b=document.createElement('button');
  b.className='filter '+(category==='Oyoq kiyim'?'active':'');
  b.textContent='Oyoq kiyim';b.onclick=()=>goCategory('Oyoq kiyim',false);
  filters.appendChild(b);
};
const chooseBeforeFootwear=choose;
choose=function(id){
  const p=products.find(x=>x.id===id);
  if(p?.cat!=='Oyoq kiyim'){chooseBeforeFootwear(id);return}
  const sizes=p.sizes||['36','37','38','39','40','41','42','43','44','45'];
  dialog(p.name,'<p>'+money(cost(p))+'</p><label>O‘lcham (EU)</label>'+
    '<select id="size">'+sizes.map(s=>'<option>'+esc(s)+'</option>').join('')+'</select>'+
    '<label>Soni</label><input id="qty" type="number" min="1" max="'+p.stock+'" value="1">'+
    '<button class="primary" onclick="addCart('+id+')">Savatga qo‘shish</button>');
};
render();
