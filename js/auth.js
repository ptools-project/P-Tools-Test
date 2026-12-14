const tg=window.Telegram?.WebApp;
async function authenticateTelegram(){
  const status=document.getElementById("accountStatus");
  const profileId=document.getElementById("profileId");
  if(!tg || !tg.initData){
    status.textContent="Открой P-Tools через Telegram";
    profileId.textContent="Нет данных Telegram-сеанса";
    return;
  }
  status.textContent="Проверяем Telegram…";
  try{
    const result=await verifyTelegram(tg.initData);
    status.textContent="Telegram подтверждён";
    profileId.textContent=result.username?"@"+result.username:"Telegram ID: "+result.telegram_id;
    document.getElementById("profileName").textContent=result.first_name||"Пользователь Telegram";
    renderProfile();
  }catch(error){
    status.textContent="Ошибка авторизации";
    profileId.textContent=error.message||"Не удалось связаться с сервером";
  }
}
