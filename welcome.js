/* Local profile entry for the storefront demonstration. */
function welcomeProfile(){
  dialog('VESTORA’ga kirish',
    '<p class="small">Buyurtma berish uchun ismingiz va telefon raqamingizni kiriting.</p>'+
    '<form id="welcomeForm"><label for="welcomeName">Ismingiz</label>'+
    '<input id="welcomeName" required autocomplete="name" value="'+esc(user.name)+'" placeholder="Ismingiz">'+
    '<label for="welcomePhone">Telefon raqamingiz</label>'+
    '<input id="welcomePhone" required type="tel" autocomplete="tel" value="'+esc(user.phone)+'" placeholder="+998">'+
    '<button type="submit" class="primary">Profil bilan davom etish</button>'+
    '<button type="button" class="textbtn" id="guestBrowse">Mehmon sifatida ko‘rish</button>'+
    '<p class="small">Namoyish profili shu brauzerda saqlanadi.</p></form>');
  document.getElementById('guestBrowse').onclick=()=>{closeDialog();sessionStorage.setItem('vestora_guest','1')};
  document.getElementById('welcomeForm').onsubmit=e=>{
    e.preventDefault();
    const name=document.getElementById('welcomeName').value.trim();
    const phone=document.getElementById('welcomePhone').value.trim();
    if(!name||!phone)return;
    const existing=read('customers',[]).find(c=>String(c.phone).replace(/\D/g,'')===phone.replace(/\D/g,''));
    user={...(existing||{}),name,phone};save('user',user);
    try{sessionStorage.setItem('vestora_guest','1')}catch{}
    closeDialog();notify('Profil saqlandi');
  };
}

