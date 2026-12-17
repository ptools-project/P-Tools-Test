async function verifyTelegram(initData){
    const response=await fetch(PTOOLS_SUPABASE_URL+"/functions/v1/ptools-api",{
      method:"POST",
      headers:{
        "Content-Type":"application/json",
        "apikey":PTOOLS_SUPABASE_PUBLISHABLE_KEY
      },
      body:JSON.stringify({initData:initData})
    });
    const result=await response.json();
    if(!response.ok || !result.ok || result.status !== "Telegram подтверждён"){
      throw new Error(result.error||result.message||"Сервер не подтвердил Telegram");
    }
    return result;
}

// CSV is sent only to the Telegram user whose signed initData is verified by the server.
async function sendDumpCsvToTelegram(csv){
 const initData=window.Telegram?.WebApp?.initData;
 if(!initData)throw new Error("Открой приложение через тестового Telegram-бота.");
 const response=await fetch(PTOOLS_SUPABASE_URL+"/functions/v1/ptools-export",{
  method:"POST",headers:{"Content-Type":"application/json","apikey":PTOOLS_SUPABASE_PUBLISHABLE_KEY},
  body:JSON.stringify({initData,csv})
 });
 const result=await response.json().catch(()=>({}));
 if(!response.ok||result.ok!==true)throw new Error(result.error||"Отправка CSV недоступна. Проверь настройку ptools-export.");
}
