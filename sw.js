const CACHE="hydro-v21";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
/* Internet first, so updates show up; saved copy when offline. */
self.addEventListener("fetch",e=>{
const url=new URL(e.request.url);
const ours=url.origin===location.origin||url.href.startsWith("https://www.gstatic.com/firebasejs/");
if(e.request.method!=="GET"||!ours)return;
e.respondWith(fetch(e.request).then(res=>{
if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}
return res
}).catch(()=>caches.match(e.request).then(hit=>hit||Response.error())))
});
self.addEventListener("notificationclick",e=>{
e.notification.close();
/* Tapping the reminder itself (the only choice on iPhone) opens Add a drink */
const action=e.action||"add";
e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>{
const open=list.find(c=>c.url.startsWith(self.registration.scope));
if(!open)return clients.openWindow(action?"./?action="+action:"./");
if(action)open.postMessage({action});
return open.focus()
}))
});
/* Reminders sent while the app is closed */
const MESSAGES=["Time for a little water 💧","A quick sip would be lovely.","Water you waiting for? 💧","Your mascot is getting thirsty 🥺","Small sips win the day 💪"];
self.addEventListener("push",e=>{
e.waitUntil(self.registration.showNotification("Wave Spring 💧",{body:MESSAGES[Math.floor(Math.random()*MESSAGES.length)],tag:"hydro-reminder",renotify:true,icon:"logo-192.png",
actions:[{action:"log",title:"💧 Log water"},{action:"snooze",title:"😴 Snooze"}]}))
});
