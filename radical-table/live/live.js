/* Reads published businesses from The Radical Table's database. The key below is the public one:
   the database itself decides what a visitor may read. If it cannot be reached, the page keeps the copy it was built with. */
(function(){
  var DB='https://ehwhoefzgmepuxkyvgho.supabase.co',KEY='sb_publishable_TpllMMSc_hKTbFsxwLmbVg_BMCNnoL6',OWN=["refinery-aesthetics", "medmasters-collaborative"];
  var R=window.RT_ROOT||document,LIVE='https://www.theradicaltable.com/',mark=R.querySelector('[data-biz]'),one=mark&&mark.dataset.biz,first=R.getElementById('first'),some=R.getElementById('some'),all=R.getElementById('all'),hits=R.getElementById('hits');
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
    fetch(DB+'/rest/v1/rpc/send_welcome',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(d)}).then(function(r){if(!r.ok)throw 0;hi.reset();said.textContent='Thank you, '+d.first_name+'. We have your answers. Next, say hello to everyone.'}).catch(function(){said.textContent='That did not go through. Your answers are still here, so please try again.'}).then(function(){b.disabled=false});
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
  if(!one&&!first&&!all&&!hits)return;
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
  function pageOf(s){return OWN.indexOf(s)>=0?s+'.html':'business.html?b='+encodeURIComponent(s)}
  function photo(b,alt){
    if(!b.photo_url)return null;
    var i=el('img');i.src=b.photo_url;i.alt=alt;i.style.objectPosition=b.photo_position;return i;
  }
  function card(b){
    var c=el('article'),v=link(pageOf(b.slug),'','cover');c.dataset.id=b.slug;v.tabIndex=-1;v.setAttribute('aria-hidden','true');
    add(v,photo(b,''));return add(c,v,add(el('h3'),link(pageOf(b.slug),b.name)),el('p',null,b.summary),el('p','small soft',b.area));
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
    var c=document.querySelector('link[rel=canonical]');if(c&&LIVE)c.href=LIVE+pageOf(b.slug).replace('.html','');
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
    add(right,dl.children.length?section('Contact',dl):null,section('Recommendations',el('p',null,'None yet. They will come only from people who have used the business.')),section('At this table',add(el('p',null,'We ask every member to help other owners and to deal honestly. That is a commitment they make, and not a guarantee from us. '),link('standards.html','Read our standards'))));
    return add(el('div','wrap pg'),add(el('div','prof'),say,fig),add(el('div','info'),left,right));
  }
  function gone(title,text){return add(el('div','wrap pg'),add(el('div','pt'),el('h1',null,title),el('p',null,text),add(el('p'),link('find.html','Find a business','btn'))))}
  function show(n){var m=R.getElementById('main');m.textContent='';m.appendChild(n)}
  var ask=DB+'/rest/v1/businesses?select='+['slug','name','type','person','summary','about','area','places','search_words','works_online','photo_url','photo_alt','photo_position','action_label','action_url','business_services(title,description,position)','business_contacts(kind,value,url,position)','listings(kind,title,description,link_label,link_url,position)'].join(',')+'&status=eq.published&order=created_at.asc,name.asc';
  if(one)ask+='&slug=eq.'+encodeURIComponent(slug);
  fetch(ask,{headers:{apikey:KEY}}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(list){
    if(one)return show(list[0]?profile(list[0]):gone('This page is not available','The business may have changed its page or left the table.'));
    var offers=[];list.forEach(function(b){b.listings.sort(byPlace).forEach(function(o){offers.push(offer(b,o))})});
    if(first&&list.length){
      var spots=[].slice.call(first.querySelectorAll('.open'));first.textContent='';
      (list.length>3?turn(list,list.length>5?1:0):list.slice().reverse()).forEach(function(b){first.appendChild(card(b))});
      spots.slice(0,Math.max(0,3-list.length)).forEach(function(s){first.appendChild(s)});
      var full=0; /* the list of types appears once four of them have a business */
      R.querySelectorAll('.kinds a').forEach(function(a){var t=new URL(a.href).searchParams.get('type'),n=list.filter(function(b){return b.type===t}).length;a.lastChild.textContent=n;a.parentNode.hidden=!n;if(n)full++});R.getElementById('types').hidden=full<4;
      if(offers.length){
        var sell=list.filter(function(b){return b.listings.length}),show3=sell.length>3?turn(sell,0).map(function(b){return offer(b,b.listings[Math.floor(day*3/sell.length)%b.listings.length])}):offers.slice(0,3);
        some.textContent='';show3.forEach(function(o){some.appendChild(o)});
      }
    }
    if(all){all.textContent='';offers.forEach(function(o){all.appendChild(o)})}
    if(hits){
      hits.textContent='';list.forEach(function(b){hits.appendChild(card(b))});
      window.newBiz(list.map(function(b){return{id:b.slug,t:b.type,o:b.works_online,z:(b.area+' '+b.places).toLowerCase(),w:[b.name,b.type,b.person,b.summary,b.search_words].concat(b.business_services.map(function(s){return s.title+' '+s.description})).join(' ').toLowerCase()}}));
    }
  }).catch(function(){if(one==='?')show(gone('We could not open this page','Please check your connection and try again.'))});
})();
