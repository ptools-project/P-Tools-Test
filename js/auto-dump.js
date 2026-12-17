// Keep manual prices and structured offers separate in storage, but use
// the same eligible price list for calculations, counters and CSV.
function dumpPositivePrice(value){
 const n=Number(String(value??"").trim().replace(",","."));
 return Number.isFinite(n)&&n>0?n:null;
}
function dumpManualPrices(value){
 const values=Array.isArray(value)?value:String(value??"").split(/[\r\n;]+/).flatMap(part=>/^\s*\d+,\d{1,2}\s*$/.test(part)?[part]:part.split(","));
 return values.map(dumpPositivePrice).filter(n=>n!==null);
}
function dumpEligibleOffers(value){
 return String(value??"").split(/\r?\n/).map(line=>{
  const [price,url="",name="",status=""]=line.split("|").map(x=>x.trim());
  return {price:dumpPositivePrice(price),url,name,status};
 }).filter(x=>x.price!==null&&!/(не подходит|неактивно|закрыто|удалено)/i.test(x.status));
}
function dumpAllPrices(item){
 return [...dumpManualPrices(item.competitorPrices),...dumpEligibleOffers(item.competitorOffers).map(x=>x.price)];
}
function buildDumpCsv(all=getDumpItems()){
 // Neutralize formula-like text in spreadsheet programs.
 const q=v=>{let text=String(v??"");if(typeof v==="string"&&/^[\s\uFEFF]*[=+@-]/.test(text))text="'"+text;return '"'+text.replace(/"/g,'""')+'"';};
 const rows=[["Название","Ссылка","Минимум ₽","Отступ ₽","Режим","Поиск","Ссылки конкурентов","Предложения конкурентов","Цены конкурентов","Последняя рекомендация ₽","История","Частота проверки, мин","Уведомления","Режим изменения цены"]];
 all.forEach(x=>rows.push([x.name,x.url,x.min,x.diff,x.mode,x.search,x.links,x.competitorOffers||"",dumpAllPrices(x).join("; "),x.lastRecommended,(x.history||[]).map(h=>`${h.at}: минимум конкурента ${h.lowest}, рекомендация ${h.target}`).join(" | "),x.monitoring?.frequency||30,x.monitoring?.alerts===false?"нет":"да",x.monitoring?.priceMode==="auto"?"Автоматически":"С подтверждением"]));
 return rows.map(r=>r.map(q).join(";")).join("\r\n");
}
function dumpCsvFile(csv){
 return new File(["\uFEFF",csv.replace(/^\uFEFF+/,"")],"P-Tools-tovary.csv",{type:"text/csv;charset=utf-8"});
}
function getDumpItems(){try{return JSON.parse(localStorage.getItem("ptools_dump_items")||"[]")}catch(e){return []}}
function saveDumpItems(items){localStorage.setItem("ptools_dump_items",JSON.stringify(items))}
function renderDump(){
 const items=getDumpItems();
 let mode="both",loadedId=null,lastCalc=null;
 const money=n=>Number(n||0).toLocaleString("ru-RU",{minimumFractionDigits:2,maximumFractionDigits:2});
 const pricesToText=a=>(a||[]).join("\n");
 const historyHtml=x=>(x.history||[]).length?x.history.slice().reverse().map(h=>`${new Date(h.at).toLocaleString("ru-RU")} — конкурент: ${money(h.lowest)} ₽ → рекомендация: ${money(h.target)} ₽`).join("<br>"):'История пока пуста.';
 const savedHtml=items.length?items.map((x,i)=>`<div class="saved-item" style="display:grid;gap:8px"><b>${escapeHtml(x.name||"Без названия")}</b><small>Минимум: ${money(x.min)} ₽ · Отступ: ${money(x.diff)} ₽ · Цен конкурентов: ${dumpAllPrices(x).length}</small><div class="dump-actions"><button class="secondary" type="button" data-load="${i}">Открыть / изменить</button><button class="secondary" type="button" data-history="${i}">История</button><button class="secondary" type="button" data-delete="${i}" style="border-color:#75404b;color:#ffb5c0">Удалить</button></div><div id="dumpHistory${i}" class="hint" style="display:none">${historyHtml(x)}</div></div>`).join(""):'<div class="hint">Пока нет сохранённых товаров на этом устройстве.</div>';
 document.getElementById("detailContent").innerHTML=`<div class="eyebrow">Автоматизация · P-Tools</div><div class="detail"><div class="detail-icon">📉</div><h2>Auto Dump</h2><p>Управление товарами, сохранёнными ценами и локальной историей расчётов.</p><div class="dump-stats"><div class="stat"><small>Мои товары</small><b>${items.length}</b></div><div class="stat"><small>Сохранённые цены</small><b>${items.reduce((n,x)=>n+dumpAllPrices(x).length,0)}</b></div></div><div class="notice">Версия 1.6. Это текущая версия инструмента для ручного расчёта. Автоматический сбор данных, фоновые проверки, уведомления и изменение лотов на Playerok пока не подключены. Не вводи пароли, cookies или токены Playerok.</div></div>
 <div class="dump-wrap"><div class="dump-panel"><h3 id="dumpFormTitle">Добавить товар</h3><div class="field"><label for="dumpOwnUrl">Ссылка на твоё предложение</label><input id="dumpOwnUrl" type="url" placeholder="https://playerok.com/..." autocomplete="url"></div><div class="field"><label for="dumpName">Название товара</label><input id="dumpName" placeholder="Например, Telegram Stars 100"></div><div class="field"><label>Добавление конкурентов</label><div class="seg" id="dumpMode"><button type="button" data-mode="search">Поиск</button><button type="button" data-mode="links">Ссылки</button><button type="button" data-mode="both" class="active">Оба</button></div></div><div class="field" id="dumpSearchField"><label for="dumpSearch">Поисковый запрос</label><input id="dumpSearch" placeholder="Название или характеристики товара"><small class="hint">Поиск выполняется на сайте вручную. Скопируй запрос, открой Playerok и перенеси подходящие предложения сюда.</small><div class="dump-actions"><button class="secondary" id="dumpCopySearch" type="button">Скопировать запрос</button><button class="secondary" id="dumpOpenPlayerok" type="button">Открыть Playerok</button></div></div><div class="field" id="dumpLinksField"><label for="dumpLinks">Ссылки конкурентов</label><textarea id="dumpLinks" placeholder="Вставь ссылки, каждую с новой строки"></textarea></div><div class="field"><label for="dumpOffers">Найденные предложения конкурентов</label><textarea id="dumpOffers" placeholder="Каждое предложение с новой строки:\n430 | https://playerok.com/... | Название товара | подходит\n470 | https://playerok.com/... | Название товара | подходит"></textarea><small class="hint">Формат: цена | ссылка | название | статус. Строки со статусом «не подходит» или «неактивно» не учитываются.</small></div>
 <div class="dump-panel"><h3>Режим изменения цены</h3><div class="field"><label>Как Auto Dump должен менять цену?</label><div class="seg" id="dumpPriceMode"><button type="button" data-price-mode="confirm" class="active">С подтверждением</button><button type="button" data-price-mode="auto">Автоматически</button></div><small class="hint">В режиме подтверждения продавец одобряет каждое изменение. В автоматическом режиме изменение будет выполняться без отдельного подтверждения — после подключения поддерживаемой интеграции.</small></div><div class="notice" id="dumpPriceModeNote">Сейчас выбран безопасный режим: сначала предложение новой цены, затем подтверждение продавца.</div></div>
 <div class="field"><label for="dumpFrequency">Желаемая частота проверки</label><select id="dumpFrequency"><option value="15">Каждые 15 минут</option><option value="30" selected>Каждые 30 минут</option><option value="60">Каждый час</option><option value="360">Каждые 6 часов</option><option value="1440">Раз в сутки</option></select><small class="hint">Это сохранённая настройка. Фоновая проверка ещё не подключена.</small></div>
 <label class="checkline"><input id="dumpAlerts" type="checkbox" checked> Уведомлять при изменении цены (после подключения сервера)</label></div>
 <div class="dump-panel"><h3>Правила цены</h3><div class="field"><label for="dumpDiff">Отступ ниже самой низкой цены (₽)</label><input id="dumpDiff" type="number" min="0" step="0.01" value="5"></div><div class="field"><label for="dumpMin">Твоя минимальная цена (₽)</label><input id="dumpMin" type="number" min="0" step="0.01" placeholder="Например, 400"></div><div class="field"><label for="dumpCompetitorPrices">Цены конкурентов (₽)</label><textarea id="dumpCompetitorPrices" placeholder="Введи цены, каждую с новой строки&#10;500&#10;430&#10;470"></textarea></div><div class="hint">Для записи в историю сначала нажми «Рассчитать», затем сохрани товар.</div><div class="result" id="dumpResult" aria-live="polite">Введи цены конкурентов и нажми «Рассчитать».</div><div class="dump-actions"><button class="secondary" id="dumpCalc" type="button">Рассчитать</button><button class="primary" id="dumpSave" type="button" style="margin:0">Сохранить товар</button></div><button class="secondary" id="dumpNew" type="button" style="width:100%;margin-top:8px;display:none">Отменить редактирование</button></div>
 <div class="dump-panel"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap"><h3 style="margin:0">Мои товары и история</h3><button class="secondary" id="dumpExport" type="button" style="flex:0 0 auto">Экспорт CSV</button></div><div id="dumpSaved" style="margin-top:10px">${savedHtml}</div></div>
 <div class="dump-panel"><h3>Мониторинг и уведомления</h3><div id="dumpMonitorOverview"></div><div class="notice">Настройки частоты и уведомлений сохраняются на этом устройстве. Серверный мониторинг, фоновые проверки и push-уведомления пока не подключены — приложение не проверяет Playerok автоматически.</div></div>
 <div class="dump-panel"><h3>Auto Dump — 299 ₽</h3><div class="profile-row"><span>Модель продажи</span><b>Разовая покупка</b></div><div class="profile-row"><span>Срок лицензии</span><b>Бессрочно</b></div><div class="profile-row"><span>Статус</span><b>Подготовка к запуску</b></div><p class="subtle">Оплата через Platega и автоматическая выдача лицензии ещё не подключены. Купить плагин сейчас нельзя. Кнопка покупки появится после согласования проекта и настройки платёжного API.</p><button class="secondary" type="button" onclick="showPage('help')">Связаться с поддержкой</button></div></div>`;
 const priceModeBox=document.getElementById("dumpPriceMode");
 const updatePriceModeNote=()=>{const v=priceModeBox.querySelector("button.active")?.dataset.priceMode||"confirm";document.getElementById("dumpPriceModeNote").textContent=v==="auto"?"Выбран автоматический режим. Он сохранён как настройка, но фактическое изменение лотов не работает до подключения и проверки интеграции Playerok.":"Сейчас выбран безопасный режим: сначала предложение новой цены, затем подтверждение продавца.";};
 priceModeBox.addEventListener("click",e=>{const b=e.target.closest("button[data-price-mode]");if(!b)return;priceModeBox.querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b));updatePriceModeNote();});
 updatePriceModeNote();
 const modeBox=document.getElementById("dumpMode");
 modeBox.addEventListener("click",e=>{const b=e.target.closest("button[data-mode]");if(!b)return;mode=b.dataset.mode;modeBox.querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b));document.getElementById("dumpSearchField").style.display=mode==="links"?"none":"grid";document.getElementById("dumpLinksField").style.display=mode==="search"?"none":"grid";});
 const monitorOverview=document.getElementById("dumpMonitorOverview");
 monitorOverview.innerHTML=items.length?`<div class="monitor-grid">${items.map(x=>`<div class="monitor-tile"><b>${escapeHtml(x.name||"Без названия")}</b><small>Проверка: ${x.monitoring?.frequency||30} мин · Уведомления: ${x.monitoring?.alerts===false?"выключены":"включены"}</small><div class="status-line"><i class="status-dot"></i> Ожидает подключения сервера</div></div>`).join("")}</div>`:'<p class="hint">Сначала добавь товар — его настройки мониторинга появятся здесь.</p>';
 function parsePrices(){return dumpManualPrices(document.getElementById("dumpCompetitorPrices").value)}
 document.getElementById("dumpCopySearch").addEventListener("click",async()=>{const q=document.getElementById("dumpSearch").value.trim()||document.getElementById("dumpName").value.trim();if(!q){notify("Сначала введи название или поисковый запрос.");return;}try{await navigator.clipboard.writeText(q);notify("Запрос скопирован. Открой Playerok и вставь его в поиск.");}catch(e){document.getElementById("dumpSearch").value=q;document.getElementById("dumpSearch").select();notify("Выдели запрос и скопируй его вручную.");}});
 document.getElementById("dumpOpenPlayerok").addEventListener("click",()=>{const tg=window.Telegram?.WebApp;if(tg?.openLink)tg.openLink("https://playerok.com/");else window.open("https://playerok.com/","_blank","noopener");});
 function parseOffers(){return dumpEligibleOffers(document.getElementById("dumpOffers").value)}
 for(const id of ["dumpCompetitorPrices","dumpOffers","dumpDiff","dumpMin"]){
  document.getElementById(id).addEventListener("input",()=>{
   lastCalc=null;
   document.getElementById("dumpResult").textContent="Данные изменились. Нажми «Рассчитать».";
  });
 }
 document.getElementById("dumpCalc").addEventListener("click",()=>{
  const offerRows=parseOffers(),prices=[...parsePrices(),...offerRows.map(x=>x.price)],d=Number(document.getElementById("dumpDiff").value),m=Number(document.getElementById("dumpMin").value),out=document.getElementById("dumpResult");
  lastCalc=null;
  if(!prices.length||!Number.isFinite(d)||d<0||!Number.isFinite(m)||m<=0){out.textContent="Введи хотя бы одну положительную цену конкурента, минимальную цену и неотрицательный отступ.";return;}
  const lowest=Math.min(...prices),raw=lowest-d,target=Math.max(raw,m);
  lastCalc={lowest,target,count:prices.length,at:new Date().toISOString(),prices,offerCount:offerRows.length};
  out.innerHTML=`<small>Подходящих предложений: ${offerRows.length}</small><small>Всего учтено цен: ${prices.length}</small><small>Самая низкая цена: ${money(lowest)} ₽</small><small>После отступа: ${money(raw)} ₽</small><strong>${money(target)} ₽</strong><small>${raw<m?"Применён твой минимальный порог.":"Расчёт по самой низкой цене."}</small>`;
 });
 document.getElementById("dumpSave").addEventListener("click",()=>{
  const name=document.getElementById("dumpName").value.trim(),url=document.getElementById("dumpOwnUrl").value.trim(),min=Number(document.getElementById("dumpMin").value),diff=Number(document.getElementById("dumpDiff").value),search=document.getElementById("dumpSearch")?.value.trim()||"",links=document.getElementById("dumpLinks")?.value.trim()||"",competitorPrices=parsePrices(),competitorOffers=document.getElementById("dumpOffers")?.value.trim()||"",monitoring={frequency:Number(document.getElementById("dumpFrequency").value)||30,alerts:document.getElementById("dumpAlerts").checked,priceMode:document.querySelector("#dumpPriceMode button.active")?.dataset.priceMode||"confirm"};
  if(!name||!url||!Number.isFinite(min)||min<=0||!Number.isFinite(diff)||diff<0||(mode!=="links"&&!search)||(mode!=="search"&&!links)){notify("Заполни название, ссылку, минимум и выбранный способ добавления конкурентов.");return;}
  if(!/^https:\/\//i.test(url)){notify("Ссылка на свой товар должна начинаться с https://");return;}
  const list=getDumpItems();let item;
  if(loadedId!==null&&list[loadedId]){item=list[loadedId];Object.assign(item,{name,url,min,diff,mode,search,links,competitorPrices,competitorOffers,monitoring,updated:new Date().toISOString()});}
  else{item={name,url,min,diff,mode,search,links,competitorPrices,competitorOffers,monitoring,history:[],created:new Date().toISOString()};list.push(item);loadedId=list.length-1;}
  item.competitorPrices=competitorPrices;
  if(lastCalc){item.history=item.history||[];item.history.push(lastCalc);item.lastRecommended=lastCalc.target;}
  saveDumpItems(list);notify("Товар и изменения сохранены на этом устройстве.");renderDump();
 });
 document.getElementById("dumpNew").addEventListener("click",()=>renderDump());
 document.getElementById("dumpExport").addEventListener("click",()=>{
  const all=getDumpItems();if(!all.length){notify("Пока нечего экспортировать.");return;}
  const csv=buildDumpCsv(all),filename="P-Tools-tovary.csv";
  let panel=document.getElementById("dumpShareFallback");
  if(!panel){
   panel=document.createElement("div");panel.id="dumpShareFallback";panel.className="dump-panel";
   panel.innerHTML='<h3>Экспорт CSV</h3><p class="hint">В Telegram надёжнее получить файл в личном чате с ботом. В обычном браузере можно скачать его напрямую. Если загрузка заблокирована, скопируй текст.</p><div class="field"><textarea id="dumpCsvText" readonly style="min-height:150px" aria-label="Содержимое CSV"></textarea></div><button class="primary" id="dumpSendCsv" type="button">Получить CSV в Telegram</button><button class="secondary" id="dumpDownloadCsv" type="button" style="width:100%;margin-top:8px">Скачать CSV</button><button class="secondary" id="dumpShareCsv" type="button" style="width:100%;margin-top:8px">Поделиться файлом</button><button class="secondary" id="dumpCopyCsv" type="button" style="width:100%;margin-top:8px">Скопировать CSV</button><p class="hint" id="dumpExportStatus" role="status"></p>';
   document.getElementById("dumpSaved").parentElement.appendChild(panel);
   const getText=()=>document.getElementById("dumpCsvText").value;
   const status=document.getElementById("dumpExportStatus");
   const send=document.getElementById("dumpSendCsv");
   send.hidden=!window.Telegram?.WebApp?.initData;
   send.addEventListener("click",async()=>{
    send.disabled=true;status.textContent="Отправляем файл в личный чат с ботом…";
    try{
     await sendDumpCsvToTelegram(getText());
     status.textContent="Файл отправлен. Вернись в личный чат с тестовым ботом и скачай CSV.";
    }catch(error){status.textContent=error.message||"Не удалось отправить файл. Попробуй скачать или скопировать CSV.";}
    finally{send.disabled=false;}
   });
   document.getElementById("dumpCopyCsv").addEventListener("click",async()=>{
    const ta=document.getElementById("dumpCsvText");
    try{await navigator.clipboard.writeText(ta.value);status.textContent="CSV скопирован без BOM. При ручном сохранении выбери UTF-8.";}
    catch(e){ta.focus();ta.select();let ok=false;try{ok=document.execCommand("copy");}catch{}status.textContent=ok?"CSV скопирован.":"Выдели текст вручную и скопируй его.";}
   });
   document.getElementById("dumpDownloadCsv").addEventListener("click",()=>{
    const u=URL.createObjectURL(dumpCsvFile(getText())),a=document.createElement("a");
    a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(u),60000);
    status.textContent="Запрос на скачивание отправлен. Если файл не появился, получи его в Telegram или скопируй CSV.";
   });
   const share=document.getElementById("dumpShareCsv");
   share.hidden=!(navigator.share&&navigator.canShare);
   share.addEventListener("click",async()=>{
    try{const file=dumpCsvFile(getText());if(!navigator.canShare({files:[file]}))throw new Error();
     await navigator.share({files:[file],title:"Экспорт P-Tools"});status.textContent="Файл передан через системное меню.";
    }catch(error){if(error?.name!=="AbortError")status.textContent="Системная отправка недоступна. Используй другой способ экспорта.";}
   });
  }
  document.getElementById("dumpCsvText").value=csv;
  panel.scrollIntoView({behavior:"smooth",block:"start"});
 });
 document.getElementById("dumpSaved").addEventListener("click",e=>{
  const load=e.target.closest("[data-load]"),hist=e.target.closest("[data-history]"),del=e.target.closest("[data-delete]");
  if(hist){const box=document.getElementById("dumpHistory"+hist.dataset.history);if(box)box.style.display=box.style.display==="none"?"block":"none";return;}
  if(del){const idx=Number(del.dataset.delete),list=getDumpItems(),item=list[idx];if(!item)return;const ok=window.confirm(`Удалить товар «${item.name||"Без названия"}» вместе с его историей? Это действие нельзя отменить.`);if(!ok)return;list.splice(idx,1);saveDumpItems(list);notify("Товар удалён.");renderDump();return;}
  if(!load)return;const idx=Number(load.dataset.load),item=getDumpItems()[idx];if(!item)return;loadedId=idx;
  document.getElementById("dumpFormTitle").textContent="Редактировать товар";document.getElementById("dumpName").value=item.name||"";document.getElementById("dumpOwnUrl").value=item.url||"";document.getElementById("dumpDiff").value=item.diff??5;document.getElementById("dumpMin").value=item.min??"";document.getElementById("dumpCompetitorPrices").value=pricesToText(item.competitorPrices||[]);document.getElementById("dumpSearch").value=item.search||"";document.getElementById("dumpLinks").value=item.links||"";document.getElementById("dumpOffers").value=item.competitorOffers||"";document.getElementById("dumpFrequency").value=String(item.monitoring?.frequency||30);document.getElementById("dumpAlerts").checked=item.monitoring?.alerts!==false;priceModeBox.querySelectorAll("button").forEach(x=>x.classList.toggle("active",x.dataset.priceMode===(item.monitoring?.priceMode||"confirm")));updatePriceModeNote();mode=item.mode||"both";modeBox.querySelectorAll("button").forEach(x=>x.classList.toggle("active",x.dataset.mode===mode));document.getElementById("dumpSearchField").style.display=mode==="links"?"none":"grid";document.getElementById("dumpLinksField").style.display=mode==="search"?"none":"grid";document.getElementById("dumpSave").textContent="Обновить товар";document.getElementById("dumpNew").style.display="block";lastCalc=null;notify("Товар загружен. Измени данные; для новой записи в истории сначала нажми «Рассчитать», затем «Обновить товар».");
 });
}
