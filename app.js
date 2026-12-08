const $=id=>document.getElementById(id);
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
let habits=read("habits",[false,false,false,false]), tx=read("tx",[]), workouts=read("workouts",0), workoutLog=read("workoutLog",[]), goal=read("goal",""), pct=read("pct",0);
const names=["Проснулся вовремя","Выпил достаточно воды","Был активен сегодня","Запланировал завтрашний день"];
$("today").textContent=new Date().toLocaleDateString("ru-RU",{weekday:"long",day:"numeric",month:"long"});
function renderHabits(){ $("habits").innerHTML=names.map((n,i)=>`<label class="habit ${habits[i]?"done":""}"><input type="checkbox" data-i="${i}" ${habits[i]?"checked":""}><span>${n}</span><small>${habits[i]?"Готово":"Отметить"}</small></label>`).join("");$("dailyBar").style.width=(habits.filter(Boolean).length/4*100)+"%";$("dailyText").textContent=`${habits.filter(Boolean).length} из 4 привычек выполнено`;document.querySelectorAll("#habits input").forEach(el=>el.addEventListener("change",e=>{habits[+e.target.dataset.i]=e.target.checked;write("habits",habits);renderHabits()}))}
function money(n){return Number(n).toLocaleString("ru-RU",{minimumFractionDigits:2,maximumFractionDigits:2})+" €"}
function renderMoney(){let inc=tx.filter(x=>x.kind==="income").reduce((s,x)=>s+x.amount,0),exp=tx.filter(x=>x.kind==="expense").reduce((s,x)=>s+x.amount,0);$("income").textContent=money(inc);$("expense").textContent=money(exp);$("balance").textContent=money(inc-exp);$("transactions").innerHTML=tx.length?tx.slice().reverse().map(x=>`<div class="card transaction"><div><b>${escapeHtml(x.desc||"Операция")}</b><small>${new Date(x.date).toLocaleDateString("ru-RU")}</small></div><b class="${x.kind==="income"?"positive":"negative"}">${x.kind==="income"?"+":"−"}${money(x.amount)}</b></div>`).join(""):'<p class="muted">Операций пока нет.</p>'}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("addMoney").onclick=()=>{let amount=Number($("amount").value);if(!amount||amount<=0){alert("Введи сумму больше нуля.");return}tx.push({amount,desc:$("description").value.trim(),kind:$("kind").value,date:new Date().toISOString()});write("tx",tx);$("amount").value="";$("description").value="";renderMoney()};
function renderWorkouts(){
  $("workouts").textContent=workouts+workoutLog.length;
  $("workoutTotalMinutes").textContent=workoutLog.reduce((sum,w)=>sum+w.minutes,0);
  $("workoutHistory").innerHTML=workoutLog.length
    ? workoutLog.slice().reverse().map(w=>`<div class="card transaction"><div><b>${escapeHtml(w.type)}</b><small>${new Date(w.date).toLocaleDateString("ru-RU")}${w.note?" · "+escapeHtml(w.note):""}</small></div><b class="positive">${w.minutes} мин</b></div>`).join("")
    : '<p class="muted">Пока нет записанных тренировок. Добавь первое занятие выше.</p>';
}
$("logWorkout").onclick=()=>{
  const minutes=Number($("workoutMinutes").value);
  if(!Number.isInteger(minutes)||minutes<1||minutes>600){alert("Укажи длительность от 1 до 600 минут.");return}
  workoutLog.push({type:$("workoutType").value,minutes,note:$("workoutNote").value.trim(),date:new Date().toISOString()});
  write("workoutLog",workoutLog);
  $("workoutMinutes").value="";$("workoutNote").value="";
  renderWorkouts();
};
renderWorkouts();
$("goalText").value=goal;$("saveGoal").onclick=()=>{goal=$("goalText").value;write("goal",goal);alert("Цель сохранена.")};$("goalProgress").value=pct;$("goalPercent").textContent=pct+"%";$("goalBar").style.width=pct+"%";$("goalProgress").oninput=e=>{pct=+e.target.value;$("goalPercent").textContent=pct+"%";$("goalBar").style.width=pct+"%";write("pct",pct)};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab,.page").forEach(x=>x.classList.remove("active"));b.classList.add("active");$(b.dataset.tab).classList.add("active")});
$("reminder").checked=read("reminder",false);$("reminder").onchange=e=>write("reminder",e.target.checked);
$("dayCount").textContent=read("dayCount",1);renderHabits();renderMoney();
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./service-worker.js").catch(()=>{});
