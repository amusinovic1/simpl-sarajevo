'use strict';
(() => {
const $ = (s,root=document)=>root.querySelector(s);
const $$ = (s,root=document)=>Array.from(root.querySelectorAll(s));
const escape = value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const references = {
  "ugao": {
    "id": "ugao",
    "title": "Svijetla ugaona garnitura",
    "kind": "Ugaona garnitura",
    "category": "garniture",
    "image": "assets/ugao.webp",
    "service": "Novi namještaj"
  },
  "trosjed": {
    "id": "trosjed",
    "title": "Zaobljeni trosjed",
    "kind": "Trosjed",
    "category": "garniture",
    "image": "assets/trosjed.webp",
    "service": "Novi namještaj"
  },
  "krevet": {
    "id": "krevet",
    "title": "Bračni krevet s tapaciranim uzglavljem",
    "kind": "Krevet",
    "category": "kreveti",
    "image": "assets/krevet.webp",
    "service": "Novi namještaj"
  },
  "fotelje": {
    "id": "fotelje",
    "title": "Žute tapacirane fotelje",
    "kind": "Fotelja",
    "category": "fotelje",
    "image": "assets/fotelje.webp",
    "service": "Novi namještaj"
  },
  "garnitura": {
    "id": "garnitura",
    "title": "Set u toploj ružičastoj tkanini",
    "kind": "Trosjed",
    "category": "garniture",
    "image": "assets/garnitura.webp",
    "service": "Novi namještaj"
  },
  "krevet-zeleni": {
    "id": "krevet-zeleni",
    "title": "Zeleni tapacirani krevet",
    "kind": "Krevet",
    "category": "kreveti",
    "image": "assets/krevet-zeleni.webp",
    "service": "Novi namještaj"
  },
  "obnova": {
    "id": "obnova",
    "title": "Obnova svijetle garniture",
    "kind": "Ugaona garnitura",
    "category": "obnova",
    "image": "assets/obnova.webp",
    "service": "Tapaciranje"
  },
  "obnova-fotelje": {
    "id": "obnova-fotelje",
    "title": "Obnova fotelje",
    "kind": "Fotelja",
    "category": "obnova",
    "image": "assets/obnova-fotelje.webp",
    "service": "Tapaciranje"
  }
};
const state={step:1,service:'Tapaciranje',items:[{type:'Ugaona garnitura',quantity:1,width:'',depth:'',unknown:false}],reference:'',material:'',note:'',photos:[],location:'',floor:'',lift:'Nisam siguran/na',transport:'Nisam siguran/na',name:'',contact:'',messageVisible:false};
const quote=$('#quote-dialog'), form=$('#quote-form'), content=$('#step-content'), error=$('#form-error');
const types=['Ugaona garnitura','Trosjed','Dvosjed','Fotelja','Stolice','Krevet','Klupa','Drugo'];
let toastTimer, returnFocus;
function toast(message){const el=$('#toast');el.textContent=message;el.hidden=false;const status=$('#quote-status');if(status)status.textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,4200);}
function lock(){document.body.classList.add('modal-open');}
function unlock(){if(!document.querySelector('dialog[open]'))document.body.classList.remove('modal-open');}
function closeDialog(dialog){dialog.close();unlock();}
$$('dialog').forEach(d=>d.addEventListener('close',unlock));
function options(values,current){return values.map(v=>`<option value="${escape(v)}"${v===current?' selected':''}>${escape(v)}</option>`).join('');}
function stepError(message,target){error.textContent=message;error.hidden=false;if(target){target.setAttribute('aria-invalid','true');target.focus();}return false;}
function clearError(){error.hidden=true;error.textContent='';$$('[aria-invalid]',form).forEach(el=>el.removeAttribute('aria-invalid'));}
function saveCurrent(){
 if(state.step===1){$$('.item-row',content).forEach((row,i)=>{state.items[i].type=$('select',row).value;state.items[i].quantity=$('input',row).value;});}
 if(state.step===2){$$('.item-measures',content).forEach((row,i)=>{state.items[i].width=$('[data-dimension="width"]',row).value;state.items[i].depth=$('[data-dimension="depth"]',row).value;state.items[i].unknown=$('[data-unknown]',row).checked;});state.note=$('#detail-note').value;state.material=$('#material-input').value;}
 if(state.step===3){for(const k of ['location','floor','lift','transport','name','contact'])state[k]=$('#field-'+k).value;}
}
function summaryText(){
 const items=state.items.map(i=>`${i.quantity} × ${i.type} — ${i.unknown?'mjere nisu poznate':`${i.width} × ${i.depth} cm (okvirno)`}`).join('\n');
 return `SIMPL — PREGLED UPITA\n\nZahvat: ${state.service}\n${items}\n${state.reference?`Referenca: ${references[state.reference].title}\n`:''}${state.material?`Željeni ton/materijal: ${state.material}\n`:''}${state.note?`Napomena: ${state.note}\n`:''}\nNaselje: ${state.location}\nSprat: ${Number(state.floor)===0?'prizemlje':state.floor}\nLift: ${state.lift}\nPotreban prevoz: ${state.transport}\n\nKupac: ${state.name}\nKontakt: ${state.contact}\nFotografije u lokalnom pregledu: ${state.photos.length}. Za stvarni razgovor ručno ih dodati u dogovoreni kanal.\n\nOvo je pregled — upit NIJE poslan. Cijena, materijal, prevoz i termin čekaju potvrdu radionice.`;
}
function render(){
 clearError();
 $('#step-label').textContent=`KORAK ${state.step} OD 4`;
 const titles=['Šta želite promijeniti?','Detalji koji pomažu.','Gdje je vaš komad?','Sve na jednom mjestu.'];
 const descriptions=['Odaberite zahvat i dodajte komade za svoj upit.','Okvirne mjere, željeni materijal i fotografije.','Ovi podaci pomažu pri dogovoru prevoza i ponude.','Provjerite podatke. Cijena i termin nisu automatski potvrđeni.'];
 $('#quote-title').textContent=titles[state.step-1];$('#step-description').textContent=descriptions[state.step-1];
 $$('.progress-part').forEach((el,i)=>el.classList.toggle('active',i<state.step));
 $('#previous-step').hidden=state.step===1;$('#next-step').textContent=state.step===4?'Prikaži poruku':'Nastavi';
 $('#next-step').hidden=state.step===4&&state.messageVisible;
 const ref=$('#reference-banner');ref.hidden=!state.reference || state.step===4;if(state.reference)$('#reference-name').textContent=references[state.reference].title;
 if(state.step===1){content.innerHTML=`<p class="field-label">Vrsta zahvata</p><div class="choice-group" role="group" aria-label="Vrsta zahvata">${['Tapaciranje','Popravka','Novi namještaj'].map(s=>`<button type="button" data-choose-service="${s}" aria-pressed="${s===state.service}" class="${s===state.service?'selected':''}">${s}</button>`).join('')}</div><p class="field-label">Koje komade imate na umu?</p><div id="item-rows">${state.items.map((i,n)=>`<div class="item-row"><div class="field"><label for="type-${n}">Komad ${n+1}</label><select id="type-${n}" data-item-type>${options(types,i.type)}</select></div><div class="field"><label for="quantity-${n}">Količina</label><input id="quantity-${n}" data-item-quantity type="number" inputmode="numeric" min="1" max="50" step="1" value="${escape(i.quantity)}" required></div><button type="button" class="remove-item" data-remove-item="${n}" aria-label="Ukloni komad ${n+1}"${state.items.length===1?' disabled':''}>×</button></div>`).join('')}</div><button type="button" class="add-item" id="add-item">+ Dodaj još jedan komad</button><p class="form-hint">Imate ugaonu garnituru i četiri stolice? Dodajte ih u isti upit. Svaki komad može imati svoje mjere.</p>`;}
 if(state.step===2){content.innerHTML=`${state.items.map((i,n)=>`<div class="item-measures"><strong>${escape(i.quantity)} × ${escape(i.type)}</strong><div class="fields-row"><div class="field"><label for="width-${n}">Širina (cm)</label><input id="width-${n}" type="number" min="1" max="2000" inputmode="decimal" data-dimension="width" value="${escape(i.width)}"${i.unknown?' disabled':''}></div><div class="field"><label for="depth-${n}">Dubina / dužina (cm)</label><input id="depth-${n}" type="number" min="1" max="2000" inputmode="decimal" data-dimension="depth" value="${escape(i.depth)}"${i.unknown?' disabled':''}></div></div><label class="checkbox-label"><input type="checkbox" data-unknown="${n}"${i.unknown?' checked':''}> Ne znam mjere — dogovorit ću ih naknadno</label></div>`).join('')}<div class="fields-row"><div class="field"><label for="material-input">Željeni materijal ili ton <span>(opciono)</span></label><input id="material-input" maxlength="100" value="${escape(state.material)}" placeholder="Npr. siva tkanina"></div><div class="field"><label for="detail-note">Šta biste promijenili? <span>(opciono)</span></label><input id="detail-note" maxlength="400" value="${escape(state.note)}" placeholder="Npr. spužvu i materijal"></div></div><div class="field"><label for="local-photos">Fotografije za pregled <span>(opciono)</span></label><input id="local-photos" type="file" accept="image/jpeg,image/png,image/webp" multiple><small>Do 3 fotografije, svaka do 5 MB. Samo lokalni pregled; nema slanja ni trajnog čuvanja.</small></div><div id="photo-previews" class="photo-previews">${state.photos.map((p,n)=>`<div class="photo-preview"><img src="${escape(p.url)}" alt="Lokalno odabrana fotografija ${n+1}"><button type="button" data-remove-photo="${n}" aria-label="Ukloni fotografiju ${n+1}">×</button></div>`).join('')}</div><p class="form-hint">Pripremite fotografiju cijelog komada i detalj oštećenja. Konačne dimenzije i dostupnost materijala potvrđuju se s radionicom.</p>`;}
 if(state.step===3){content.innerHTML=`<div class="fields-row"><div class="field"><label for="field-location">Naselje ili dio grada *</label><input id="field-location" autocomplete="address-level3" maxlength="100" placeholder="Npr. Grbavica" value="${escape(state.location)}" required><small>Tačna kućna adresa sada nije potrebna.</small></div><div class="field"><label for="field-floor">Sprat *</label><input id="field-floor" type="number" inputmode="numeric" min="0" max="99" step="1" placeholder="0 za prizemlje" value="${escape(state.floor)}" required></div></div><div class="fields-row"><div class="field"><label for="field-lift">Postoji li lift?</label><select id="field-lift">${options(['Da','Ne','Nisam siguran/na'],state.lift)}</select></div><div class="field"><label for="field-transport">Treba li vam prevoz?</label><select id="field-transport">${options(['Da','Ne','Nisam siguran/na'],state.transport)}</select></div></div><div class="fields-row"><div class="field"><label for="field-name">Vaše ime *</label><input id="field-name" autocomplete="name" maxlength="100" placeholder="Npr. Demo kupac" value="${escape(state.name)}" required></div><div class="field"><label for="field-contact">Telefon ili e-mail *</label><input id="field-contact" autocomplete="off" maxlength="150" placeholder="demo@example.invalid" value="${escape(state.contact)}" required></div></div><p class="form-hint">Provjerite unos prije kopiranja ili otvaranja nacrta poruke. Prevoz i njegova cijena dogovaraju se prema lokaciji, pristupu i broju komada.</p>`;}
 if(state.step===4){content.innerHTML=`<dl class="summary-list"><div><dt>Zahvat</dt><dd>${escape(state.service)}</dd></div><div><dt>Komadi i mjere</dt><dd>${state.items.map(i=>`${escape(i.quantity)} × ${escape(i.type)}<br><span class="muted">${i.unknown?'Mjere nisu poznate':escape(i.width)+' × '+escape(i.depth)+' cm (okvirno)'}</span>`).join('<br>')}</dd></div>${state.reference?`<div><dt>Rad iz galerije</dt><dd>${escape(references[state.reference].title)}</dd></div>`:''}<div><dt>Materijal / ton</dt><dd>${escape(state.material)||'Dogovor uz uzorke'}</dd></div>${state.note?`<div><dt>Napomena</dt><dd>${escape(state.note)}</dd></div>`:''}<div><dt>Lokacija</dt><dd>${escape(state.location)} · ${Number(state.floor)===0?'prizemlje':escape(state.floor)+'. sprat'}<br>Lift: ${escape(state.lift)} · Prevoz: ${escape(state.transport)}</dd></div><div><dt>Kontakt</dt><dd>${escape(state.name)}<br>${escape(state.contact)}</dd></div><div><dt>Fotografije</dt><dd>${state.photos.length} u lokalnom pregledu. Ručno ih dodajte u dogovoreni kanal kada budete slali stvarni upit.</dd></div></dl><p class="success-hint">Pregled je spreman. Upit nije poslan i termin nije rezervisan.</p>${state.messageVisible?`<h3 class="message-title" tabindex="-1">Ovako izgleda vaša poruka</h3><pre class="message-preview" id="message-preview">${escape(summaryText())}</pre><div class="message-actions"><button type="button" class="button primary" id="open-whatsapp">Otvori WhatsApp nacrt</button><button type="button" class="text-button text-link" id="copy-message">Kopiraj tekst</button><button type="button" class="text-button text-link" id="reset-quote">Počni novi upit</button></div><p class="form-hint">WhatsApp otvara nacrt na broj radionice. Dodajte fotografije u razgovoru i pošaljite poruku kad budete spremni.</p>`:''}`;}
}
function validate(){
 if(state.step===1){for(let n=0;n<state.items.length;n++){const q=Number(state.items[n].quantity);if(!Number.isInteger(q)||q<1||q>50)return stepError('Unesite količinu od 1 do 50 za svaki komad.',$('#quantity-'+n));}}
 if(state.step===2){for(let n=0;n<state.items.length;n++){const i=state.items[n];if(!i.unknown){for(const key of ['width','depth']){const v=Number(i[key]);if(!Number.isFinite(v)||v<=0||v>2000)return stepError('Unesite okvirnu mjeru od 1 do 2000 cm ili označite da ne znate mjere.',$('#'+key+'-'+n));}}}}
 if(state.step===3){if(!state.location.trim())return stepError('Navedite naselje ili dio grada.',$('#field-location'));if(state.floor===''||!Number.isInteger(Number(state.floor))||Number(state.floor)<0||Number(state.floor)>99)return stepError('Unesite sprat od 0 do 99. Za prizemlje upišite 0.',$('#field-floor'));if(!state.name.trim())return stepError('Unesite ime za pregled upita.',$('#field-name'));const c=state.contact.trim();if(!( /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)||/^[+()\d\s-]{7,30}$/.test(c)))return stepError('Unesite telefon ili e-mail, npr. demo@example.invalid.',$('#field-contact'));}
 return true;
}
function openQuote({service,reference,material}={}){
 returnFocus=document.activeElement;
 if(service)state.service=service;
 if(reference&&references[reference]){state.reference=reference;state.service=service||references[reference].service;if(state.items.length===1&&state.items[0].width===''&&state.items[0].depth===''){state.items[0].type=references[reference].kind==='Garnitura'?'Ugaona garnitura':references[reference].kind;}}
 if(material)state.material=material;
 state.step=1;state.messageVisible=false;render();quote.showModal();lock();$('#quote-title').setAttribute('tabindex','-1');$('#quote-title').focus();
}
document.addEventListener('click',event=>{
 const b=event.target.closest('[data-open-quote],[data-service]');
 if(b&&!b.hasAttribute('data-choose-service')){closeMenu();openQuote({service:b.dataset.service,reference:b.dataset.reference});}
});
$('#close-quote').addEventListener('click',()=>{saveCurrent();closeDialog(quote);returnFocus?.focus();});
quote.addEventListener('cancel',()=>{saveCurrent();returnFocus?.focus();});
$('#previous-step').addEventListener('click',()=>{saveCurrent();state.messageVisible=false;state.step=Math.max(1,state.step-1);render();$('.quote-main').scrollTop=0;quote.scrollTop=0;});
$('#remove-reference').addEventListener('click',()=>{saveCurrent();state.reference='';render();});
form.addEventListener('submit',e=>{e.preventDefault();saveCurrent();clearError();if(!validate())return;if(state.step<4){state.step++;render();quote.scrollTop=0;$('#quote-title').focus();}else{state.messageVisible=true;render();$('.message-title')?.focus();}});
form.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-choose-service')){saveCurrent();state.service=b.dataset.chooseService;render();}
 if(b.id==='add-item'){saveCurrent();if(state.items.length>=8){toast('U jedan upit možete dodati do 8 različitih vrsta komada.');return;}state.items.push({type:'Stolice',quantity:1,width:'',depth:'',unknown:false});render();}
 if(b.hasAttribute('data-remove-item')){saveCurrent();if(state.items.length>1){state.items.splice(Number(b.dataset.removeItem),1);render();}}
 if(b.hasAttribute('data-remove-photo')){saveCurrent();const n=Number(b.dataset.removePhoto);URL.revokeObjectURL(state.photos[n].url);state.photos.splice(n,1);render();}
 if(b.id==='copy-message'){try{await navigator.clipboard.writeText(summaryText());toast('Tekst upita je kopiran.');}catch{const selection=window.getSelection(),range=document.createRange();range.selectNodeContents($('#message-preview'));selection.removeAllRanges();selection.addRange(range);toast('Tekst je označen. Kopirajte ga ručno.');}}
 if(b.id==='reset-quote'){if(!confirm('Želite li obrisati ovaj lokalni pregled i početi novi upit?'))return;state.photos.forEach(p=>URL.revokeObjectURL(p.url));Object.assign(state,{step:1,service:'Tapaciranje',items:[{type:'Ugaona garnitura',quantity:1,width:'',depth:'',unknown:false}],reference:'',material:'',note:'',photos:[],location:'',floor:'',lift:'Nisam siguran/na',transport:'Nisam siguran/na',name:'',contact:'',messageVisible:false});render();}
});
form.addEventListener('change',e=>{
 if(e.target.hasAttribute('data-unknown')){saveCurrent();render();}
 if(e.target.id==='local-photos'){
  saveCurrent();const files=Array.from(e.target.files);if(files.length+state.photos.length>3){stepError('Možete dodati do 3 fotografije.');e.target.value='';return;}
  if(files.some(f=>!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>5*1024*1024)){stepError('Odaberite JPG, PNG ili WebP fotografije, do 5 MB po fotografiji.');e.target.value='';return;}
  files.forEach(f=>state.photos.push({url:URL.createObjectURL(f),name:f.name}));render();
 }
});
form.addEventListener('input',()=>{if(!error.hidden)clearError();});
const menuButton = $('#menu-toggle');
const navigation = $('#site-nav');

function closeMenu() {
  navigation.classList.remove('expanded');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Otvori meni');
}

menuButton.addEventListener('click', () => {
  const open = navigation.classList.toggle('expanded');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Zatvori meni' : 'Otvori meni');
});

$$('a', navigation).forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMenu();
});

const lightbox = $('#lightbox-dialog');
let selectedWork;

function showWork(id) {
  selectedWork = references[id];
  if (!selectedWork) return;
  const photo = $('#lightbox-image');
  photo.src = selectedWork.image;
  photo.alt = selectedWork.title;
  $('#lightbox-title').textContent = selectedWork.title;
  lightbox.showModal();
  lock();
}

$$('[data-lightbox]').forEach(button => {
  button.addEventListener('click', () => showWork(button.dataset.lightbox));
});
$('#close-lightbox').addEventListener('click', () => closeDialog(lightbox));
$('#lightbox-quote').addEventListener('click', () => {
  closeDialog(lightbox);
  openQuote({ reference: selectedWork.id });
});

$$('[data-filter]').forEach(button => {
  button.addEventListener('click', () => {
    $$('[data-filter]').forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
    $$('.work-card').forEach(card => {
      card.hidden = button.dataset.filter !== 'sve' && button.dataset.filter !== card.dataset.category;
    });
  });
});

form.addEventListener('click', event => {
  if (event.target.id !== 'open-whatsapp') return;
  const draft = summaryText()
    .replace('SIMPL — PREGLED UPITA', 'Pozdrav, zanima me ponuda.')
    .split('\nFotografije u lokalnom pregledu:')[0];
  window.open(`https://wa.me/38762101354?text=${encodeURIComponent(draft)}`, '_blank', 'noopener,noreferrer');
});
})();
