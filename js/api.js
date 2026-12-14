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
