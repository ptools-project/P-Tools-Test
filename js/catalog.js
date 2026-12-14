const products = [
  {id:"dump",name:"Auto Dump",desc:"Ручной расчёт рекомендуемой цены и учёт предложений конкурентов.",cat:"Автоматизация",icon:"📉",price:"299 ₽",rating:"ДОСТУПЕН ПОСЛЕ ЗАПУСКА",status:"Подготовка к запуску",features:["Ручной ввод цен и предложений конкурентов","Расчёт цены с учётом отступа","Настройка минимальной цены","Сохранение товаров и истории на устройстве","Экспорт данных в CSV"],about:"Текущая версия позволяет вручную добавлять цены конкурентов, рассчитывать рекомендуемую цену, сохранять товары и историю на этом устройстве и экспортировать данные. Автоматический сбор цен, фоновые проверки, уведомления и изменение предложений на Playerok пока не подключены."},
  {id:"profit",name:"Profit Calculator",desc:"Расчёт прибыли с учётом комиссии и себестоимости.",cat:"Инструменты продавца",icon:"🧮",price:"Скоро",rating:"—",status:"Скоро",features:["Расчёт чистой прибыли","Учёт комиссии площадки","Расчёт наценки и маржи"],about:"Profit Calculator находится в разработке. Продажа и активация пока недоступны."},
  {id:"stock",name:"Stock Keeper",desc:"Удобный учёт цифровых товаров и остатков.",cat:"Инструменты продавца",icon:"📦",price:"Скоро",rating:"—",status:"Планируется",features:["Список товаров","Контроль остатков","История изменений"],about:"Инструмент для учёта собственных запасов. Не подключается к Playerok автоматически."},
  {id:"sales",name:"Sales Analytics",desc:"Статистика продаж, доходов и динамики.",cat:"Аналитика",icon:"📊",price:"Скоро",rating:"—",status:"Планируется",features:["Доходы за период","График продаж","Сводка по товарам"],about:"Панель аналитики для ручного учёта и импорта поддерживаемых данных."},
  {id:"templates",name:"Quick Replies",desc:"Библиотека быстрых ответов покупателям.",cat:"Общение",icon:"💬",price:"Скоро",rating:"—",status:"Скоро",features:["Сохранённые шаблоны","Категории ответов","Копирование одним нажатием"],about:"Собирай собственные шаблоны сообщений и копируй их в чат покупателя."},
  {id:"notify",name:"Order Alerts",desc:"Уведомления о событиях и задачах продавца.",cat:"Автоматизация",icon:"🔔",price:"Скоро",rating:"—",status:"Исследуем",features:["Настраиваемые уведомления","Напоминания","Персональные настройки"],about:"На первом этапе — напоминания и уведомления, которые не требуют доступа к аккаунту Playerok."}
];
let activeCategory="Все";
const grid=document.getElementById("productGrid");
function render(){
  const q=document.getElementById("searchInput").value.trim().toLowerCase();
  const shown=products.filter(p=>(activeCategory==="Все"||p.cat===activeCategory)&&(`${p.name} ${p.desc} ${p.cat}`).toLowerCase().includes(q));
  grid.innerHTML=shown.length?shown.map(p=>`<article class="card" data-id="${p.id}"><span class="tag">${p.status}</span><div class="card-icon">${p.icon}</div><h3>${p.name}</h3><p>${p.desc}</p><div class="card-foot"><span class="price">${p.price}</span><span class="rating">✦ ${p.rating}</span></div></article>`).join(""):`<div class="empty">Ничего не найдено. Попробуй изменить запрос.</div>`;
  document.getElementById("countLabel").textContent=`${shown.length} решений`;
  grid.querySelectorAll(".card").forEach(card=>card.addEventListener("click",()=>openProduct(card.dataset.id)));
}
function showPage(id){
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===id));
  document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active",b.dataset.page===id));
  window.scrollTo({top:0,behavior:"smooth"});
}
function openProduct(id){
  const p=products.find(x=>x.id===id); if(!p)return;
  if(id==="dump"){renderDump();showPage("detailPage");return;}
  document.getElementById("detailContent").innerHTML=`<div class="detail"><div class="eyebrow">${p.cat}</div><div class="detail-icon">${p.icon}</div><h2>${p.name}</h2><p>${p.about}</p><div class="feature">Статус: <b>${p.status}</b></div>${p.features.map(x=>`<div class="feature">✦ ${x}</div>`).join("")}<button class="primary" id="productAction">Скоро</button><div class="notice">Каждый плагин будет продаваться отдельно с бессрочной лицензией. Оплата и выдача настоящей лицензии подключаются после запуска серверной части и Platega.</div></div>`;
  document.getElementById("productAction").addEventListener("click",()=>{const tg=window.Telegram?.WebApp;if(tg?.showAlert)tg.showAlert("Этот инструмент пока находится в разработке.");else alert("Этот инструмент пока находится в разработке.");});
  showPage("detailPage");
}
