/* Reads published businesses from The Radical Table's database. The key below is the public one:
   the database itself decides what a visitor may read. If it cannot be reached, the page keeps the copy it was built with. */
(function(){
  var DB='https://ehwhoefzgmepuxkyvgho.supabase.co',KEY='sb_publishable_TpllMMSc_hKTbFsxwLmbVg_BMCNnoL6',OWN=["refinery-aesthetics", "medmasters-collaborative", "dot-orchard-photography"];
  var R=window.RT_ROOT||document,LIVE='https://www.theradicaltable.com/',mark=R.querySelector('[data-biz]'),one=mark&&mark.dataset.biz,first=R.getElementById('first'),some=R.getElementById('some'),all=R.getElementById('all'),hits=R.getElementById('hits'),seat=R.getElementById('seated');
  /* The "are you human" check (Cloudflare Turnstile) on the two forms that make a listing. It sits outside our own space on the page, where Cloudflare can reach it. */
  function human(form,before){
    var box=document.createElement('div'),host=window.RT_ROOT&&window.RT_ROOT.host,id=null,seen=false;
    if(host){var slot=document.createElement('slot');slot.name='human';form.insertBefore(slot,before);box.slot='human';host.append(box)}else form.insertBefore(box,before);
    var draw=function(){id=window.turnstile.render(box,{sitekey:'0x4AAAAAAHH1r_4UTLICtwV-',theme:'light',action:'listing'})};
    var load=function(){if(seen)return;seen=true;if(window.turnstile)return draw();var t=document.createElement('script');t.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';t.async=true;t.onload=draw;document.head.appendChild(t)};
    form.addEventListener('focusin',load);form.addEventListener('input',load);
    return {load:load,token:function(){return id!==null&&window.turnstile.getResponse(id)||''},again:function(){if(id!==null)window.turnstile.reset(id)}}}
  function addListing(d){return fetch(DB+'/functions/v1/add-listing',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(d)}).then(function(r){return r.json().catch(function(){return {}}).then(function(x){if(!r.ok)throw new Error(x&&x.message||'');return x})})}
  var HUMAN='Please finish the "are you human" check above the button, then press Send again. If you do not see it, write to srennie@medmasterscollaborative.com and we will add your listing for you.';
  var stop=R.getElementById('stop');
  if(stop)stop.addEventListener('submit',function(ev){
    ev.preventDefault();var box=R.getElementById('mail'),said=R.getElementById('stopsaid'),b=stop.querySelector('button'),v=box.value.trim();
    if(!/^[^@ ]+@[^@ ]+[.][^@ ]+$/.test(v)){box.setAttribute('aria-invalid','true');said.textContent='Please type your whole email address, such as name@example.com.';box.focus();return}
    box.removeAttribute('aria-invalid');b.disabled=true;said.textContent='Sending...';
    fetch(DB+'/rest/v1/rpc/stop_emails',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({address:v,web:R.getElementById('web').value})}).then(function(r){if(!r.ok)throw 0;said.textContent='Done. We have your request, and marketing email to '+v+' will stop within 10 business days.';box.value=''}).catch(function(){said.textContent='That did not go through. Please try again, or write to srennie@medmasterscollaborative.com.'}).then(function(){b.disabled=false});
  });
  var hi=R.getElementById('hello');
  if(hi)hi.addEventListener('submit',function(ev){
    ev.preventDefault();var g=function(i){return R.getElementById(i)},said=g('hellosaid'),b=hi.querySelector('button'),d={},bad='';
    hi.querySelectorAll('input,textarea,select').forEach(function(x){d[x.name]=x.value.trim();x.removeAttribute('aria-invalid')});
    [['first_name','Please type your first name.'],['email','Please type your whole email address, such as name@example.com.'],['business','Please type the name of your business.']].forEach(function(q){
      if(!d[q[0]]||q[0]=='email'&&!/^[^@ ]+@[^@ ]+[.][^@ ]+$/.test(d.email)){g(q[0]).setAttribute('aria-invalid','true');if(!bad){bad=q[1];g(q[0]).focus()}}});
    if(bad){said.textContent=bad;return}
    b.disabled=true;said.textContent='Sending...';
    fetch(DB+'/rest/v1/rpc/send_welcome',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(d)}).then(function(r){if(!r.ok)throw 0;try{if(!localStorage.getItem('rt-your-page'))localStorage.setItem('rt-your-page',JSON.stringify({first_name:d.first_name,email:d.email,business:d.business,town:d.town,summary:d.does.slice(0,240),website:d.website,design:d.design,color_words:d.colors}))}catch(e){}hi.reset();said.textContent='Thank you, '+d.first_name+'. We have your answers. Next, say hello to everyone.'}).catch(function(){said.textContent='That did not go through. Your answers are still here, so please try again.'}).then(function(){b.disabled=false});
  });
  var tk=R.getElementById('ticket');
  if(tk)tk.addEventListener('submit',function(ev){
    ev.preventDefault();var g=function(i){return R.getElementById(i)},said=g('ticketsaid'),b=tk.querySelector('button'),d={kind:''},bad='',pick=tk.querySelector('[name=kind]:checked');
    tk.querySelectorAll('input:not([type=radio]),textarea').forEach(function(x){d[x.name]=x.value.trim();x.removeAttribute('aria-invalid')});if(pick)d.kind=pick.value;
    [['kind','Please choose what this is about.'],['details','Please tell us what you would like us to do.'],['name','Please type your name.'],['email','Please type your whole email address, such as name@example.com.']].forEach(function(q){
      if(!d[q[0]]||q[0]=='email'&&!/^[^@ ]+@[^@ ]+[.][^@ ]+$/.test(d.email)){if(q[0]!='kind')g(q[0]).setAttribute('aria-invalid','true');if(!bad){bad=q[1];(q[0]=='kind'?tk.querySelector('[name=kind]'):g(q[0])).focus()}}});
    if(bad){said.textContent=bad;return}
    b.disabled=true;said.textContent='Sending...';
    fetch(DB+'/rest/v1/rpc/send_request',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(d)}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(n){tk.reset();said.textContent='We have it. Your request number is '+n+'. We will write to you at '+d.email+'.'}).catch(function(){said.textContent='That did not go through. Your words are still here, so please try again.'}).then(function(){b.disabled=false});
  });
  var inf=R.getElementById('info');
  if(inf)(function(){
    var g=function(i){return R.getElementById(i)},said=g('infosaid'),SAVE='rt-your-page',at=1,LAST=5,hues=[],got={logo:[],photos:[],videos:[],papers:[]},num=0,busy=false,
      MAX={logo:3,photos:20,videos:3,papers:3},WORD={logo:'logo files',photos:'photos',videos:'videos',papers:'PDF files'},sentId=null,sentFor='';
    function mk(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
    function wide(n){return n<1048576?Math.max(1,Math.round(n/1024))+' KB':(n/1048576).toFixed(1)+' MB'}
    /* the boxes people can add more of */
    var REP={services:{one:'Service',max:15,f:[['title','Name',120],['description','What is it? (optional)',600,1],['price','Price (optional)',60],['length','How long it takes (optional)',60]]},
      likes:{one:'Website',max:5,f:[['url','Web address',300],['why','What do you like about it? (optional)',400]]},
      quotes:{one:'Customer',max:6,f:[['text','What they said, word for word',600,1],['name','Their first name',80]],ok:'They said I can use their words and first name'}};
    function box(k){return inf.querySelector('[data-rep='+k+']')}
    function addItem(k,v,focus){
      var o=REP[k],s=box(k).querySelector('.set'),d=mk('div','item');if(s.children.length>=o.max)return say('That is as many as fit here. Add the rest under "Anything else".');
      d.setAttribute('role','group');
      o.f.forEach(function(q){var w=mk('div'),l=mk('label',null,q[1]),i=mk(q[3]?'textarea':'input');i.id='r'+(++num);l.htmlFor=i.id;i.maxLength=q[2];i.dataset.k=q[0];i.value=v&&v[q[0]]||'';w.append(l,i);d.append(w)});
      if(o.ok){var l=mk('label','tick'),c=mk('input');c.type='checkbox';c.dataset.k='ok';c.checked=!!(v&&v.ok);l.append(c,mk('span',null,o.ok));d.append(l)}
      var x=mk('button','txt','Remove');x.type='button';x.onclick=function(){d.remove();count(k);keep();box(k).querySelector('[data-add]').focus()};d.append(x);s.append(d);count(k);if(focus)d.querySelector('input,textarea').focus();
    }
    function count(k){[].forEach.call(box(k).querySelector('.set').children,function(d,i){d.setAttribute('aria-label',REP[k].one+' '+(i+1));d.querySelector('.txt').setAttribute('aria-label','Remove '+REP[k].one.toLowerCase()+' '+(i+1))})}
    function readItems(k){return [].map.call(box(k).querySelector('.set').children,function(d){var o={};d.querySelectorAll('[data-k]').forEach(function(i){o[i.dataset.k]=i.type=='checkbox'?i.checked:i.value.trim()});return o}).filter(function(o){return o[REP[k].f[0][0]]})}
    /* colors */
    function drawHues(){var u=g('hues');u.textContent='';hues.forEach(function(h,n){var l=mk('li'),i=mk('i'),b=mk('button','txt','Remove');i.style.background=h;i.setAttribute('aria-hidden','true');b.type='button';b.setAttribute('aria-label','Remove color '+h);b.onclick=function(){hues.splice(n,1);drawHues();keep();g('addhue').focus()};l.append(i,mk('b',null,(n?'':'Main color: ')+h),b);u.append(l)})}
    g('addhue').onclick=function(){var h=g('hue').value;if(hues.length>=5)return say('Five colors is the most we can take. Remove one first.');if(hues.indexOf(h)<0)hues.push(h);drawHues();keep();say('Color '+h+' added.')};
    /* files stay in this browser until Send */
    function drawFiles(k){var u=g(k+'-got');u.textContent='';got[k].forEach(function(o,n){
      var l=mk('li'),p,m=mk('div'),b=mk('button','txt','Remove');if(/^image/.test(o.file.type)){p=mk('img');p.alt='';p.src=o.url}else p=mk('i',null,o.file.name.split('.').pop().toUpperCase().slice(0,4));
      m.append(mk('b',null,o.file.name),mk('span','small soft',wide(o.file.size)));
      if(k=='photos'){var t=mk('label','small','Who or what is in it? (optional)'),i=mk('input');i.id='r'+(++num);t.htmlFor=i.id;i.maxLength=240;i.value=o.about||'';i.oninput=function(){o.about=i.value};m.append(t,i)}
      b.type='button';b.setAttribute('aria-label','Remove '+o.file.name);b.onclick=function(){if(o.url)URL.revokeObjectURL(o.url);got[k].splice(n,1);drawFiles(k);g(k).focus()};l.append(p,m,b);u.append(l)})}
    inf.querySelectorAll('[data-files]').forEach(function(i){i.addEventListener('change',function(){
      var k=i.dataset.files,ok=i.accept.split(','),no=[];
      [].forEach.call(i.files,function(x){
        if(ok.indexOf(x.type)<0)no.push(x.name+' is not a kind of file we can take here.');
        else if(x.size>52428800)no.push(x.name+' is bigger than 50 MB.'+(k=='videos'?' Paste a link to it instead.':''));
        else if(got[k].length>=MAX[k])no.push(x.name+' was left out. We can take '+MAX[k]+' '+WORD[k]+'.');
        else if(!got[k].some(function(o){return o.file.name==x.name&&o.file.size==x.size}))got[k].push({file:x,url:/^image/.test(x.type)?URL.createObjectURL(x):''})});
      i.value='';drawFiles(k);say(no.length?no.join(' '):got[k].length+' '+(got[k].length==1?WORD[k].replace(/s$/,''):WORD[k])+' ready to send.')})});
    /* booking questions follow the choice */
    function booking(){var c=inf.querySelector('[name=book]:checked'),v=c?c.value:'';g('booking').hidden=!v||/^(No|Call)/.test(v);g('booklinkbox').hidden=!/already/.test(v);g('bookmore').hidden=/already/.test(v)}
    function logo(){var c=inf.querySelector('[name=logo_plan]:checked'),v=c?c.value:'';g('havelogo').hidden=v!='I have a logo';g('makelogo').hidden=v!='Create a logo for me'}
    /* the card that goes up right away starts from what they already typed */
    var STATES=[].map.call(g('card_state').options,function(o){return o.value}).filter(Boolean),AB={CA:'California',WI:'Wisconsin'};
    function card(first){
      var on=inf.querySelector('[name=card_now]').checked;g('cardbox').hidden=!on;if(!on||!first)return;
      var put=function(i,v){if(!g(i).value&&v)g(i).value=v.slice(0,g(i).maxLength>0?g(i).maxLength:300)},p=g('town').value.split(','),q=(p[1]||'').trim(),st=AB[q.toUpperCase()]||STATES.filter(function(x){return x.toLowerCase()===q.toLowerCase()})[0];
      put('card_what',readItems('services').map(function(x){return x.title}).filter(Boolean).join(', ')||g('summary').value.trim());put('card_city',p[0].trim());if(st&&!g('card_state').value)g('card_state').value=st;
      put('card_contact',inf.querySelector('[name=show_phone]').checked&&g('phone').value.trim()||inf.querySelector('[name=show_email]').checked&&g('public_email').value.trim()||'')}
    function cardCheck(){
      if(!inf.querySelector('[name=card_now]').checked)return true;if(!g('email').value.trim())return bad(5,inf.querySelector('[name=card_now]'),'The small card needs an email from you. Add one in step 1, or uncheck this box and we will help you with the card.');var c=g('card_contact').value.trim();
      if(!g('type').value)return bad(1,g('type'),'Please choose your type of business, so your card goes in the right place.');
      if(!g('card_what').value.trim())return bad(5,g('card_what'),'Please say what you do, for your card.');
      if(!g('card_city').value.trim())return bad(5,g('card_city'),'Please type your town, for your card.');
      if(!g('card_state').value)return bad(5,g('card_state'),'Please choose your state, for your card.');
      if(!/^[^@ ]+@[^@ ]+[.][^@ ]+$/.test(c)&&c.replace(/[^0-9]/g,'').length<10)return bad(5,g('card_contact'),'Please type a business phone or email that customers can use.');return true}
    /* the lettering choices show the person's own business name */
    function names(){var v=g('business').value.trim()||'Your business name';inf.querySelectorAll('[data-say]').forEach(function(b){b.textContent=v})}
    var fs=mk('style');fs.textContent=[['Newsreader','newsreader'],['Source Serif','source-serif-4'],['Fraunces','fraunces'],['Libre Franklin','libre-franklin'],['Archivo','archivo'],['Bricolage','bricolage-grotesque']].map(function(x){return '@font-face{font-family:"'+x[0]+'";src:url(https://drsrennie-stack.github.io/medmasters-site/radical-table/fonts/'+x[1]+'.woff2) format("woff2");font-weight:200 900;font-display:swap}'}).join('');document.head.appendChild(fs);
    function say(t){said.textContent='';setTimeout(function(){said.textContent=t},30)}
    function read(){
      var d={};inf.querySelectorAll('[name]').forEach(function(x){if(x.name=='web')return;if(x.type=='checkbox')d[x.name]=x.checked;else if(x.type=='radio'){if(x.checked)d[x.name]=x.value}else d[x.name]=x.value.trim()});
      d.feel=[].map.call(inf.querySelectorAll('[data-in=feel]:checked'),function(x){return x.value});d.colors=hues.slice();Object.keys(REP).forEach(function(k){d[k]=readItems(k)});return d}
    function keep(){try{localStorage.setItem(SAVE,JSON.stringify(read()))}catch(e){}}
    function fill(d){
      inf.querySelectorAll('[name]').forEach(function(x){var v=d[x.name];if(x.type=='checkbox')x.checked=!!v;else if(x.type=='radio')x.checked=x.value===v;else if(x.name!='web')x.value=v||''});
      inf.querySelectorAll('[data-in=feel]').forEach(function(x){x.checked=(d.feel||[]).indexOf(x.value)>-1});
      hues=(Array.isArray(d.colors)?d.colors:[]).filter(function(h){return /^#[0-9a-f]{6}$/i.test(h)});drawHues();
      Object.keys(REP).forEach(function(k){box(k).querySelector('.set').textContent='';(d[k]||[]).forEach(function(v){addItem(k,v)})});['services','likes'].forEach(function(k){if(!(d[k]||[]).length)addItem(k)});booking();logo();names();card()}
    function go(n,quiet){
      at=n;inf.querySelectorAll('.stage').forEach(function(s){s.hidden=+s.dataset.stage!==n});
      R.querySelectorAll('[data-go]').forEach(function(b){if(+b.dataset.go===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
      g('infoback').hidden=n===1;g('infonext').textContent=n===LAST?'Send':'Next';said.textContent='';
      if(!quiet){g('st'+n).focus({preventScroll:true});R.querySelector('.walk').scrollIntoView({block:'start'})}}
    function bad(n,i,t){if(at!==n)go(n,true);i.setAttribute('aria-invalid','true');i.setAttribute('aria-describedby',((i.getAttribute('aria-describedby')||'').replace('infosaid','')+' infosaid').trim());i.focus();say(t);return false}
    function check(){
      inf.querySelectorAll('[aria-invalid]').forEach(function(x){x.removeAttribute('aria-invalid')});
      if(!g('first_name').value.trim())return bad(1,g('first_name'),'Please type your first name.');
      var em=g('email').value.trim();if(em&&!/^[^@ ]+@[^@ ]+[.][^@ ]+$/.test(em))return bad(1,g('email'),'Please type your whole email address, such as name@example.com, or leave it empty.');
      if(!g('business').value.trim())return bad(1,g('business'),'Please type the name of your business.');
      if(!em&&(at===LAST||at===4)&&g('phone').value.replace(/[^0-9]/g,'').length<10)return bad(4,g('phone'),'Please type a phone number so we can reach you, or add your email in step 1. Your number only shows on your page if you check the box.');return true}
    function allFiles(){return [].concat.apply([],Object.keys(got).map(function(k){if(k=='logo'&&g('havelogo').hidden)return [];return got[k].map(function(o){o.kind=k;return o})}))}
    /* photos are made smaller here, which also removes the place and time a phone hides inside them */
    async function ready(o){
      if(o.kind!='photos')return {body:o.file,type:o.file.type};
      var img=await createImageBitmap(o.file),k=Math.min(1,2400/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
      var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
      var b=await new Promise(function(ok){c.toBlob(ok,'image/jpeg',.88)});if(!b)throw 0;return {body:b,type:'image/jpeg'}}
    var EXT={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/svg+xml':'svg','application/pdf':'pdf','video/mp4':'mp4','video/quicktime':'mov','video/webm':'webm'};
    async function rpc(n,b){var r=await fetch(DB+'/rest/v1/rpc/'+n,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(b)});if(!r.ok)throw new Error((await r.json().catch(function(){return {}})).message||'');return r.status==204?null:r.json().catch(function(){return null})}
    var infHuman=human(inf,inf.querySelector('.acts')),d_card=function(){return inf.querySelector('[name=card_now]').checked};
    async function send(){
      if(!check()||!cardCheck())return;if(d_card()&&!infHuman.token()){infHuman.load();said.textContent=HUMAN;return}var all=allFiles(),d=read();if(all.length&&!d.rights)return bad(3,inf.querySelector('[name=rights]'),'Please check the box that says you may use these files.');
      if(busy)return;busy=true;var btns=inf.querySelectorAll('.acts button');btns.forEach(function(b){b.disabled=true});said.textContent='Sending your answers...';
      try{
        /* trying again after a dropped connection picks up where it stopped */
        var now=JSON.stringify(d);if(!sentId||sentFor!==now){sentId=await rpc('page_info_start',{p:d,web:g('web').value});sentFor=now;all.forEach(function(o){o.path=''})}
        for(var n=0;n<all.length;n++){var o=all[n];if(o.path)continue;said.textContent='Sending file '+(n+1)+' of '+all.length+'. Please keep this page open.';
          var r,x;try{r=await ready(o)}catch(e){throw {file:o}}
          var name=o.file.name.replace(/[.][^.]*$/,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,50);
          var path=sentId+'/'+o.kind+'/'+(n+1)+'-'+(name||'file')+'.'+EXT[r.type];
          x=await fetch(DB+'/storage/v1/object/member-files/'+path,{method:'POST',headers:{apikey:KEY,'Content-Type':r.type},body:r.body});
          if(!x.ok&&x.status!=409){var m=await x.json().catch(function(){return {}});if(!/exist|duplicate/i.test(m.message||''))throw new Error('')}
          o.path=path}
        await rpc('page_info_finish',{which:sentId,files:all.map(function(o){return {path:o.path,name:o.file.name,about:o.about||''}})});
        if(d.card_now){
          said.textContent='Putting your card up.';var up='';
          try{up=await addListing({token:infHuman.token(),business:d.business,type:d.type,services:d.card_what,city:d.card_city,state:d.card_state,contact:d.card_contact,website:/^(https?:[/][/])?[^ "<>@]+[.][^ "<>@]+$/i.test(d.website)?d.website:'',owner_name:d.first_name,owner_email:d.email,agreed:true,wants_notes:false,web:g('web').value})}catch(e){}
          g('donecard').textContent=up==='published'?'Your card is on the website now, under '+d.type+'.':up==='review'?'We are checking your card before it goes up, and we will write to you. If you already have a card in the listings, that one stays up.':'Your card did not go up this time. We have your answers, and you can add the card yourself from the business listings.';g('donecard').hidden=g('donesee').hidden=false}
        try{localStorage.removeItem(SAVE)}catch(e){}
        g('donewords').textContent='Your answers'+(all.length?' and '+all.length+(all.length==1?' file':' files'):'')+' came through, '+d.first_name+'.';
        inf.hidden=true;R.querySelector('.walk').parentNode.hidden=true;R.querySelector('.brief .pt').hidden=true;g('infodone').hidden=false;g('infodone').querySelector('h1').focus({preventScroll:true});g('infodone').scrollIntoView({block:'center'});
      }catch(e){
        if(e&&e.file)said.textContent='We could not open '+e.file.file.name+'. Remove it under "Photos and videos", then press Send again.';
        else said.textContent='That did not go through. Nothing you typed is lost, so please check your connection and press Send again.';}
      busy=false;btns.forEach(function(b){b.disabled=false})}
    inf.addEventListener('submit',function(e){e.preventDefault();if(at<LAST){if(at===1&&!check())return;keep();go(at+1)}else send()});
    g('infoback').onclick=function(){go(at-1)};
    R.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){var n=+b.dataset.go;if(at===1&&n>1&&!check())return;keep();go(n)}});
    inf.querySelectorAll('[data-add]').forEach(function(b){b.onclick=function(){addItem(b.dataset.add,null,true)}});
    inf.addEventListener('input',function(e){var n=e.target.name;e.target.removeAttribute('aria-invalid');if(n=='book')booking();if(n=='logo_plan')logo();if(n=='business')names();if(n=='card_now')card(true);keep()});
    var sure=false;g('wipe').onclick=function(){if(!sure){sure=true;this.textContent='Press again to clear everything you typed';return}sure=false;this.textContent='Clear them';try{localStorage.removeItem(SAVE)}catch(e){}fill({});Object.keys(got).forEach(function(k){got[k]=[];drawFiles(k)});go(1);say('Everything is cleared.')};
    window.addEventListener('beforeunload',function(e){if(!inf.hidden&&allFiles().length)e.preventDefault()});
    var old={};try{old=JSON.parse(localStorage.getItem(SAVE))||{}}catch(e){}fill(old);go(1,true);if(old.first_name||old.business)say('We kept what you typed last time.');
  })();
  var ny=R.getElementById('notyet');
  // The button stays off until this code is here, so a name and email can never end up in the web address
  if(ny)ny.querySelector('button').disabled=false;
  if(ny)ny.addEventListener('submit',function(ev){
    ev.preventDefault();var g=function(i){return R.getElementById(i)},said=g('notyetsaid'),b=ny.querySelector('button'),n=g('ny_name'),m=g('ny_email'),bad='';
    [n,m].forEach(function(x){x.value=x.value.trim();x.removeAttribute('aria-invalid')});
    if(!n.value){n.setAttribute('aria-invalid','true');bad='Please type your first name.';n.focus()}
    if(!/^[^@ ]+@[^@ ]+[.][^@ ]+$/.test(m.value)){m.setAttribute('aria-invalid','true');if(!bad){bad='Please type your whole email address, such as name@example.com.';m.focus()}}
    if(bad){said.textContent=bad;return}
    if(g('web').value)return;
    b.disabled=true;said.textContent='Sending...';
    // Kajabi hands each visitor its own copy of the form; we fill in that copy and send it
    fetch('/forms/2149821385/embed.js',{credentials:'same-origin'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){
      var k=/name=[\\]*["']authenticity_token[\\]*["'][^>]*?value=[\\]*["']([^"'\\]+)/.exec(t)||/value=[\\]*["']([^"'\\]+)[\\]*["'][^>]*?name=[\\]*["']authenticity_token/.exec(t),d=new URLSearchParams();
      if(k){var x=document.createElement('textarea');x.innerHTML=k[1];d.set('authenticity_token',x.value)}
      d.set('form_submission[name]',n.value);d.set('form_submission[email]',m.value);
      try{d.set('kjb_visitor_time_zone',Intl.DateTimeFormat().resolvedOptions().timeZone)}catch(e){}
      return fetch('/forms/2149821385/form_submissions',{method:'POST',credentials:'same-origin',body:d})
    }).then(function(r){if(!r.ok)throw 0;var q=n.value;ny.querySelectorAll('.pair,button,.small').forEach(function(x){x.hidden=true;x.style.display='none'});said.textContent='Thank you, '+q+'. One more step: look in your email for a message from The Radical Table and confirm that it was you. The notes start after that. If you do not see it, check your spam folder.';said.focus()}).catch(function(){b.disabled=false;said.textContent='That did not go through. Your words are still here, so please try again.'});
  });
  var fl=R.getElementById('freeform');
  // The button stays off until this code is here, so nothing typed can end up in the web address
  if(fl)fl.querySelector('button').disabled=false;
  var flHuman=fl&&human(fl,fl.querySelector('button'));
  // Each local ad links here with its own place, so the page talks about the same area as the ad
  var pl=/[?&]place=(wisconsin|northern-california)(?:&|$)/.exec(location.search);
  if(fl&&pl&&R.getElementById('fl_where')){
    var wi=pl[1]==='wisconsin';
    R.getElementById('fl_h').textContent='List your '+(wi?'Central Wisconsin':'Northern California')+' business for free';
    R.getElementById('fl_where').textContent=wi?'We have a local table in Central Wisconsin, around Stevens Point and Plover. Our office is in Fairfield, California, where our other local table is.':'We have a local table around Fairfield, Vacaville and Napa, and our office is in Fairfield.';
    R.getElementById('fl_state').value=wi?'Wisconsin':'California';
  }
  // The sample card turns into theirs as they type
  if(fl&&R.getElementById('fl_card'))(function(){
    var card=R.getElementById('fl_card'),note=R.getElementById('fl_cardnote'),was={},wasNote=note.textContent,at=function(k){return card.querySelector('[data-c='+k+']')},g=function(i){return R.getElementById('fl_'+i).value.trim()};
    ['type','business','what','town','public'].forEach(function(k){was[k]=at(k).textContent});
    var blank={type:'Kind of business',business:'Your business name',what:'What you do',town:was.town,public:was.public};
    function show(){
      var v={type:g('type'),business:g('business'),what:g('what'),town:g('city')||g('state')?(g('city')||'Your town')+', '+(g('state')||'your state'):'',public:g('public')},any=v.type||v.business||v.what||g('city')||v.public;
      Object.keys(v).forEach(function(k){at(k).textContent=v[k]||(any?blank:was)[k]});
      note.textContent=any?'This is your card so far.':wasNote;
    }
    fl.addEventListener('input',show);fl.addEventListener('change',show);show();
  })();
  if(fl)fl.addEventListener('submit',function(ev){
    ev.preventDefault();var g=function(i){return R.getElementById('fl_'+i)},said=R.getElementById('freesaid'),b=fl.querySelector('button'),v={},bad='',mail=/^[^@ ]+@[^@ ]+[.][^@ ]+$/;
    [['business','Please type your business name.'],['type','Please choose the kind of business.'],['what','Please tell us what services you offer.'],['city','Please type your town.'],['state','Please choose your state.'],['public','Please type a business phone or email that customers can use.'],['web',''],['name','Please type your name.'],['email','Please type your whole email address, such as name@example.com.']].forEach(function(q){
      var x=g(q[0]);v[q[0]]=x.value.trim();x.removeAttribute('aria-invalid');
      var wrong=q[0]==='web'?v.web&&!/^(https?:[/][/])?[^ "<>@]+[.][^ "<>@]+$/i.test(v.web):!v[q[0]]||q[0]==='email'&&!mail.test(v.email)||q[0]==='public'&&!mail.test(v.public)&&v.public.replace(/[^0-9]/g,'').length<10;
      if(wrong){x.setAttribute('aria-invalid','true');if(!bad){bad=q[1]||'Please check the website address, or leave it empty.';x.focus()}}});
    if(!bad&&!g('ok').checked){bad='Please check the box that says this is your business and you agree to the policies.';g('ok').focus()}
    if(bad){said.textContent=bad;return}
    var pass=flHuman.token();if(!pass){flHuman.load();said.textContent=HUMAN;said.focus();return}
    var notes=g('notes').checked;b.disabled=true;said.textContent='Sending...';
    addListing({token:pass,business:v.business,type:v.type,services:v.what,city:v.city,state:v.state,contact:v.public,website:v.web,owner_name:v.name,owner_email:v.email,agreed:true,wants_notes:notes,web:g('hp').value}).then(function(put){
      // Kajabi hands each visitor its own copy of the form; we fill in that copy and send it. If it fails, the listing is still saved.
      var kajabi=function(id){return fetch('/forms/'+id+'/embed.js',{credentials:'same-origin'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){
        var k=/name=[\\]*["']authenticity_token[\\]*["'][^>]*?value=[\\]*["']([^"'\\]+)/.exec(t)||/value=[\\]*["']([^"'\\]+)[\\]*["'][^>]*?name=[\\]*["']authenticity_token/.exec(t),d=new URLSearchParams();
        if(k){var x=document.createElement('textarea');x.innerHTML=k[1];d.set('authenticity_token',x.value)}
        d.set('form_submission[name]',v.name);d.set('form_submission[email]',v.email);
        return fetch('/forms/'+id+'/form_submissions',{method:'POST',credentials:'same-origin',body:d})}).then(function(r){return r.ok},function(){return false})};
      return (put==='published'?kajabi('2149822245'):Promise.resolve(false)).then(function(mail){return (notes?kajabi('2149822242'):Promise.resolve(false)).then(function(ok){return '/listed?up='+(put==='published'?mail?2:1:0)+(ok?'&notes=1':'')})})
    }).then(function(to){window.top.location.href=to}).catch(function(e){b.disabled=false;flHuman.again();said.textContent=e&&e.message==='human'?HUMAN:'That did not go through. Your words are still here, so please try again.'});
  });
  var lp=R.getElementById('listedp'),up=/[?&]up=([12])/.exec(location.search);
  if(lp&&up){R.getElementById('listedh').textContent='Your business is on our website.';lp.textContent='Thank you. You can see your card in the business listings now, under the kind of business you picked.'+(up[1]==='2'?' We sent you an email that tells you how to change it or take it down.':'')}
  var ln=R.getElementById('listednotes');if(ln&&/[?&]notes=1/.test(location.search))ln.hidden=false;
  /* the listings page: members and free listings together, in A to Z order */
  var lc=R.getElementById('lcards');
  if(lc)(function(){
    var mine=lc.querySelector('.mine'),kinds=R.getElementById('lkinds'),said=R.getElementById('lsaid'),q=R.getElementById('lq'),near=R.getElementById('lt'),kind='',rows=[],
    mk=function(t,x,c){var n=document.createElement(t);if(x)n.textContent=x;if(c)n.className=c;return n},
    to=function(u,t,who,out){var n=mk('a',t);n.href=u;if(out){n.target='_blank';n.rel='noopener nofollow ugc'}else if(u.charAt(0)==='/')n.target='_top';var s=mk('span',': '+who+(out?' (opens in a new tab)':''),'sr');n.append(s);return n},
    get=function(u,o){return fetch(DB+'/rest/v1/'+u,o||{headers:{apikey:KEY}}).then(function(r){if(!r.ok)throw 0;return r.json()})};
    function run(){
      var a=q.value.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean),z=near.value.trim().toLowerCase(),n=0;
      rows.forEach(function(o){var w=o.words,ok=(!kind||o.type===kind)&&a.every(function(x){return w.indexOf(x.length>3?x.replace(/s$/,''):x)>=0})&&(!z||o.online||o.town.toLowerCase().indexOf(z)>=0);o.li.hidden=!ok;if(ok)n++});
      [].forEach.call(lc.querySelectorAll('section'),function(g){g.hidden=!g.querySelector('li:not([hidden])')});
      said.className=n?'sr':'';said.textContent=n?n+(n===1?' business':' businesses'):'We do not have that business yet. Try another word, or leave the town empty.';
    }
    /* an ad or post can link here with ?q=words&near=town so the page opens on that business */
    try{var ask=new URLSearchParams(location.search);q.value=(ask.get('q')||'').slice(0,80);near.value=(ask.get('near')||'').slice(0,80)}catch(e){}
    /* thumbs: a random number kept in this browser lets one person give one and take it back */
    var mineUp={},me='';
    try{me=localStorage.getItem('rt-thumb')||'';mineUp=JSON.parse(localStorage.getItem('rt-thumbs')||'{}')}catch(e){}
    function thumb(o){
      var b=mk('button','','up'),t=mk('span');b.type='button';b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10.5v10H3.5v-10zM7 10.5l4.2-7.6c1.6 0 2.6 1.2 2.4 2.8l-.6 3.8h5.6c1.3 0 2.2 1.2 1.9 2.4l-1.7 6.9c-.2 1-1.1 1.7-2.1 1.7H7"/></svg>';b.append(t);
      function show(){var on=!!mineUp[o.id];t.textContent=o.n||'';b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label','Thumbs up for '+o.name+(o.n?', '+o.n+' so far':''))}
      b.onclick=function(){
        var on=!mineUp[o.id];b.disabled=true;
        if(!me){me=crypto.randomUUID();try{localStorage.setItem('rt-thumb',me)}catch(e){}}
        get('rpc/give_thumb',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({which:o.id,visitor:me,up:on})}).then(function(n){o.n=n;if(on)mineUp[o.id]=1;else delete mineUp[o.id];try{localStorage.setItem('rt-thumbs',JSON.stringify(mineUp))}catch(e){}said.textContent=on?'Your thumbs up for '+o.name+' was added.':'Your thumbs up for '+o.name+' was taken back.'},function(){said.textContent='The thumbs up did not go through. Please try again.'}).then(function(){b.disabled=false;show();b.focus()})};
      show();return b;
    }
    var post={method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:'{}'};
    Promise.all([get('businesses?select=slug,name,type,area,places,search_words,works_online,summary,logo_url,card_photo_url,card_photo_alt,card_color,business_contacts(kind,value,url),business_services(title,position)&status=eq.published'),get('rpc/listings_public',post),get('rpc/thumbs_public',post).catch(function(){return[]})]).then(function(got){
      rows=got[0].map(function(b){return{id:b.slug,name:b.name,type:b.type,sv:b.business_services.sort(function(x,y){return x.position-y.position}).map(function(s){return s.title}).join(', '),town:b.area,mem:b,more:b.places+' '+b.search_words,online:b.works_online,links:b.business_contacts.filter(function(c){return /^(Phone|Email|Website)$/.test(c.kind)&&c.url&&c.url.indexOf('/'+b.slug)<0}).map(function(c){return[c.url,c.kind==='Phone'?c.value:c.kind,c.kind==='Website']}).concat([['/'+b.slug,'See their page',false]])}})
      .concat(got[1].filter(function(o){/* a member's bigger card takes the place of the small one */return !got[0].some(function(b){return b.name.trim().toLowerCase()===o.business.trim().toLowerCase()&&((b.area||'')+' '+(b.places||'')).toLowerCase().indexOf(o.city.trim().toLowerCase())>=0})}).map(function(o){var m=o.contact.indexOf('@')>0,d=o.contact.replace(/[^0-9]/g,'');return{id:'f'+o.id,name:o.business,type:o.type,sv:o.services,town:o.city+', '+o.state,ask:o.ask_for,more:'',links:[m?['mailto:'+o.contact,'Email',false]:['tel:'+(d.length===10?'+1':'+')+d,o.contact,false]].concat(/^https?:[/][/]/.test(o.website)?[[o.website,'Website',true]]:[])}}))
      .sort(function(x,y){return x.name.toLowerCase()<y.name.toLowerCase()?-1:1});
      var names=rows.map(function(o){return o.type}).filter(function(t,i,a){return a.indexOf(t)===i}).sort(function(x,y){return x==='Something else'?1:y==='Something else'?-1:x<y?-1:1});
      [].slice.call(lc.children).forEach(function(n){if(n!==mine)n.remove()});
      names.forEach(function(k){
        var g=mk('section','','grp'),ul=mk('ul');g.append(mk('h2',k),ul);lc.insertBefore(g,mine);
        rows.forEach(function(o){if(o.type!==k)return;var li=mk('li'),ls=mk('p','','ln');o.words=[o.name,o.type,o.sv,o.more].join(' ').toLowerCase();o.town=o.town||'';got[2].forEach(function(t){if(t.which===o.id)o.n=t.n});o.links.forEach(function(x,n){ls.append(to(x[0],x[1],o.name,x[2]));if(!n&&o.ask){var k=mk('span','Ask for '+o.ask);k.style.cssText='display:inline-flex;align-items:center;min-height:44px';ls.append(k)}});if(o.mem){li.className='mem';[[o.mem.card_photo_url,o.mem.card_photo_alt,'shot'],[o.mem.logo_url,'','lg']].forEach(function(x){if(!x[0])return;var i=mk('img','',x[2]);i.src=x[0];i.alt=x[1]||'';i.loading='lazy';if(x[2]==='lg'){var w=mk('span','','lgw');w.style.background=/^#[0-9a-f]{6}$/i.test(o.mem.card_color)?o.mem.card_color:'#1a1817';if(pale(o.mem))i.style.maxHeight='104px';w.append(i);i=w}li.append(i)})}
        li.append(mk('h3',o.name),mk('p',o.mem?o.mem.summary:o.sv),mk('p',o.town+(o.mem?'. Member of The Radical Table.':''),'soft'),ls,thumb(o));o.li=li;ul.append(li)})});
      ['All'].concat(names).forEach(function(t){var b=mk('button',t);b.type='button';b.setAttribute('aria-pressed',String(t==='All'));b.onclick=function(){kind=t==='All'?'':t;[].forEach.call(kinds.children,function(x){x.setAttribute('aria-pressed',String(x===b))});run()};kinds.append(b)});
      kinds.hidden=false;run();
    }).catch(function(){});
    R.getElementById('lform').addEventListener('submit',function(ev){ev.preventDefault();run()});
  })();
  var nt=R.getElementById('newtable');
  if(nt&&!R.getElementById('nt_state'))nt=null;
  if(nt)nt.querySelector('button').disabled=false;
  /* the map: wood where a table is forming, light where someone has asked. The database sends states only, and a number from five people up. */
  var lit=function(){};
  if(nt)(function(){
    var IMG='https://drsrennie-stack.github.io/medmasters-site/radical-table/images/tables/',FORM=['California','Wisconsin'],asked={},shapes={},NS='http://www.w3.org/2000/svg',
    mk=function(t,x,c){var n=document.createElement(t);if(x)n.textContent=x;if(c)n.className=c;return n},sv=function(t,a){var n=document.createElementNS(NS,t);for(var k in a)n.setAttribute(k,a[k]);return n},
    join=function(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1]},
    choose=function(s){R.getElementById('nt_state').value=s||'';nt.scrollIntoView({block:'center'});nt.querySelector('[name=nt_want]').focus({preventScroll:true})};
    Promise.all([fetch(IMG+'states.json').then(function(r){if(!r.ok)throw 0;return r.json()}),fetch(DB+'/rest/v1/rpc/table_interest',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:'{}'}).then(function(r){if(!r.ok)throw 0;return r.json()})]).then(function(got){
      var box=mk('section','','wants'),left=mk('div'),right=mk('div'),svg=sv('svg',{viewBox:'0 0 975 610','aria-hidden':'true',focusable:'false'}),h=mk('h2','Where people want a table'),list=mk('p'),go=mk('button','Add my state','btn'),hf=mk('h3'),ha=mk('h3');
      h.id='wantsh';box.setAttribute('aria-labelledby','wantsh');
      var df=sv('defs',{}),pt=sv('pattern',{id:'rtwood',patternUnits:'userSpaceOnUse',width:210,height:210});pt.appendChild(sv('image',{href:IMG+'wood.webp',width:210,height:210}));df.appendChild(pt);svg.appendChild(df);
      Object.keys(got[0]).forEach(function(s){var p=sv('path',{d:got[0][s]}),t=sv('title',{});t.textContent=s;p.appendChild(t);if(FORM.indexOf(s)>=0)p.setAttribute('class','forming');p.addEventListener('click',function(){choose(s)});shapes[s]=p;svg.appendChild(p)});
      hf.append(mk('i','','w'),'Tables forming now');ha.append(mk('i'),'People have asked');go.type='button';go.onclick=function(){choose('')};
      left.appendChild(svg);right.append(h,mk('p','When someone sends a request, their state lights up here.'),hf,mk('p','Northern California and Central Wisconsin'),ha,list,go);box.append(left,right);
      function draw(){var a=Object.keys(asked).sort();list.textContent=a.length?join(a.map(function(s){return s+(asked[s]?' ('+asked[s]+' people)':'')}))+'.':'No other state has asked yet. Yours can be the first.';a.forEach(function(s){if(shapes[s]&&FORM.indexOf(s)<0)shapes[s].setAttribute('class','asked')})}
      got[1].forEach(function(o){asked[o.state]=o.people});draw();
      lit=function(s){if(!(s in asked))asked[s]=null;draw();var p=shapes[s];if(p&&FORM.indexOf(s)<0)p.setAttribute('class','asked new')};
      nt.closest('.newtable').before(box);
      var sm=nt.querySelector('.small');sm.insertBefore(document.createTextNode('Your state shows on our map. Your name, city and email do not. '),sm.firstChild);
    }).catch(function(){});
  })();
  if(nt)nt.addEventListener('submit',function(ev){
    ev.preventDefault();var g=function(i){return R.getElementById(i)},said=g('newtablesaid'),b=nt.querySelector('button'),bad='',v={},pick=nt.querySelector('[name=nt_want]:checked');
    if(!pick){bad='Please choose what you would like.';nt.querySelector('[name=nt_want]').focus()}
    [['city','Please type your city.'],['state','Please choose your state.'],['name','Please type your name.'],['email','Please type your whole email address, such as name@example.com.']].forEach(function(q){
      var x=g('nt_'+q[0]);v[q[0]]=x.value.trim();x.removeAttribute('aria-invalid');
      if(!v[q[0]]||q[0]=='email'&&!/^[^@ ]+@[^@ ]+[.][^@ ]+$/.test(v.email)){x.setAttribute('aria-invalid','true');if(!bad){bad=q[1];x.focus()}}});
    if(bad){said.textContent=bad;return}
    b.disabled=true;said.textContent='Sending...';v.wants_start=pick.value==='start';v.business=g('nt_business').value.trim();v.web=g('nt_web').value;
    fetch(DB+'/rest/v1/rpc/send_request',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({kind:'Start a table',name:v.name,email:v.email,business:v.business,web:v.web,details:(v.wants_start?'Wants to start a table in ':'Wants a table in ')+v.city.replace(/[ ]+/g,' ')+', '+v.state})}).then(function(r){if(!r.ok)throw 0}).then(function(){nt.reset();lit(v.state);said.textContent='Thank you, '+v.name+'. '+(v.wants_start?'We will write to you at '+v.email+' about starting a table in '+v.city+', '+v.state+'.':'You are on the list for '+v.city+', '+v.state+'. We will write to you at '+v.email+' when a table is starting near you.');said.focus()}).catch(function(){said.textContent='That did not go through. Your words are still here, so please try again.'}).then(function(){b.disabled=false});
  });
/* the carved scenes on the table cards, for a page copy that doesn't have them yet */
  R.querySelectorAll('.tables p').forEach(function(t){if(t.textContent==='Fairfield, Vacaville and nearby.')t.textContent='Fairfield, Vacaville, Napa and surrounding areas.'});
  R.querySelectorAll('.tables li').forEach(function(l,k){if(l.querySelector('.art')||k>2)return;var i=document.createElement('img');i.className='art';i.alt='';i.width=960;i.height=400;i.src='https://drsrennie-stack.github.io/medmasters-site/radical-table/images/tables/'+['golden-gate','central-wisconsin','united-states'][k]+'.webp';l.insertBefore(i,l.firstChild)});
  /* plainer words for a pasted page copy that still has the old ones */
  R.querySelectorAll('.pt p,details p').forEach(function(p){p.childNodes.forEach(function(n){if(n.nodeType!==3)return;var t=n.textContent,u=t.replace('Search is free, and nobody can pay for a higher spot.','Pick your area, or search for what you need.').replace(' We are new and growing, starting in Northern California and Central Wisconsin.','').replace("Listings are free, they're in A to Z order, and nobody can pay for a higher spot.",'Listings are free.').replace(' gets a turn, and nobody can pay to go first.',' gets a turn.');if(u!==t)n.textContent=u})});
  if(!one&&!first&&!all&&!hits&&!seat&&!R.getElementById('notyet'))return;
  /* the mission on the main page plays like an ad, one thought at a time. The full words stay in the page for screen readers, and for people who turn motion off. */
  (function(){
    var creed=first&&R.querySelector('.mission .creed'),aim=creed&&creed.parentNode.querySelector('.aim');
    if(!aim||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    var ps=[].slice.call(creed.querySelectorAll('p')).slice(0,3),say=[aim.innerText.split(String.fromCharCode(10)).map(function(t){return t.trim()}).filter(Boolean).join(String.fromCharCode(10))],box=document.createElement('div'),stop=document.createElement('button'),at=0,play=true,seen=false,timer;
    ps.forEach(function(p){(p.textContent.match(/[^.]+[.]/g)||[]).forEach(function(t){say.push(t.trim())})});
    var h=creed.parentNode.querySelector('h2');[h,aim].concat(ps).forEach(function(n){n.className='sr'});
    box.className='cyc';box.setAttribute('aria-hidden','true');
    var lines=say.map(function(t){var d=document.createElement('p');d.textContent=t;box.appendChild(d);return d});
    function go(n){at=n%lines.length;lines.forEach(function(d,k){d.className=k===at?'on':''})}
    function wait(){clearTimeout(timer);if(play&&seen)timer=setTimeout(function(){go(at+1);wait()},2600+say[at].length*45)}
    stop.type='button';stop.className='cycb';stop.textContent='Pause';stop.setAttribute('aria-label','Pause the moving words');
    stop.onclick=function(){play=!play;stop.textContent=play?'Pause':'Play';stop.setAttribute('aria-label',(play?'Pause':'Play')+' the moving words');wait()};
    creed.parentNode.insertBefore(box,creed);creed.parentNode.insertBefore(stop,creed);creed.classList.add('after');go(0);
    new IntersectionObserver(function(e){seen=e[0].isIntersecting;wait()},{threshold:.3}).observe(box);
  })();
  /* someone who already searched goes straight to the results */
  var show=R.getElementById('show'),fm=R.getElementById('find');
  /* Kajabi can serve an older copy of the page for a while: give it the banner space and heading too */
  if(!show&&fm&&hits){show=document.createElement('section');show.id='show';show.className='show';show.setAttribute('aria-roledescription','carousel');show.setAttribute('aria-label','Businesses at our table');var wr=fm.closest('.wrap');wr.parentNode.insertBefore(show,wr);R.querySelector('h1').textContent="I'm looking for a business"}
  var filmBox=R.querySelector('.film');if(show&&filmBox&&filmBox.compareDocumentPosition(show)&4)filmBox.parentNode.insertBefore(show,filmBox);
  if(show&&/[?&](q|near|type)=[^&]/.test(location.search)){show.remove();show=null}
  var slug=one==='?'?new URLSearchParams(location.search).get('b')||'':one;
  function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n}
  function add(p){for(var i=1;i<arguments.length;i++)if(arguments[i])p.appendChild(arguments[i]);return p}
  function link(u,text,cls){
    if(LIVE&&/^[a-z0-9-]+[.]html/.test(u))u=LIVE+u.replace('.html','');
    var a=el('a',cls,text);if(!/^(https:|tel:|mailto:|sms:|[a-z0-9-]+[.]html)/i.test(u))return el('span',null,text);
    a.href=u;
    if(LIVE&&u.indexOf(LIVE)===0)a.target='_top';
    else if(/^https:/i.test(u)){a.target='_blank';a.rel='noopener';a.appendChild(el('span','sr',' (opens in a new tab)'))}
    else if(!/^(tel|mailto|sms):/i.test(u))a.target='_top';
    return a;
  }
  var FILMS='https://drsrennie-stack.github.io/medmasters-site/radical-table/videos/members/';
  /* a member whose page lives on its own address: their card opens it directly */
  var SITE={'westover-land-improvement':'https://drsrennie-stack.github.io/theradicaltable/westover/?from=The%20Radical%20Table'};
  function pageOf(s){return SITE[s]?SITE[s]:OWN.indexOf(s)>=0?s+'.html':'business.html?b='+encodeURIComponent(s)}
  function photo(b,alt){
    if(!b.photo_url)return null;
    var i=el('img');i.src=b.photo_url;i.alt=alt;i.style.objectPosition=b.photo_position;return i;
  }
  function card(b){
    var c=el('article'),v=link(pageOf(b.slug),'','cover');c.dataset.id=b.slug;v.tabIndex=-1;v.setAttribute('aria-hidden','true');
    add(v,photo(b,''));return add(c,v,add(el('h3'),link(pageOf(b.slug),b.name)),el('p',null,b.summary),el('p','small soft',b.area));
  }
  /* the banners at the top of Find a Business. A different business goes first each day. */
  function turned(a){var n=day%a.length;return a.slice(n).concat(a.slice(0,n)).slice(0,8)}
  /* a member's own video: it plays inside the banner when someone presses the button, never by itself.
     An ad can link to /?meet=<page name> so the main page opens on that member and stays there. */
  var FILM={'refinery-aesthetics':'refinery'},meet=new URLSearchParams(location.search).get('meet');
  /* a white card (To Have & Hold): dark buttons, and the banner keeps its dark look with the name in words */
  function pale(b){var c=/^#[0-9a-f]{6}$/i.test(b.card_color||'')&&parseInt(b.card_color.slice(1),16);return c!==false&&(c>>16)*.299+(c>>8&255)*.587+(c&255)*.114>186}
  function banners(a){
    if(meet&&a.some(function(b){return b.slug===meet}))a=a.filter(function(b){return b.slug===meet}).concat(a.filter(function(b){return b.slug!==meet}));else meet=null;
    var still=matchMedia('(prefers-reduced-motion: reduce)').matches,at=0,play=!still&&a.length>1&&!meet,over=false,timer,lab,said=el('p','sr'),
    slides=a.map(function(b,n){
      var s=el('div','slide'),pic=el('div','shot'),i=el('img'),say=el('div','words'),in1=el('div','inner');
      s.setAttribute('role','group');s.setAttribute('aria-roledescription','slide');s.setAttribute('aria-label',(n+1)+' of '+a.length+': '+b.name);s.style.setProperty('--tone',/^#[0-9a-f]{6}$/i.test(b.card_color||'')&&!pale(b)?b.card_color:'#1C1816');
      i.alt='';i.src=b.banner_photo_url||b.photo_url||'';i.style.objectPosition=b.banner_photo_url?'50% 50%':b.photo_position;if(i.getAttribute('src'))pic.appendChild(i);
      if(b.logo_url&&!pale(b)){var l=el('img','lg');l.src=b.logo_url;l.alt=b.name;say.appendChild(l)}else say.appendChild(el('p','nm',b.name));
      add(say,el('p','line',b.banner_line||b.summary),el('p','where',b.area),link(pageOf(b.slug),'Meet '+(b.person?b.person.split(',')[0]:b.name),'btn'));
      if(FILM[b.slug]){
        var w=el('button','film1','Watch the video'),url=R.getElementById('show')?FILMS+FILM[b.slug]:'';w.type='button';
        w.onclick=function(){
          var v=pic.querySelector('video');
          if(v){v.pause();v.remove();pic.classList.remove('on');w.textContent='Watch the video';return}
          play=false;if(lab)lab();v=el('video');v.controls=true;v.playsInline=true;v.src=url+'.mp4';v.poster=url+'.jpg';v.setAttribute('aria-label',b.name+' video. Music only, all the words are on the screen.');
          pic.classList.add('on');pic.appendChild(v);w.textContent='Close the video';v.play().catch(function(){});
        };
        var pair=el('div','pair');pair.appendChild(say.lastChild);pair.appendChild(w);say.appendChild(pair);
      }
      return add(s,add(in1,say,pic));
    });
    function go(n,tell){show.querySelectorAll('video').forEach(function(v){v.pause()});at=(n+a.length)%a.length;slides.forEach(function(s,k){s.classList.toggle('on',k===at);s.inert=k!==at;if(k===at)s.removeAttribute('aria-hidden');else s.setAttribute('aria-hidden','true')});if(tell)said.textContent=slides[at].getAttribute('aria-label')}
    function wait(){clearTimeout(timer);if(play)timer=setTimeout(function(){if(!over&&!document.hidden)go(at+1);wait()},6500)}
    show.textContent='';slides.forEach(function(s){show.appendChild(s)});
    if(a.length>1){
      var bar=el('div','bar'),back=el('button',null,'Back'),stop=el('button'),next=el('button',null,'Next');said.setAttribute('role','status');
      [back,stop,next].forEach(function(b){b.type='button';bar.appendChild(b)});
      lab=function(){stop.textContent=play?'Pause':'Play';wait()};
      back.onclick=function(){play=false;lab();go(at-1,1)};next.onclick=function(){play=false;lab();go(at+1,1)};stop.onclick=function(){play=!play;lab()};
      show.onmouseenter=function(){over=true};show.onmouseleave=function(){over=false};
      show.addEventListener('focusin',function(e){if(!bar.contains(e.target))over=true});show.addEventListener('focusout',function(){over=false});
      show.appendChild(add(el('div','barw'),bar));show.appendChild(said);lab();
    }
    go(0);
  }
  var fresh=null;
  /* one marketplace card for each business: logo, photo, what they offer, one button */
  /* small logo card; it opens for the details. With pic, the photo shows inside (marketplace). */
  function shop(b,pic,tag){
    var top=el('div','top'),v=link(pageOf(b.slug),'','cover'),i=el('img'),ul=el('ul'),tone=/^#[0-9a-f]{6}$/i.test(b.card_color||'')?b.card_color:'#1C1816';
    top.style.background=tone;v.tabIndex=-1;v.setAttribute('aria-hidden','true');
    if(b.logo_url){var l=el('img');l.src=b.logo_url;l.alt='';top.appendChild(l);if(pale(b)){l.style.maxHeight='92px';top.style.borderBottom='1px solid #D9D5D0'}}else top.appendChild(el('span',null,b.name));
    if(!b.logo_url)top.setAttribute('aria-hidden','true');
    i.alt='';i.src=b.card_photo_url||b.photo_url||'';if(!b.card_photo_url)v.className='cover whole',v.style.background=tone;if(i.getAttribute('src'))v.appendChild(i);
    b.business_services.slice().sort(byPlace).map(function(s){return s.title}).concat(b.listings.slice().sort(byPlace).filter(function(o){return o.kind!=='Service'}).map(function(o){return o.title+(/^coming soon/i.test(o.description||'')?' (coming soon)':'')})).slice(0,6).forEach(function(t){ul.appendChild(el('li',null,t))});
    var go=b.action_url?link(b.action_url,b.action_label||'Contact','btn'):null;if(go)go.style.background=go.style.borderColor=pale(b)?'#1C1816':tone;
    var box=el('details'),h=el('h3',null,b.name),sum=add(el('summary'),top,add(el('span','nmrow'),add(el('span'),h,b===fresh?el('span','joined','Just joined'):null),el('i')));
    h.id='shop-'+b.slug;
    var c=add(el(tag||'li'),add(box,sum,pic&&v.firstChild?v:null,add(el('div','in'),el('p','small soft',b.area),ul,go,add(el('p','pg1'),link(pageOf(b.slug),'See their page')))));c.dataset.id=b.slug;return c;
  }
  /* a free listing: a small card with the name and contact; the arrow opens the words. The pictures, the logo and the page come with membership. */
  function small(o,tag){
    var mail=o.contact.indexOf('@')>0,d=o.contact.replace(/[^0-9]/g,''),ln=el('p'),box=el('details'),h=el('h3',null,o.business);
    ln.style.cssText='display:flex;flex-wrap:wrap;gap:0 20px;padding:0 16px 8px';
    [[mail?'mailto:'+o.contact:'tel:'+(d.length===10?'+1':'+')+d,mail?'Email':o.contact],/^https?:[/][/]/.test(o.website||'')?[o.website,'Website']:null].forEach(function(x){
      if(!x)return;var a=el('a',null,x[1]);a.href=x[0];a.style.cssText='display:inline-flex;align-items:center;min-height:44px';a.appendChild(el('span','sr',': '+o.business));
      if(x[1]==='Website'){a.target='_blank';a.rel='noopener nofollow ugc';a.appendChild(el('span','sr',' (opens in a new tab)'))}ln.appendChild(a)});
    if(o.ask_for){var af=el('span',null,'Ask for '+o.ask_for);af.style.cssText='align-self:center;line-height:1.3;padding-bottom:6px';ln.insertBefore(af,ln.children[1]||null);ln.style.columnGap='12px'}
    var says=el('p',null,o.services);says.style.margin='0 0 8px';
    var c=add(el(tag),add(box,add(el('summary'),add(el('span','nmrow'),add(el('span'),h),el('i'))),add(el('div','in'),says,el('p','small soft',o.city+', '+o.state))),ln);c.dataset.id='f'+o.id;return c;
  }
  /* free listings, without the ones whose owner already has a member card. If they can't load, the members still show. */
  function frees(list){
    return fetch(DB+'/rest/v1/rpc/listings_public',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:'{}'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(a){
      return a.filter(function(o){return !list.some(function(b){return b.name.trim().toLowerCase()===o.business.trim().toLowerCase()&&(b.area+' '+b.places).toLowerCase().indexOf(o.city.trim().toLowerCase())>=0})}).sort(function(x,y){return x.business.toLowerCase()<y.business.toLowerCase()?-1:1})}).catch(function(){return[]});
  }
  function offer(b,o){
    var from=add(el('p','small soft'),link(pageOf(b.slug),b.name));
    return add(el('li'),add(el('div'),o.kind==='Service'?null:el('span','tag',o.kind),el('h3',null,o.title),el('p',null,o.description),from),o.link_url?link(o.link_url,o.link_label||'Learn more','btn alt'):null);
  }
  /* a new three every day, in joining order, so everyone gets the same number of turns. The day changes at midnight Pacific. */
  var day=Math.floor(Date.parse(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles'}).format(new Date()))/864e5);
  function turn(a,ahead){return [0,1,2].map(function(i){return a[((day+ahead)*3+i)%a.length]})}
  function byPlace(x,y){return x.position-y.position}
  function section(title,body){return add(el('section'),el('h2',null,title),body)}
  function profile(b){
    document.title=b.name+': The Radical Table';
    var c=document.querySelector('link[rel=canonical]');if(c&&LIVE)c.href=SITE[b.slug]?SITE[b.slug].split('?')[0]:LIVE+pageOf(b.slug).replace('.html','');
    var say=add(el('div'),el('h1',null,b.name),el('p','big',b.summary),el('p','soft',b.area)),acts=el('div','acts'),copy=el('button','btn alt','Copy page link'),said=el('p','small soft');
    say.firstChild.tabIndex=-1;copy.type='button';copy.id='copy';said.id='copied';said.setAttribute('role','status');
    add(say,add(acts,b.action_url?link(b.action_url,b.action_label||'Contact','btn'):null,copy),said);
    var fig=null,pic=photo(b,b.photo_alt||'');
    if(pic){fig=add(el('figure'),pic,b.person?el('figcaption',null,b.person):null);fig.style.margin=0}
    var left=el('div'),about=el('div'),sv=el('ul'),of=el('ul','offers'),dl=el('dl'),right=el('aside');
    b.about.split('\n').forEach(function(t){if(t.trim())about.appendChild(el('p',null,t))});
    b.business_services.sort(byPlace).forEach(function(s){add(sv,add(el('li'),el('h3',null,s.title),s.description?el('p',null,s.description):null))});
    b.listings.sort(byPlace).forEach(function(o){add(of,offer(b,o))});
    b.business_contacts.sort(byPlace).forEach(function(c){add(dl,el('dt',null,c.kind),add(el('dd'),c.url?link(c.url,c.value):el('span',null,c.value)))});
    add(left,about.children.length?section('About',about):null,sv.children.length?section('Services',sv):null,of.children.length?section('In the marketplace',of):null);
    right.setAttribute('aria-label','Contact and details');
    add(right,dl.children.length?section('Contact',dl):null,section('At this table',add(el('p',null,'We ask every member to help other owners and to deal honestly. That is a commitment they make, and not a guarantee from us. '),link('standards.html','Read our standards'))));
    return add(el('div','wrap pg'),add(el('div','prof'),say,fig),add(el('div','info'),left,right));
  }
  function gone(title,text){return add(el('div','wrap pg'),add(el('div','pt'),el('h1',null,title),el('p',null,text),add(el('p'),link('find.html','Find a business','btn'))))}
  function fill(n){var m=R.getElementById('main');m.textContent='';m.appendChild(n)}
  var ask=DB+'/rest/v1/businesses?select='+['slug','created_at','name','type','person','summary','about','area','places','search_words','works_online','photo_url','photo_alt','photo_position','logo_url','card_photo_url','card_color','banner_photo_url','banner_line','action_label','action_url','business_services(title,description,position)','business_contacts(kind,value,url,position)','listings(kind,title,description,link_label,link_url,position)'].join(',')+'&status=eq.published&order=created_at.asc,name.asc';
  if(one)ask+='&slug=eq.'+encodeURIComponent(slug);
  fetch(ask,{headers:{apikey:KEY}}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(list){
    if(one)return fill(list[0]?profile(list[0]):gone('This page is not available','The business may have changed its page or left the table.'));
    /* the newest member is welcomed for 30 days: a card on the Join page, a tag on the home page */
    var last=list[list.length-1];fresh=last&&Date.now()-Date.parse(last.created_at)<30*864e5?last:null,jp=R.getElementById('notyet')&&R.querySelector('.pt');
    if(fresh&&jp&&fresh.person&&fresh.photo_url){
      var who=fresh.person.split(',')[0],nc=add(el('div','adcard'),photo(fresh,fresh.photo_alt||''),add(el('div'),el('h2',null,'Please welcome '+who+'.'),el('p',null,fresh.name),el('p',null,fresh.summary),el('p','small soft',fresh.area),add(el('p'),link(pageOf(fresh.slug),'See '+who+String.fromCharCode(8217)+'s page'))));
      jp.parentNode.insertBefore(add(el('section','newest'),nc),jp.nextSibling);
    }
    var offers=[];list.forEach(function(b){b.listings.sort(byPlace).forEach(function(o){offers.push(offer(b,o))})});
    if(first&&!some&&list.length){
      /* the main page: every business has its card here, with the newest one first */
      var row=el('ul','shops');(fresh?[fresh].concat(list.filter(function(b){return b!==fresh})):list).forEach(function(b){row.appendChild(shop(b))});
      first.className='';first.textContent='';first.appendChild(row);
    }
    if(first&&some&&list.length){
      var spots=[].slice.call(first.querySelectorAll('.open'));first.textContent='';
      (list.length>3?turn(list,list.length>5?1:0):list.slice().reverse()).forEach(function(b){first.appendChild(card(b))});
      if(fresh){var fc=first.querySelector('[data-id="'+fresh.slug+'"]');if(fc)fc.querySelector('h3').after(el('p','joined','Just joined'))}
      spots.slice(0,Math.max(0,3-list.length)).forEach(function(s){first.appendChild(s)});
      var full=0; /* the list of types appears once four of them have a business */
      R.querySelectorAll('.kinds a').forEach(function(a){var t=new URL(a.href).searchParams.get('type'),n=list.filter(function(b){return b.type===t}).length;a.lastChild.textContent=n;a.parentNode.hidden=!n;if(n)full++});R.getElementById('types').hidden=full<4;
      if(offers.length){
        var sell=list.filter(function(b){return b.listings.length}),show3=sell.length>3?turn(sell,0).map(function(b){return offer(b,b.listings[Math.floor(day*3/sell.length)%b.listings.length])}):offers.slice(0,3);
        some.textContent='';show3.forEach(function(o){some.appendChild(o)});
      }
    }
    if(all)frees(list).then(function(extra){all.className='shops';all.textContent='';list.forEach(function(b){all.appendChild(shop(b,true))});
      /* a button for each type that has a business */
      var types=[];list.concat(extra).forEach(function(b){if(types.indexOf(b.type)<0)types.push(b.type)});types.sort();
      var more=el('section'),mu=el('ul','shops');
      if(extra.length){more.style.margin='44px 0';var mh=el('h2',null,'Free listings'),mp=el('p',null,'Small cards from local businesses. ');mp.style.margin='6px 0 0';mu.style.marginTop='20px';mp.appendChild(link('list-your-business.html','List your business for free'));
        extra.forEach(function(o){mu.appendChild(small(o,'li'))});all.after(add(more,mh,mp,mu))}
      if(types.length>1&&!R.querySelector('.sorts')){
        var bar=el('div','sorts'),told=el('p','sr'),btns=[];bar.setAttribute('role','group');bar.setAttribute('aria-label','Show one type of business');told.setAttribute('role','status');
        var pick=function(t){var n=0;list.forEach(function(b,k){var on=!t||b.type===t;all.children[k].hidden=!on;if(on)n++});var m=0;extra.forEach(function(o,k){var on=!t||o.type===t;mu.children[k].hidden=!on;if(on)m++});more.hidden=!m;n+=m;btns.forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.t===t))});told.textContent=n+(n===1?' business':' businesses')};
        [''].concat(types).forEach(function(t){var b=el('button',null,t||'All');b.type='button';b.dataset.t=t;b.onclick=function(){pick(t)};btns.push(b);bar.appendChild(b)});
        all.before(bar,told);pick('');
      }});
    /* the page for one Table: the businesses that belong to it */
    if(seat){var near=list.filter(function(b){return (b.area+' '+b.places).toLowerCase().indexOf(seat.dataset.area)>=0});if(near.length){var sr=el('ul','shops');near.forEach(function(b){sr.appendChild(shop(b))});seat.textContent='';seat.appendChild(sr)}}
    if(show){
      /* main page: each business is in the scrolling banner for its first 30 days. If nobody is that new, everyone takes turns. Find a Business always shows everyone. */
      var recent=first&&!some?list.filter(function(b){return b.slug===meet||Date.now()-Date.parse(b.created_at)<30*864e5}):[];
      banners(recent.length?recent.slice().reverse():turned(list));
    }
    if(hits){
      /* members and free listings together, A to Z */
      frees(list).then(function(extra){
      var both=list.map(function(b){return[b.name,shop(b,false,'article')]}).concat(extra.map(function(o){return[o.business,small(o,'article')]})).sort(function(x,y){return x[0].toLowerCase()<y[0].toLowerCase()?-1:1});
      hits.className='shops';hits.textContent='';both.forEach(function(x){hits.appendChild(x[1])});
      /* once a photographer is listed, "Photographers: this spot is open" goes away */
      if(list.some(function(b){return b.type==='Photography and film'}))R.querySelectorAll('.open').forEach(function(s){if(s.querySelector('h3').textContent==='Photographers')s.remove()});
      var every=(list.map(function(b){return{id:b.slug,t:b.type,o:b.works_online,z:(b.area+' '+b.places).toLowerCase(),w:[b.name,b.type,b.person,b.summary,b.search_words].concat(b.business_services.map(function(s){return s.title+' '+s.description})).join(' ').toLowerCase()}}).concat(extra.map(function(o){return{id:'f'+o.id,t:o.type,o:false,z:(o.city+' '+o.state).toLowerCase(),w:[o.business,o.type,o.services].join(' ').toLowerCase()}})));
      /* two squares, one for each Table. Pressing one shows the businesses in that area; pressing it again shows everyone. */
      var IMG='https://drsrennie-stack.github.io/medmasters-site/radical-table/images/tables/',fmr=R.getElementById('find'),here='',two=el('div'),sq=[];
      two.setAttribute('role','group');two.setAttribute('aria-label','Pick your area');two.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:clamp(12px,2.5vw,24px);margin:22px 0 30px;max-width:760px';
      function inArea(b,k){return b.o||b.z.indexOf(k)>=0}
      function pickArea(k){here=k;every.forEach(function(b){if(k&&!inArea(b,k))hits.querySelector('[data-id="'+b.id+'"]').hidden=true});window.newBiz(k?every.filter(function(b){return inArea(b,k)}):every);
        sq.forEach(function(b){var on=b.dataset.k===k;b.setAttribute('aria-pressed',String(on));b.style.boxShadow=on?'0 0 0 3px #1C1816':'0 1px 3px #4A382833,0 8px 22px #4A38281F'})}
      [['wisconsin','Central Wisconsin','Stevens Point, Plover and nearby','central-wisconsin'],['california','Northern California','Fairfield, Vacaville, Napa and nearby','golden-gate']].forEach(function(t){
        var b=el('button'),i=el('img'),n=every.filter(function(x){return inArea(x,t[0])}).length,w=el('span');b.type='button';b.dataset.k=t[0];
        b.style.cssText='display:flex;flex-direction:column;padding:0;border:0;border-radius:14px;overflow:hidden;background:#fff;color:#1C1816;font:inherit;text-align:left;cursor:pointer';
        i.src=IMG+t[3]+'.webp';i.alt='';i.width=960;i.height=400;i.style.cssText='display:block;width:100%;height:auto;aspect-ratio:12/7;object-fit:cover;border-radius:0';
        w.style.cssText='display:block;padding:12px 16px 14px;line-height:1.35';var nm=el('b',null,t[1]+' Table'),tw=el('span','small soft',t[2]),ct=el('span','small soft',n+(n===1?' business':' businesses'));
        /* counts are hidden for now (January 1, 2027): put ct back in this list to show them */
        [nm,tw].forEach(function(x){x.style.display='block';w.appendChild(x);w.appendChild(document.createTextNode(' '))});nm.style.fontWeight='600';
        b.onclick=function(){pickArea(here===t[0]?'':t[0])};sq.push(b);two.appendChild(add(b,i,w))});
      fmr.before(two);R.getElementById('said').className='sr';pickArea('');
      });
    }
  }).catch(function(){if(one==='?')fill(gone('We could not open this page','Please check your connection and try again.'))});
})();
/* Daily visit totals: see count.js */
(function(){var t=document.createElement('script');t.async=true;t.src='https://drsrennie-stack.github.io/medmasters-site/radical-table/live/count.js';document.body.appendChild(t)})();
