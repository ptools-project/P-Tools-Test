// Desktop mouse drag; touch and trackpad keep native scrolling.
function enableCategoryDrag(el){
 let drag=null,suppressClick=false;
 el.addEventListener("pointerdown",e=>{
  if(e.pointerType!=="mouse"||e.button!==0||el.scrollWidth<=el.clientWidth)return;
  suppressClick=false;
  drag={id:e.pointerId,x:e.clientX,scroll:el.scrollLeft,moved:false};
 });
 window.addEventListener("pointermove",e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(e.buttons===0){finish(e);return;}
  const delta=e.clientX-drag.x;
  if(!drag.moved&&Math.abs(delta)<5)return;
  if(!drag.moved){drag.moved=true;el.classList.add("dragging");el.setPointerCapture(e.pointerId);}
  e.preventDefault();el.scrollLeft=drag.scroll-delta;
 },{passive:false});
 function finish(e){
  if(!drag||e.pointerId!==drag.id)return;
  suppressClick=drag.moved;
  if(el.hasPointerCapture(e.pointerId))el.releasePointerCapture(e.pointerId);
  el.classList.remove("dragging");drag=null;
  setTimeout(()=>{suppressClick=false;},0);
 }
 window.addEventListener("pointerup",finish);
 window.addEventListener("pointercancel",finish);
 el.addEventListener("lostpointercapture",finish);
 el.addEventListener("click",e=>{if(suppressClick){e.preventDefault();e.stopImmediatePropagation();}},true);
 el.addEventListener("wheel",e=>{
  if(Math.abs(e.deltaX)>=Math.abs(e.deltaY)||el.scrollWidth<=el.clientWidth||e.ctrlKey)return;
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?el.clientWidth:1);
  const canScroll=delta<0?el.scrollLeft>0:el.scrollLeft<el.scrollWidth-el.clientWidth-1;
  if(canScroll){e.preventDefault();el.scrollLeft+=delta;}
 },{passive:false});
}
enableCategoryDrag(document.getElementById("categories"));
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
