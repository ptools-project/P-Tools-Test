function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function notify(msg){const tg=window.Telegram?.WebApp;if(tg?.showAlert)tg.showAlert(msg);else alert(msg)}
