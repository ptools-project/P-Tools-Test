document.getElementById("categories").addEventListener("click",e=>{
  const b=e.target.closest(".cat");if(!b)return;
  activeCategory=b.dataset.cat;
  document.querySelectorAll(".cat").forEach(x=>x.classList.toggle("active",x===b));render();
});
document.getElementById("searchInput").addEventListener("input",render);
document.querySelectorAll(".nav").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
document.getElementById("backBtn").addEventListener("click",()=>showPage("catalog"));
render();
renderProfile();

if(tg){
  tg.ready();tg.expand();
  const user=tg.initDataUnsafe?.user;
  if(user){
    const name=[user.first_name,user.last_name].filter(Boolean).join(" ");
    document.getElementById("profileName").textContent=name||"Пользователь Telegram";
    document.getElementById("profileId").textContent=user.username?"@"+user.username:"Telegram ID: "+user.id;
    document.getElementById("avatar").textContent=(user.first_name||"P").charAt(0).toUpperCase();
    renderProfile();
  }
  authenticateTelegram();
}
