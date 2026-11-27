const products = [
 {id:1,name:'Футболка Sport Active',category:'Одежда',price:1490,emoji:'👕',desc:'Лёгкая дышащая ткань для тренировок.'},
 {id:2,name:'Кроссовки Runner Pro',category:'Обувь',price:5990,emoji:'👟',desc:'Удобная обувь для бега и прогулок.'},
 {id:3,name:'Гантели 2 × 5 кг',category:'Инвентарь',price:2490,emoji:'🏋️',desc:'Комплект для домашних силовых тренировок.'},
 {id:4,name:'Спортивный рюкзак',category:'Аксессуары',price:2190,emoji:'🎒',desc:'Вместительное отделение для экипировки.'},
 {id:5,name:'Коврик для фитнеса',category:'Инвентарь',price:1790,emoji:'🧘',desc:'Нескользящая поверхность для занятий.'},
 {id:6,name:'Шорты тренировочные',category:'Одежда',price:1290,emoji:'🩳',desc:'Комфортная посадка и свобода движений.'},
 {id:7,name:'Бутылка для воды',category:'Аксессуары',price:590,emoji:'🥤',desc:'Удобная бутылка для спорта и поездок.'},
 {id:8,name:'Кеды Street Sport',category:'Обувь',price:4290,emoji:'👟',desc:'Универсальная модель на каждый день.'}
];
const money = n => new Intl.NumberFormat('ru-RU').format(n)+' ₽';
let cart = JSON.parse(localStorage.getItem('sportmarket_cart') || '[]');
let orders = JSON.parse(localStorage.getItem('sportmarket_orders') || '[]');
const $ = id => document.getElementById(id);
function saveCart(){localStorage.setItem('sportmarket_cart',JSON.stringify(cart));}
function saveOrders(){localStorage.setItem('sportmarket_orders',JSON.stringify(orders));}
function renderProducts(){
 const filter=$('category-filter').value;
 const list=products.filter(p=>filter==='all'||p.category===filter);
 $('products').innerHTML=list.map(p=>`<article class="product"><div class="product-art">${p.emoji}</div><span class="tag">${p.category}</span><h3>${p.name}</h3><p>${p.desc}</p><div class="product-bottom"><span class="price">${money(p.price)}</span><button class="small-btn" data-add="${p.id}">В корзину</button></div></article>`).join('');
}
function renderCart(){
 $('cart-count').textContent=cart.reduce((s,x)=>s+x.qty,0);
 if(!cart.length){$('cart-items').innerHTML='<p class="muted">Корзина пока пуста. Добавьте товары из каталога.</p>';$('cart-total').textContent=money(0);return;}
 $('cart-items').innerHTML=cart.map(x=>{const p=products.find(p=>p.id===x.id);return `<div class="cart-row"><div><strong>${p.name}</strong><small>${money(p.price)} за шт.</small></div><div class="qty"><button data-dec="${p.id}">−</button><b>${x.qty}</b><button data-inc="${p.id}">+</button><strong>${money(p.price*x.qty)}</strong><button class="ghost" data-remove="${p.id}">Удалить</button></div></div>`}).join('');
 $('cart-total').textContent=money(cart.reduce((s,x)=>s+products.find(p=>p.id===x.id).price*x.qty,0));
}
function renderOrders(){
 if(!orders.length){$('orders-list').innerHTML='<p class="muted">Оформленных заказов пока нет.</p>';return;}
 $('orders-list').innerHTML=orders.slice().reverse().map(o=>`<article class="order-card"><h3>Заказ №${o.id} <span class="tag">Новый заказ</span></h3><p>Покупатель: ${escapeHtml(o.name)} · Телефон: ${escapeHtml(o.phone)}</p><p>Получение: ${escapeHtml(o.delivery)} · Оплата: ${escapeHtml(o.payment)}</p><p>Адрес/пункт: ${escapeHtml(o.address)}</p><p>Товары: ${o.items.map(i=>`${i.name} × ${i.qty}`).join(', ')}</p><strong>Сумма: ${money(o.total)}</strong></article>`).join('');
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
$('products').addEventListener('click',e=>{const id=Number(e.target.dataset.add);if(!id)return;const item=cart.find(x=>x.id===id);if(item)item.qty++;else cart.push({id,qty:1});saveCart();renderCart();});
$('cart-items').addEventListener('click',e=>{let id=Number(e.target.dataset.inc||e.target.dataset.dec||e.target.dataset.remove);if(!id)return;const item=cart.find(x=>x.id===id);if(e.target.dataset.inc)item.qty++;if(e.target.dataset.dec)item.qty--;if(e.target.dataset.remove||item.qty<=0)cart=cart.filter(x=>x.id!==id);saveCart();renderCart();});
$('category-filter').addEventListener('change',renderProducts);
$('clear-cart').addEventListener('click',()=>{if(confirm('Очистить корзину?')){cart=[];saveCart();renderCart();}});
$('clear-orders').addEventListener('click',()=>{if(confirm('Удалить все сохранённые заказы?')){orders=[];saveOrders();renderOrders();}});
$('checkout-form').addEventListener('submit',e=>{
 e.preventDefault();const msg=$('form-message');
 if(!cart.length){msg.textContent='Добавьте хотя бы один товар в корзину.';return;}
 const data=Object.fromEntries(new FormData(e.target).entries());
 const total=cart.reduce((s,x)=>s+products.find(p=>p.id===x.id).price*x.qty,0);
 const items=cart.map(x=>({name:products.find(p=>p.id===x.id).name,qty:x.qty}));
 orders.push({id:Date.now().toString().slice(-6),...data,total,items,date:new Date().toLocaleString('ru-RU')});
 saveOrders();cart=[];saveCart();renderCart();renderOrders();e.target.reset();msg.textContent='Заказ успешно оформлен и сохранён!';
});
renderProducts();renderCart();renderOrders();
