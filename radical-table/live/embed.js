/* Sits on the Kajabi page: sizes the frame, scrolls to links, and passes the search words along. */
(function(){var f=document.getElementById('radical-table'),o=new URL(f.src).origin;
window.addEventListener('message',function(e){var d=e.data;if(e.origin!==o||e.source!==f.contentWindow||!d||d.id!=='radical-table')return;
if(d.type==='iframe-height')f.style.height=d.height+'px';
if(d.type==='iframe-scroll')window.scrollTo({top:f.getBoundingClientRect().top+window.scrollY+d.top-20,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
if(location.search)f.src=f.src+location.search})();
