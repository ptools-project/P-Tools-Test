function currentAccountKey(){const u=window.Telegram?.WebApp?.initDataUnsafe?.user;return u?.id?String(u.id):"guest-device"}
function licenseStorageKey(){return "ptools_licenses_v1_"+currentAccountKey()}
function getLicenses(){try{return JSON.parse(localStorage.getItem(licenseStorageKey())||"[]")}catch(e){return []}}
function setLicenses(items){localStorage.setItem(licenseStorageKey(),JSON.stringify(items))}
function renderProfile(){
 const licenses=getLicenses();
 const list=document.getElementById("licenseList"),history=document.getElementById("purchaseHistory");
 document.getElementById("purchaseCount").textContent=licenses.length;
 document.getElementById("licenseCount").textContent=licenses.filter(x=>x.status==="demo").length+licenses.filter(x=>x.status==="active").length;
 // Статус аккаунта обновляется только функцией authenticateTelegram(), чтобы renderProfile() не затирала результат серверной проверки.
 list.innerHTML=licenses.length?licenses.map((x,i)=>`<div class="saved-item"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>${escapeHtml(x.name)}</b><span class="tag" style="position:static">${x.status==="demo"?"ТЕСТ":"АКТИВНА"}</span></div><small>Лицензия: ${escapeHtml(x.code)} · Куплено: ${new Date(x.createdAt).toLocaleDateString("ru-RU")}</small><div class="profile-row"><span>Срок действия</span><b>Навсегда</b></div><div class="subtle">${x.status==="demo"?"Демонстрационная запись. Не предоставляет доступ к платным функциям.":"Подтверждённая лицензия."}</div></div>`).join(""):'<div class="empty">Пока нет покупок. Приобретённые плагины появятся здесь.</div>';
 history.innerHTML=licenses.length?licenses.slice().reverse().map(x=>`<div class="saved-item"><b>${escapeHtml(x.name)}</b><small>${new Date(x.createdAt).toLocaleString("ru-RU")} · ${x.status==="demo"?"Тестовая запись":"Покупка"} · ${escapeHtml(x.code)}</small></div>`).join(""):'<div class="hint">История покупок пока пуста.</div>';
}
document.getElementById("restorePurchases").addEventListener("click",()=>{renderProfile();notify("Показаны покупки, сохранённые на этом устройстве. Серверное восстановление будет доступно после подключения аккаунта и платёжной системы.")});
