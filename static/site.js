(function(){
var cfg=document.querySelector('[data-form]');
document.querySelectorAll('[data-form]').forEach(function(f){
 f.addEventListener('submit',function(e){
  var ep=f.getAttribute('action'),msg=f.querySelector('[data-msg]'),d=new FormData(f);
  if(d.get('_gotcha')){e.preventDefault();return}
  if(!ep||ep==='#'||ep.slice(-1)==='#'){
   e.preventDefault();
   var t='Hi Highlight Electrical, enquiry from the website:%0AName: '+encodeURIComponent(d.get('name'))+'%0APhone: '+encodeURIComponent(d.get('phone'))+'%0APostcode: '+encodeURIComponent(d.get('postcode'))+'%0AService: '+encodeURIComponent(d.get('service'))+'%0A'+encodeURIComponent(d.get('message')||'');
   window.open('https://wa.me/447872313080?text='+t,'_blank');
   msg.textContent='Opening WhatsApp so you can send your enquiry. Or call 07872 313080.';return}
  e.preventDefault();
  fetch(ep,{method:'POST',body:d,headers:{Accept:'application/json'}}).then(function(r){
   if(r.ok){f.reset();msg.textContent='Thank you, we will be in touch shortly.'}else{msg.textContent='Sorry, something went wrong. Please call 07872 313080.'}
  }).catch(function(){msg.textContent='Sorry, something went wrong. Please call 07872 313080.'});
 });
});
var ck=document.getElementById('ck');
if(ck){try{if(!localStorage.getItem('c'))ck.hidden=false}catch(e){}
 ck.addEventListener('click',function(e){var v=e.target.getAttribute('data-c');if(!v)return;try{localStorage.setItem('c',v)}catch(x){}
  if(v==='y'&&window.gtag)gtag('consent','update',{analytics_storage:'granted'});ck.hidden=true});}
document.querySelectorAll('.nav a').forEach(function(a){a.addEventListener('click',function(){var t=document.getElementById('nt');if(t)t.checked=false})});
})();
