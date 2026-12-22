var $=function(s,r){return (r||window.RT_ROOT||document).querySelector(s)};
const slideOf=t=>Math.round(t.scrollLeft/t.clientWidth),showSlide=(r,n)=>{const all=r.querySelectorAll('.slide').length,b=r.querySelectorAll('[data-step]'),c=r.querySelector('.reelnum'),w=`${n+1} of ${all}`;if(c.textContent!==w)c.textContent=w;b[0].disabled=n<=0;b[1].disabled=n>=all-1};
document.addEventListener('click',e=>{const b=e.target.closest('[data-step]');if(!b)return;const r=b.closest('.reel'),t=r.querySelector('.track'),all=r.querySelectorAll('.slide').length,n=Math.max(0,Math.min(all-1,slideOf(t)+ +b.dataset.step));t.scrollTo({left:n*t.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});showSlide(r,n);if(b.disabled)[...r.querySelectorAll('[data-step]')].find(x=>!x.disabled)?.focus({preventScroll:true})});
document.addEventListener('scroll',e=>{const t=e.target;if(t.classList?.contains('track')){clearTimeout(t._w);t._w=setTimeout(()=>showSlide(t.closest('.reel'),slideOf(t)),140)}},true);
document.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d||!e.target.classList?.contains('track'))return;e.preventDefault();e.target.closest('.reel').querySelector(`[data-step="${d}"]`).click();e.target.focus({preventScroll:true})});


(function () {
  var R=window.RT_ROOT||document,menu=$('#menu'),nav=$('#nav');
  menu.addEventListener('click',function(){menu.setAttribute('aria-expanded',nav.classList.toggle('open'))});
  /* inside Kajabi the outer page does the scrolling, so tell it where to go */
  R.addEventListener('click',function(e){
    var a=e.target.closest('a[href^="#"]');if(!a)return;
    var t=R.getElementById(a.getAttribute('href').slice(1));if(!t||(window.parent===window&&R===document))return;
    e.preventDefault();t.setAttribute('tabindex','-1');t.focus({preventScroll:true});
    if(window.parent===window)return t.scrollIntoView();
    window.parent.postMessage({type:'iframe-scroll',id:'radical-table',top:Math.max(0,Math.round(t.getBoundingClientRect().top+window.scrollY))},'*');
  });
    if(R.querySelector('[data-biz]'))R.addEventListener('click',function(e){
    if(!e.target.closest('#copy'))return;
    var u=location.href.split('#')[0],say=function(m){$('#copied').textContent=m};
    if(!navigator.clipboard)return say(u);
    navigator.clipboard.writeText(u).then(function(){say('Link copied.')},function(){say(u)});
  });
  /* business search */
  var form=$('#find');if(!form)return;
  var biz=JSON.parse($('#biz').textContent),p=new URLSearchParams(location.search);
  ['q','near','type'].forEach(function(k){if(p.get(k))form.elements[k].value=p.get(k)});
  var skip={a:1,an:1,the:1,and:1,or:1,for:1,to:1,my:1,me:1,i:1,need:1,in:1,of:1,near:1,someone:1};
  function words(s){return s.toLowerCase().replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(function(w){return w&&!skip[w]}).map(function(w){return w.length>4?w.replace(/s$/,''):w})}
  function run(save){
    var q=words(form.elements.q.value),z=words(form.elements.near.value),t=form.elements.type.value,n=0;
    biz.forEach(function(b){
      var ok=(!t||b.t===t)&&q.every(function(w){return b.w.indexOf(w)>=0})&&(b.o||z.every(function(w){return b.z.indexOf(w)>=0}));
      $('[data-id="'+b.id+'"]').hidden=!ok;if(ok)n++;
    });
    $('#said').textContent=n?n+(n===1?' business':' businesses'):'No matches';
    $('#none').hidden=n>0;
    if(save){var s=new URLSearchParams();['q','near','type'].forEach(function(k){if(form.elements[k].value)s.set(k,form.elements[k].value)});history.replaceState(null,'',s.toString()?'?'+s:location.pathname)}
  }
  form.addEventListener('submit',function(e){e.preventDefault();run(true)});
  form.addEventListener('input',function(){run(true)});
  run(false);
  window.newBiz=function(list){biz=list;run(false)};
})();
