/* Keep the local demonstration's customer directory and order dates. */
const originalSave=save;
function rememberCustomer(person){
  if(!person?.name||!person?.phone)return;
  const customers=read('customers',[]),phone=String(person.phone).replace(/\D/g,'');
  const index=customers.findIndex(c=>String(c.phone).replace(/\D/g,'')===phone);
  const previous=index>=0?customers[index]:{};
  const customer={...previous,name:person.name,phone:person.phone,
    address:person.address||previous.address||'',region:person.region||previous.region||'',
    district:person.district||previous.district||'',createdAt:previous.createdAt||new Date().toISOString(),
    updatedAt:new Date().toISOString()};
  if(index>=0)customers[index]=customer;else customers.push(customer);
  originalSave('customers',customers);
}
save=function(k,v){
  originalSave(k,v);
  if(k==='user')rememberCustomer(v);
};
rememberCustomer(user);
const placeOrderBeforeDates=placeOrder;
placeOrder=function(){
  const previous=orders.length;
  placeOrderBeforeDates();
  if(orders.length>previous){
    orders[0].createdAt=orders[0].createdAt||new Date().toISOString();
    save('orders',orders);
    rememberCustomer(user);
  }
};
document.querySelectorAll('footer button').forEach(b=>{
  if(b.textContent.trim()==='Boshqaruv paneli')b.onclick=()=>{location.href='admin.html'};
});
window.addEventListener('storage',e=>{
  if(e.key==='vestora_products')products=read('products',products);
  else if(e.key==='vestora_orders')orders=read('orders',orders);
  else if(e.key==='vestora_sale')sale=read('sale',sale);
  else if(e.key==='vestora_snow'){snowOn=read('snow',snowOn);drawSnow()}
  else return;
  render();
});
