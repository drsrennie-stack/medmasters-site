# The Radical Table home page

`index.html` is the home page. Kajabi shows it in an iframe, so a change pushed here appears in Kajabi within a few minutes.

The page is a draft. It has a `noindex` line in the head to remove at launch. The last button (`id="checkout"`) needs the Kajabi checkout link, with `target="_top"`.

Kajabi embed code, for a full-width code block:

```html
<style>.rt-embed{padding:0!important;max-width:none!important}#radical-table{display:block;width:100%;border:0;height:4200px}</style>
<iframe id="radical-table" src="https://drsrennie-stack.github.io/medmasters-site/radical-table/" title="The Radical Table" scrolling="no"></iframe>
<script>
(function(){var f=document.getElementById('radical-table'),o=new URL(f.src).origin;
window.addEventListener('message',function(e){var d=e.data;if(e.origin!==o||!d||d.id!=='radical-table')return;
if(d.type==='iframe-height')f.style.height=d.height+'px';
if(d.type==='iframe-scroll')window.scrollTo({top:f.getBoundingClientRect().top+window.scrollY+d.top-20,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});});})();
</script>
```
