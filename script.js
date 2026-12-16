(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const safeRead = (key, fallback) => { try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } };
  const safeWrite = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
  const parseDate = (s) => { if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null; const [y,m,d] = s.split('-').map(Number); const date = new Date(y,m-1,d); return date.getFullYear()===y && date.getMonth()===m-1 && date.getDate()===d ? date : null; };
  const dateDiff = (a,b) => Math.floor((new Date(b.getFullYear(),b.getMonth(),b.getDate()) - new Date(a.getFullYear(),a.getMonth(),a.getDate()))/86400000);
  const formatDate = (s) => { const d = parseDate(s); return d ? new Intl.DateTimeFormat('lt-LT',{year:'numeric',month:'long',day:'numeric'}).format(d) : s; };


  // Dideli skaitikliai: BigInt leidžia skaičiuoti labai didelius kiekius be apvalinimo.
  const asBigCount = (value) => {
    const digits = String(value ?? '0').replace(/[^0-9]/g, '').slice(0, 250);
    try { return BigInt(digits || '0'); } catch { return 0n; }
  };
  const showBigCount = (value) => asBigCount(value).toLocaleString('lt-LT');
  const cleanCountInput = (value) => String(value ?? '').replace(/[^0-9]/g, '').slice(0, 250) || '0';

  // Bendri svetainės nustatymai. Jie taikomi visuose puslapiuose.
  const defaultSiteSettings = {
    nameA:'Domantukas', nameB:'Vaivutė', siteTitle:'Mūsų mažas pasaulis',
    homeHeadline:'Domantukas ir Vaivutė ♥',
    homeDescription:'Čia telpa mūsų prisiminimai, maži pažadai, juokas ir visi tie paprasti dalykai, kurie tampa ypatingi, kai esame kartu. Mūsų mažas pasaulis, kuriame svarbiausi – mes.',
    footerMessage:'Jūsų istorija – jūsų taisyklės. ♥', accent:'rose'
  };
  let siteSettings = { ...defaultSiteSettings, ...safeRead('meile-site-settings', {}) };
  const applySiteSettings = () => {
    document.querySelectorAll('[data-site-title]').forEach(el => { el.textContent = siteSettings.siteTitle; });
    document.querySelectorAll('[data-couple-names]').forEach(el => { el.textContent = `${siteSettings.nameA} ♥ ${siteSettings.nameB}`; });
    document.querySelectorAll('[data-couple-name-a]').forEach(el => { el.textContent = siteSettings.nameA; });
    document.querySelectorAll('[data-couple-name-b]').forEach(el => { el.textContent = siteSettings.nameB; });
    document.querySelectorAll('[data-person-name="a"]').forEach(el => { el.textContent = siteSettings.nameA; });
    document.querySelectorAll('[data-person-name="b"]').forEach(el => { el.textContent = siteSettings.nameB; });
        const homeHeadline = $('[data-home-headline]'); if (homeHeadline) homeHeadline.textContent = siteSettings.homeHeadline;
    const homeDescription = $('[data-home-description]'); if (homeDescription) homeDescription.textContent = siteSettings.homeDescription;
    document.querySelectorAll('[data-footer-message]').forEach(el => { el.textContent = siteSettings.footerMessage; });
    document.body.dataset.accent = ['rose','violet','ocean','forest'].includes(siteSettings.accent) ? siteSettings.accent : 'rose';
    document.title = `${siteSettings.nameA} ♥ ${siteSettings.nameB} – ${siteSettings.siteTitle}`;
  };
  applySiteSettings();

  // Spalvų tema – išsaugoma įrenginyje.
  const applyTheme = (theme) => { document.body.classList.toggle('dark', theme === 'dark'); document.querySelectorAll('.theme-toggle').forEach(b => { b.textContent = theme === 'dark' ? '☀' : '☾'; b.title = theme === 'dark' ? 'Šviesi tema' : 'Tamsi tema'; }); };
  let theme = safeRead('meile-theme', 'light'); applyTheme(theme);
  document.querySelectorAll('.theme-toggle').forEach(b => b.addEventListener('click', () => { theme = theme === 'dark' ? 'light' : 'dark'; safeWrite('meile-theme', theme); applyTheme(theme); }));

  // Ryšio būsena. Pati svetainė neturi išorinių bibliotekų ar šriftų.
  const status = $('offline-status');
  const updateOnline = () => { if (!status) return; status.classList.toggle('online', navigator.onLine); status.classList.toggle('offline', !navigator.onLine); status.innerHTML = `<i></i>${navigator.onLine ? 'Internetas prijungtas' : 'Veikia be interneto'}`; };
  window.addEventListener('online', updateOnline); window.addEventListener('offline', updateOnline); updateOnline();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));

  // Naršyklės palaikomas programėlės įdiegimas (HTTPS arba localhost).
  let installPrompt = null;
  const installButton = $('install-app');
  window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPrompt = event; if (installButton) installButton.hidden = false; });
  if (installButton) installButton.addEventListener('click', async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    installButton.hidden = true;
  });
  window.addEventListener('appinstalled', () => { if (installButton) installButton.hidden = true; });

  // Mažos širdelės paspaudus – išjungiama, jei naudotojas sumažino animacijas.
  document.addEventListener('click', (e) => {
    if (e.target.closest('button,a,input,textarea,label') || !e.clientX || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const heart = document.createElement('span'); heart.className = 'floating-heart'; heart.textContent = Math.random() > .5 ? '♥' : '♡'; heart.style.left = `${e.clientX - 8}px`; heart.style.top = `${e.clientY - 5}px`; document.body.append(heart); setTimeout(() => heart.remove(), 1200);
  });

  const thoughts = [
    'Meilė – tai kasdienis pasirinkimas būti vienas kito pusėje.',
    'Kartais geriausias planas – tiesiog praleisti laiką kartu.',
    'Mažas „kaip sekasi?“ gali praskaidrinti visą dieną.',
    'Svarbiausia ne dovanos dydis, o mintis, kurią į jas įdedame.',
    'Gražūs santykiai auga iš pagarbos, pasitikėjimo ir atvirumo.',
    'Nebūtina būti tobulam – svarbu būti nuoširdžiam.',
    'Klausytis kartais yra gražiausias būdas parodyti meilę.',
    'Bendri prisiminimai yra mažos istorijos, kurias kuriate kasdien.',
    'Rūpestis dažniausiai slepiasi paprastuose darbuose.',
    'Dvi širdys, du pasauliai ir daugybė galimybių kurti kažką gražaus.'
  ];
  const ideas = [
    'Pasivaikščiokite ir kiekvienas suraskite po tris gražius dalykus.',
    'Pasidarykite namų kino vakarą su mėgstamiausiais užkandžiais.',
    'Išsirinkite naują vietą mieste ir ją kartu atraskite.',
    'Kiekvienas parinkite po tris dainas bendram grojaraščiui.',
    'Išgerkite arbatos ir papasakokite vienas kitam po vieną gerą dienos dalyką.',
    'Nupieškite vienas kitam mažą piešinį – nebūtina mokėti piešti.',
    'Suraskite seną nuotrauką ir prisiminkite, kas tą dieną buvo juokingiausia.',
    'Surengkite stalo žaidimų arba dėlionių vakarą.',
    'Pagaminkite paprastą desertą ir kartu jį papuoškite.',
    'Sukurkite mažą ateities norų sąrašą ir išsirinkite vieną įgyvendinamą idėją.'
  ];
  const questions = [
    'Kokia mūsų bendra akimirka tau kelia daugiausia šypsenų?',
    'Kokį mažą dalyką norėtumėte nuveikti kartu šį mėnesį?',
    'Kada jautiesi labiausiai išgirstas ir suprastas?',
    'Kokia daina tau primena gražų mūsų laiką?',
    'Kokį naują įprotį būtų smagu susikurti dviese?',
    'Kokia paprasta diena tau tapo ypatingu prisiminimu?',
    'Už kokį mažą dalyką šiandien norėtum padėkoti?',
    'Kokią vietą norėtumėte aplankyti kartu?'
  ];
  const randomDifferent = (arr, current) => { if (arr.length < 2) return 0; let n = current; while (n === current) n = Math.floor(Math.random()*arr.length); return n; };

  // Pagrindinio puslapio skaičiai.
  let savedStart = safeRead('meile-start-date', '');
  // Perkeliama anksčiau naudota pradžios data iš pirmosios svetainės versijos.
  if (!savedStart) { try { const legacyStart = localStorage.getItem('start'); if (parseDate(legacyStart)) { savedStart = legacyStart; safeWrite('meile-start-date', legacyStart); } } catch {} }
  const homeDays = $('home-days');
  if (homeDays) {
    const start = parseDate(savedStart); const now = new Date();
    if (start && start <= new Date(now.getFullYear(),now.getMonth(),now.getDate())) {
      const days = dateDiff(start, now); homeDays.textContent = days.toLocaleString('lt-LT');
      const next = new Date(now.getFullYear(), start.getMonth(), start.getDate()); if (next <= new Date(now.getFullYear(),now.getMonth(),now.getDate())) next.setFullYear(next.getFullYear()+1);
      $('home-next').textContent = String(dateDiff(new Date(now.getFullYear(),now.getMonth(),now.getDate()), next));
      $('home-next-label').textContent = `Iki jūsų ${now.getFullYear()+(next.getFullYear()-now.getFullYear())} m. sukakties`;
    } else { homeDays.textContent = '♥'; $('home-next').textContent = '—'; }
    const dailyIndex = Math.floor(Date.now()/86400000) % thoughts.length; $('home-quote').textContent = `„${thoughts[dailyIndex]}“`;
  }

  // Mūsų istorija: dienų skaičiuoklė, sukaktis ir įvykių sąrašas.
  const startInput = $('start-date');
  if (startInput) {
    startInput.value = parseDate(savedStart) ? savedStart : '';
    const refresh = () => {
      const start = parseDate(startInput.value); const now = new Date();
      if (!start) { $('days-together').textContent='—'; $('weeks-together').textContent='—'; $('months-together').textContent='—'; $('anniversary-days').textContent='—'; $('anniversary-label').textContent='Pasirinkite pradžios datą, kad pamatytumėte skaičiavimą.'; try { localStorage.removeItem('meile-start-date'); localStorage.removeItem('meile-start-datetime'); } catch {} return; }
      if (start > new Date(now.getFullYear(),now.getMonth(),now.getDate())) { $('days-together').textContent='0'; $('weeks-together').textContent='0'; $('months-together').textContent='0'; $('anniversary-days').textContent='—'; $('anniversary-label').textContent='Pasirinkta data dar neatėjo.'; return; }
      const days = dateDiff(start,now); $('days-together').textContent=days.toLocaleString('lt-LT'); $('weeks-together').textContent=Math.floor(days/7).toLocaleString('lt-LT');
      let months = (now.getFullYear()-start.getFullYear())*12 + now.getMonth()-start.getMonth(); if (now.getDate()<start.getDate()) months--; $('months-together').textContent=Math.max(0,months).toLocaleString('lt-LT');
      let next = new Date(now.getFullYear(),start.getMonth(),start.getDate()); if (next < new Date(now.getFullYear(),now.getMonth(),now.getDate())) next = new Date(now.getFullYear()+1,start.getMonth(),start.getDate());
      $('anniversary-days').textContent=dateDiff(new Date(now.getFullYear(),now.getMonth(),now.getDate()),next); $('anniversary-label').textContent=`Kita sukaktis: ${formatDate(`${next.getFullYear()}-${String(next.getMonth()+1).padStart(2,'0')}-${String(next.getDate()).padStart(2,'0')}`)}.`;
      safeWrite('meile-start-date',startInput.value);
      const previousStartTime = safeRead('meile-start-datetime','');
      const previousTime = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(previousStartTime) ? previousStartTime.slice(11,16) : '00:00';
      safeWrite('meile-start-datetime',`${startInput.value}T${previousTime}`);
    };
    startInput.addEventListener('change',refresh); refresh();

    const form=$('milestone-form'), list=$('milestone-list');
    const renderMilestones=()=>{ const items=safeRead('meile-milestones',[]).sort((a,b)=>b.date.localeCompare(a.date)); list.innerHTML=''; if(!items.length){list.innerHTML='<p class="empty-state">Kol kas čia tuščia. Pridėkite pirmą svarbią akimirką.</p>';return;} items.forEach(item=>{const el=document.createElement('article');el.className='timeline-item';el.innerHTML=`<div class="timeline-date">${escapeHTML(formatDate(item.date))}</div><div><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.note||'Ši diena verta prisiminimo.')}</p></div><button class="delete-button" type="button" data-delete-milestone="${escapeHTML(item.id)}" aria-label="Ištrinti įvykį">✕</button>`;list.append(el);});};
    form.addEventListener('submit',e=>{e.preventDefault();const title=$('milestone-title').value.trim(),date=$('milestone-date').value,note=$('milestone-note').value.trim();if(!title||!parseDate(date))return;const items=safeRead('meile-milestones',[]);items.push({id:`${Date.now()}-${Math.random()}`,title,date,note});if(safeWrite('meile-milestones',items)){form.reset();renderMilestones();}});
    list.addEventListener('click',e=>{const b=e.target.closest('[data-delete-milestone]');if(!b)return;const items=safeRead('meile-milestones',[]).filter(x=>x.id!==b.dataset.deleteMilestone);safeWrite('meile-milestones',items);renderMilestones();});renderMilestones();
  }

  // Akimirkų dienoraštis.
  const memoryForm=$('memory-form');
  if(memoryForm){const list=$('memory-list');$('memory-date').value=todayISO();const render=()=>{const items=safeRead('meile-memories',[]).sort((a,b)=>b.date.localeCompare(a.date));$('memory-count').textContent=`${items.length} ${items.length===1?'įrašas':items.length>1&&items.length<10?'įrašai':'įrašų'}`;list.innerHTML='';if(!items.length){list.innerHTML='<p class="empty-state">Jūsų dienoraštis dar laukia pirmojo prisiminimo. ♥</p>';return;}items.forEach(item=>{const card=document.createElement('article');card.className='memory-card';card.innerHTML=`<span class="memory-date">${escapeHTML(formatDate(item.date).toLocaleUpperCase('lt-LT'))}</span><button class="delete-button" type="button" data-delete-memory="${escapeHTML(item.id)}" aria-label="Ištrinti prisiminimą">✕</button><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.text)}</p>`;list.append(card);});};memoryForm.addEventListener('submit',e=>{e.preventDefault();const title=$('memory-title').value.trim(),date=$('memory-date').value,text=$('memory-text').value.trim();if(!title||!text||!parseDate(date))return;const items=safeRead('meile-memories',[]);items.push({id:`${Date.now()}-${Math.random()}`,title,date,text});if(safeWrite('meile-memories',items)){memoryForm.reset();$('memory-date').value=todayISO();render();}});list.addEventListener('click',e=>{const b=e.target.closest('[data-delete-memory]');if(!b)return;safeWrite('meile-memories',safeRead('meile-memories',[]).filter(x=>x.id!==b.dataset.deleteMemory));render();});render();}

  // Laiško kūrimas, juodraščio saugojimas, kopijavimas ir TXT atsisiuntimas.
  const message=$('letter-message');
  if(message){const ids=['letter-to','letter-message','letter-from'];const draft=safeRead('meile-letter',{to:'',message:'',from:''});$('letter-to').value=draft.to||'';message.value=draft.message||'';$('letter-from').value=draft.from||'';
    const render=()=>{$('preview-to').textContent=`${$('letter-to').value.trim()||'Mano brangus žmogau'},`;$('preview-message').textContent=message.value.trim()||'Čia atsiras jūsų parašyti žodžiai. Neskubėkite – gražiausi laiškai rašomi nuoširdžiai.';$('preview-from').textContent=$('letter-from').value.trim()||'Su meile ♥';};ids.forEach(id=>$(id).addEventListener('input',render));render();
    const plain=()=>`${$('letter-to').value.trim()||'Mano brangus žmogau'},\n\n${message.value.trim()||'Norėjau tau pasakyti, kad esi man svarbus žmogus.'}\n\n${$('letter-from').value.trim()||'Su meile ♥'}`;
    $('save-letter').addEventListener('click',()=>{$('letter-feedback').textContent=safeWrite('meile-letter',{to:$('letter-to').value,message:message.value,from:$('letter-from').value})?'Juodraštis išsaugotas šiame įrenginyje. ♥':'Nepavyko išsaugoti. Patikrinkite įrenginio saugyklą.';});
    $('copy-letter').addEventListener('click',async()=>{try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(plain());}else{const t=document.createElement('textarea');t.value=plain();document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();if(!ok)throw new Error('copy failed');}$('letter-feedback').textContent='Laiškas nukopijuotas. ♥';}catch{$('letter-feedback').textContent='Automatinis kopijavimas nepavyko. Pažymėkite laiško tekstą ir kopijuokite ranka.';}});
    $('download-letter').addEventListener('click',()=>{const blob=new Blob([plain()],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='meiles-laiskas.txt';a.click();URL.revokeObjectURL(url);$('letter-feedback').textContent='Laiškas paruoštas kaip .txt failas.';});
  }

  // Mintys, mėgstamiausios frazės ir idėjos.
  const thoughtText=$('thought-text');
  if(thoughtText){let current=Math.floor(Math.random()*thoughts.length);const favorites=safeRead('meile-favorites',[]);const renderThought=()=>{thoughtText.textContent=thoughts[current];$('favorite-thought').classList.toggle('saved',favorites.includes(thoughts[current]));$('favorite-thought').textContent=favorites.includes(thoughts[current])?'♥':'♡';};$('next-thought').addEventListener('click',()=>{current=randomDifferent(thoughts,current);renderThought();});$('favorite-thought').addEventListener('click',()=>{const idx=favorites.indexOf(thoughts[current]);if(idx>=0)favorites.splice(idx,1);else favorites.push(thoughts[current]);safeWrite('meile-favorites',favorites);renderThought();renderFavorites();});
    let idea=-1,question=-1;$('next-idea').addEventListener('click',()=>{idea=randomDifferent(ideas,idea);$('date-idea').textContent=ideas[idea];});$('next-question').addEventListener('click',()=>{question=randomDifferent(questions,question);$('couple-question').textContent=questions[question];});
    const renderFavorites=()=>{const box=$('favorite-list');box.innerHTML='';if(!favorites.length){box.innerHTML='<p class="empty-state">Kol kas neišsaugojote minčių. Paspauskite ♡ prie patikusios minties.</p>';return;}favorites.forEach((v,i)=>{const row=document.createElement('div');row.className='favorite-item';row.innerHTML=`<span>${escapeHTML(v)}</span><button type="button" data-remove-favorite="${i}" aria-label="Pašalinti iš mėgstamiausių">♥</button>`;box.append(row);});};$('favorite-list').addEventListener('click',e=>{const b=e.target.closest('[data-remove-favorite]');if(!b)return;favorites.splice(Number(b.dataset.removeFavorite),1);safeWrite('meile-favorites',favorites);renderFavorites();renderThought();});renderThought();renderFavorites();
  }


  // Meilės laikrodis: visi skaičiai ir pasirinkimai saugomi lokaliai šiame įrenginyje.
  if (document.body.dataset.page === 'clock') {
    const relationshipInput = $('relationship-start');
    const storedRelationship = safeRead('meile-start-datetime', '');
    const storedDateOnly = safeRead('meile-start-date', '');
    if (relationshipInput) relationshipInput.value = storedRelationship || (parseDate(storedDateOnly) ? `${storedDateOnly}T00:00` : '');

    const dateTimeValid = (value) => value && !Number.isNaN(new Date(value).getTime());
    const formatDateTime = (value) => {
      if (!dateTimeValid(value)) return 'Dar neįrašyta';
      return new Intl.DateTimeFormat('lt-LT', { year:'numeric', month:'long', day:'numeric', hour:'2-digit', minute:'2-digit' }).format(new Date(value));
    };
    const pad2 = (n) => String(n).padStart(2, '0');

    const renderLoveClock = () => {
      const value = relationshipInput.value;
      if (!dateTimeValid(value)) {
        $('love-days').textContent = '—'; $('love-hours').textContent = '—'; $('love-minutes').textContent = '—'; $('love-seconds').textContent = '—';
        $('love-clock-status').textContent = 'Įrašykite jūsų oficialios draugystės pradžios datą žemiau. ♥';
        return;
      }
      const start = new Date(value);
      const diff = Date.now() - start.getTime();
      if (diff < 0) {
        $('love-days').textContent = '0'; $('love-hours').textContent = '00'; $('love-minutes').textContent = '00'; $('love-seconds').textContent = '00';
        $('love-clock-status').textContent = 'Ši data dar neatėjo – laikrodis pradės skaičiuoti tada. ♥';
        return;
      }
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      $('love-days').textContent = days.toLocaleString('lt-LT');
      $('love-hours').textContent = pad2(hours); $('love-minutes').textContent = pad2(minutes); $('love-seconds').textContent = pad2(seconds);
      $('love-clock-status').textContent = `Nuo ${formatDateTime(value)}. Ir kiekviena sekundė – dar viena mūsų istorijos dalis. ♥`;
    };
    $('save-relationship-start').addEventListener('click', () => {
      if (!dateTimeValid(relationshipInput.value)) { $('love-clock-status').textContent = 'Pasirinkite datą ir laiką, kad galėtume pradėti skaičiuoti.'; return; }
      const datePart = relationshipInput.value.slice(0, 10);
      safeWrite('meile-start-datetime', relationshipInput.value);
      safeWrite('meile-start-date', datePart);
      $('love-clock-status').textContent = `Išsaugota: ${formatDateTime(relationshipInput.value)}. ♥`;
      renderLoveClock();
    });
    relationshipInput.addEventListener('change', renderLoveClock);
    renderLoveClock();

    // Countdown iki kito susitikimo.
    const meetingInput = $('planned-meeting');
    meetingInput.value = safeRead('meile-next-meeting', '');
    const renderCountdown = () => {
      const value = meetingInput.value;
      if (!dateTimeValid(value)) { $('meeting-countdown').textContent = 'Dar neįrašyta ♥'; return; }
      const diff = new Date(value).getTime() - Date.now();
      if (diff <= 0) { $('meeting-countdown').textContent = 'Jau susitikimo metas! ♥'; return; }
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      $('meeting-countdown').textContent = `${days} d. ${pad2(hours)} val. ${pad2(minutes)} min. ${pad2(seconds)} sek.`;
    };
    $('save-planned-meeting').addEventListener('click', () => {
      if (!dateTimeValid(meetingInput.value)) { $('meeting-feedback').textContent = 'Pasirinkite susitikimo datą ir laiką.'; return; }
      safeWrite('meile-next-meeting', meetingInput.value);
      $('meeting-feedback').textContent = `Išsaugota: ${formatDateTime(meetingInput.value)} ♥`;
      renderCountdown();
    });
    meetingInput.addEventListener('change', renderCountdown);

    // Susitikimų skaitiklis.
    let meetingCount = asBigCount(safeRead('meile-meeting-count', '0'));
    const renderMeetings = () => {
      const infinite = safeRead('meile-meeting-infinite', false);
      $('meeting-total').textContent = infinite ? '∞' : meetingCount.toLocaleString('lt-LT');
      safeWrite('meile-meeting-count', meetingCount.toString());
      $('meeting-total').title = infinite ? `Tikrasis skaičius: ${meetingCount.toString()}` : 'Galite keisti skaičių svetainės redagavimo puslapyje.';
    };
    $('meeting-add').addEventListener('click', () => { meetingCount += 1n; renderMeetings(); });
    $('meeting-undo').addEventListener('click', () => { meetingCount = meetingCount > 0n ? meetingCount - 1n : 0n; renderMeetings(); });
    renderMeetings();

    // „Tai arba tas“ apklausa. Procentas skaičiuojamas tik iš klausimų, į kuriuos atsakė abu.
    const quiz = $('compatibility-quiz');
    const answers = safeRead('meile-compatibility', {});
    const renderCompatibility = () => {
      let answered = 0, matched = 0;
      quiz.querySelectorAll('.quiz-row').forEach(row => {
        const d = row.querySelector('[data-person="d"]').value;
        const v = row.querySelector('[data-person="v"]').value;
        if (d && v) { answered += 1; if (d === v) matched += 1; }
      });
      $('compatibility-percent').textContent = answered ? `${Math.round(matched / answered * 100)} %` : '—';
      $('compatibility-detail').textContent = answered ? `Sutampa ${matched} iš ${answered} atsakytų klausimų.` : 'Atsakykite į klausimus dviese.';
    };
    quiz.querySelectorAll('.quiz-row').forEach(row => {
      const q = row.dataset.question;
      const d = row.querySelector('[data-person="d"]');
      const v = row.querySelector('[data-person="v"]');
      if (answers[q]) { d.value = answers[q].d || ''; v.value = answers[q].v || ''; }
      [d, v].forEach(select => select.addEventListener('change', () => {
        answers[q] = answers[q] || { d:'', v:'' };
        answers[q][select.dataset.person] = select.value;
        safeWrite('meile-compatibility', answers);
        renderCompatibility();
      }));
    });
    renderCompatibility();

    // Bendras labas rytas / labanakt streak. Dienos serija skaičiuojama, kai pažymėtas bent vienas pasisveikinimas.
    let streakData = safeRead('meile-streak', {});
    const renderStreak = () => {
      const today = todayISO();
      const todayEntry = streakData[today] || {};
      const morning = $('mark-morning'); const night = $('mark-night');
      morning.disabled = !!todayEntry.morning; night.disabled = !!todayEntry.night;
      morning.textContent = todayEntry.morning ? '✓ Labas rytas pažymėta' : '☀ Labas rytas';
      night.textContent = todayEntry.night ? '✓ Labanakt pažymėta' : '☾ Labanakt';
      let cursor = parseDate(today);
      if (!(todayEntry.morning || todayEntry.night)) cursor.setDate(cursor.getDate() - 1);
      let count = 0;
      while (true) {
        const key = `${cursor.getFullYear()}-${pad2(cursor.getMonth()+1)}-${pad2(cursor.getDate())}`;
        const entry = streakData[key];
        if (!entry || !(entry.morning || entry.night)) break;
        count += 1; cursor.setDate(cursor.getDate() - 1);
        if (count > 5000) break;
      }
      const manualStreak = safeRead('meile-streak-manual', '');
      $('streak-total').textContent = manualStreak !== '' ? showBigCount(manualStreak) : count.toLocaleString('lt-LT');
      const didSomething = todayEntry.morning || todayEntry.night;
      $('streak-feedback').textContent = didSomething ? 'Šiandien jau pasidalijote mažu dėmesio ženklu. ♥' : 'Pažymėkite, kai pasikeičiate dienos pasisveikinimu.';
    };
    const markStreak = (kind) => {
      const today = todayISO();
      streakData[today] = streakData[today] || {};
      streakData[today][kind] = true;
      safeWrite('meile-streak', streakData);
      renderStreak();
    };
    $('mark-morning').addEventListener('click', () => markStreak('morning'));
    $('mark-night').addEventListener('click', () => markStreak('night'));
    renderStreak();

    // Atstumas – tik rankiniu būdu įrašytas apytikslis skaičius, GPS nenaudojamas.
    const distanceInput = $('distance-input');
    let savedDistance = safeRead('meile-distance-km', '');
    if (savedDistance !== '') distanceInput.value = savedDistance;
    const renderDistance = () => {
      const value = savedDistance;
      if (value === '' || !Number.isFinite(Number(value))) { $('distance-display').textContent = 'Dar neįrašytas ♥'; return; }
      const km = Math.max(0, Number(value));
      $('distance-display').textContent = km < 1 ? `${Math.round(km * 1000)} m` : `${km.toLocaleString('lt-LT', { maximumFractionDigits:1 })} km`;
    };
    $('save-distance').addEventListener('click', () => {
      const raw = distanceInput.value.trim();
      if (raw === '' || !Number.isFinite(Number(raw)) || Number(raw) < 0 || Number(raw) > 20000) { $('distance-display').textContent = 'Įrašykite tinkamą atstumą.'; return; }
      savedDistance = Number(raw); safeWrite('meile-distance-km', savedDistance); renderDistance();
    });
    renderDistance();

    // Pirmųjų kartų datos – automatiškai išsaugomos pakeitus lauką.
    document.querySelectorAll('.first-date').forEach(input => {
      const key = `meile-first-${input.dataset.first}`;
      input.value = safeRead(key, '');
      const label = $(`first-${input.dataset.first}-label`);
      const updateLabel = () => { label.textContent = input.value ? formatDateTime(input.value) : 'Dar neįrašyta'; };
      input.addEventListener('change', () => { safeWrite(key, input.value); updateLabel(); });
      updateLabel();
    });

    // Laiko juostos: veikia neprisijungus, nes naudojami naršyklėje esantys laiko juostų duomenys.
    const timezoneD = $('timezone-d'); const timezoneV = $('timezone-v');
    timezoneD.value = safeRead('meile-timezone-d', 'Europe/Vilnius');
    timezoneV.value = safeRead('meile-timezone-v', 'Europe/Vilnius');
    const renderTimes = () => {
      const now = new Date();
      const formatTime = (zone) => { try { return new Intl.DateTimeFormat('lt-LT', { timeZone:zone, hour:'2-digit', minute:'2-digit', hourCycle:'h23' }).format(now); } catch { return '--:--'; } };
      $('time-d').textContent = formatTime(timezoneD.value);
      $('time-v').textContent = formatTime(timezoneV.value);
    };
    timezoneD.addEventListener('change', () => { safeWrite('meile-timezone-d', timezoneD.value); renderTimes(); });
    timezoneV.addEventListener('change', () => { safeWrite('meile-timezone-v', timezoneV.value); renderTimes(); });
    renderTimes();

    // Orų nuotaikos – pasirenkamos rankiniu būdu, kad funkcija liktų pasiekiama be interneto.
    const weatherLabels = { sun:'☀ Saulėta', cloud:'☁ Debesuota', rain:'🌧 Lyja', snow:'❄ Sninga', wind:'🌬 Vėjuota', fog:'🌫 Rūkas' };
    const weatherD = $('weather-d'); const weatherV = $('weather-v');
    weatherD.value = safeRead('meile-weather-d', 'sun'); weatherV.value = safeRead('meile-weather-v', 'sun');
    const renderWeather = () => {
      const a = weatherLabels[weatherD.value] || 'Nežinoma';
      const b = weatherLabels[weatherV.value] || 'Nežinoma';
      $('weather-summary').textContent = a === b ? `Pas abu: ${a.toLowerCase()}. ♥` : `${siteSettings.nameA}: ${a.toLowerCase()}, ${siteSettings.nameB}: ${b.toLowerCase()}. ♥`;
    };
    weatherD.addEventListener('change', () => { safeWrite('meile-weather-d', weatherD.value); renderWeather(); });
    weatherV.addEventListener('change', () => { safeWrite('meile-weather-v', weatherV.value); renderWeather(); });
    renderWeather();

    // Žinučių ir širdelių skaitikliai – pildomi rankiniu būdu.
    let messageCounts = safeRead('meile-message-counts', { messages:'0', hearts:'0' });
    messageCounts = { messages:asBigCount(messageCounts.messages), hearts:asBigCount(messageCounts.hearts) };
    const renderMessageCounts = () => {
      $('messages-total').textContent = messageCounts.messages.toLocaleString('lt-LT');
      $('hearts-total').textContent = messageCounts.hearts.toLocaleString('lt-LT');
      safeWrite('meile-message-counts', { messages:messageCounts.messages.toString(), hearts:messageCounts.hearts.toString() });
    };
    $('message-add').addEventListener('click', () => { messageCounts.messages += 1n; renderMessageCounts(); });
    $('heart-add').addEventListener('click', () => { messageCounts.hearts += 1n; renderMessageCounts(); });
    renderMessageCounts();

    // Atnaujinami laikrodžiai ir atgalinis skaičiavimas.
    window.setInterval(() => { renderLoveClock(); renderCountdown(); renderTimes(); }, 1000);
    renderCountdown();
  }


  // Svetainės redagavimo skydelis – viskas veikia vietoje, be serverio.
  if (document.body.dataset.page === 'editor') {
    const editor = $('site-editor-form');
    const messages = safeRead('meile-message-counts', { messages:'0', hearts:'0' });
    const setVal = (id, value) => { if ($(id)) $(id).value = value ?? ''; };
    const getVal = (id) => $(id) ? $(id).value.trim() : '';
    setVal('edit-name-a', siteSettings.nameA);
    setVal('edit-name-b', siteSettings.nameB);
    setVal('edit-site-title', siteSettings.siteTitle);
    setVal('edit-home-headline', siteSettings.homeHeadline);
    setVal('edit-home-description', siteSettings.homeDescription);
    setVal('edit-footer-message', siteSettings.footerMessage);
    setVal('edit-accent', siteSettings.accent);
    setVal('edit-start-datetime', safeRead('meile-start-datetime', safeRead('meile-start-date','') ? `${safeRead('meile-start-date','')}T00:00` : ''));
    setVal('edit-next-meeting', safeRead('meile-next-meeting',''));
    setVal('edit-distance', safeRead('meile-distance-km',''));
    setVal('edit-streak', safeRead('meile-streak-manual',''));
    setVal('edit-meetings', safeRead('meile-meeting-count','0'));
    setVal('edit-messages', messages.messages ?? '0');
    setVal('edit-hearts', messages.hearts ?? '0');
    setVal('edit-first-message', safeRead('meile-first-message',''));
    setVal('edit-first-date', safeRead('meile-first-date',''));
    setVal('edit-first-call', safeRead('meile-first-call',''));
    $('edit-meetings-infinity').checked = !!safeRead('meile-meeting-infinite', false);

    editor.addEventListener('submit', event => {
      event.preventDefault();
      const nameA = getVal('edit-name-a') || defaultSiteSettings.nameA;
      const nameB = getVal('edit-name-b') || defaultSiteSettings.nameB;
      siteSettings = {
        nameA, nameB,
        siteTitle:getVal('edit-site-title') || defaultSiteSettings.siteTitle,
        homeHeadline:getVal('edit-home-headline') || `${nameA} ir ${nameB} ♥`,
        homeDescription:getVal('edit-home-description') || defaultSiteSettings.homeDescription,
        footerMessage:getVal('edit-footer-message') || defaultSiteSettings.footerMessage,
        accent:getVal('edit-accent') || 'rose'
      };
      if (!safeWrite('meile-site-settings', siteSettings)) { $('editor-feedback').textContent = 'Nepavyko išsaugoti nustatymų. Patikrinkite naršyklės saugyklą.'; return; }

      const startValue = getVal('edit-start-datetime');
      if (startValue && !Number.isNaN(new Date(startValue).getTime())) {
        safeWrite('meile-start-datetime', startValue);
        safeWrite('meile-start-date', startValue.slice(0,10));
      } else if (!startValue) {
        try { localStorage.removeItem('meile-start-datetime'); localStorage.removeItem('meile-start-date'); } catch {}
      }
      const nextMeeting = getVal('edit-next-meeting');
      if (nextMeeting && !Number.isNaN(new Date(nextMeeting).getTime())) safeWrite('meile-next-meeting', nextMeeting);
      else if (!nextMeeting) { try { localStorage.removeItem('meile-next-meeting'); } catch {} }
      const distance = getVal('edit-distance');
      if (distance === '') { try { localStorage.removeItem('meile-distance-km'); } catch {} }
      else if (Number.isFinite(Number(distance)) && Number(distance) >= 0 && Number(distance) <= 20000) safeWrite('meile-distance-km', Number(distance));
      const streak = getVal('edit-streak');
      safeWrite('meile-streak-manual', streak === '' ? '' : cleanCountInput(streak));

      safeWrite('meile-meeting-count', cleanCountInput(getVal('edit-meetings')));
      safeWrite('meile-meeting-infinite', $('edit-meetings-infinity').checked);
      safeWrite('meile-message-counts', { messages:cleanCountInput(getVal('edit-messages')), hearts:cleanCountInput(getVal('edit-hearts')) });
      ['message','date','call'].forEach(kind => safeWrite(`meile-first-${kind}`, getVal(`edit-first-${kind}`)));
      applySiteSettings();
      $('editor-feedback').textContent = 'Pakeitimai išsaugoti! Atnaujinkite kitus atvertus puslapius, kad jie taip pat parodytų naujus duomenis. ♥';
    });

    $('editor-reset-design').addEventListener('click', () => {
      siteSettings = { ...defaultSiteSettings };
      safeWrite('meile-site-settings', siteSettings);
      ['edit-name-a','edit-name-b','edit-site-title','edit-home-headline','edit-home-description','edit-footer-message','edit-accent'].forEach(id => {
        const map = { 'edit-name-a':'nameA','edit-name-b':'nameB','edit-site-title':'siteTitle','edit-home-headline':'homeHeadline','edit-home-description':'homeDescription','edit-footer-message':'footerMessage','edit-accent':'accent' };
        setVal(id, siteSettings[map[id]]);
      });
      applySiteSettings();
      $('editor-feedback').textContent = 'Pradinis dizainas atkurtas. Jūsų datos, skaitikliai ir prisiminimai liko nepakeisti. ♥';
    });

    // Atsarginė kopija apima visus svetainės vietinius duomenis.
    $('export-site-data').addEventListener('click', () => {
      const data = {};
      for (let i=0; i<localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.startsWith('meile-') || key === 'start')) data[key] = localStorage.getItem(key);
      }
      const blob = new Blob([JSON.stringify({ app:'MusuMazPasaulis', version:3, exportedAt:new Date().toISOString(), data }, null, 2)], { type:'application/json' });
      const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'musu-mazas-pasaulis-atsargine-kopija.json'; a.click(); URL.revokeObjectURL(url);
      $('editor-feedback').textContent = 'Atsarginė kopija atsisiųsta. ♥';
    });
    $('import-site-data').addEventListener('change', event => {
      const file = event.target.files && event.target.files[0]; if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed || typeof parsed.data !== 'object' || !parsed.data) throw new Error('bad backup');
          Object.entries(parsed.data).forEach(([key,value]) => {
            if ((key.startsWith('meile-') || key === 'start') && typeof value === 'string') localStorage.setItem(key, value);
          });
          $('editor-feedback').textContent = 'Atsarginė kopija įkelta. Perkraukite puslapį, kad pamatytumėte visus duomenis. ♥';
        } catch { $('editor-feedback').textContent = 'Šis failas neatpažintas. Pasirinkite šios svetainės sukurtą JSON kopiją.'; }
        event.target.value = '';
      };
      reader.readAsText(file);
    });
  }

  // Skaičių žaidimų puslapis.
  if (document.body.dataset.page === 'numbers') {
    const storedStart = safeRead('meile-start-date','');
    const startDate = parseDate(storedStart);
    $('number-days').textContent = startDate && startDate <= new Date() ? dateDiff(startDate, new Date()).toLocaleString('lt-LT') : '—';
    const currentMessages = safeRead('meile-message-counts', { messages:'0', hearts:'0' });
    $('number-messages').textContent = showBigCount(currentMessages.messages || '0');
    $('number-hearts').textContent = showBigCount(currentMessages.hearts || '0');

    let gameHearts = asBigCount(safeRead('meile-game-hearts','0'));
    const goalSelect = $('heart-goal');
    goalSelect.value = safeRead('meile-game-goal','1000');
    const renderHeartGame = () => {
      $('game-heart-total').textContent = gameHearts.toLocaleString('lt-LT');
      const unlimited = goalSelect.value === 'infinity';
      const target = BigInt(unlimited ? '0' : goalSelect.value);
      const progress = unlimited ? 0 : Math.min(100, Number(gameHearts * 100n / target));
      $('heart-progress-fill').style.width = `${progress}%`;
      $('heart-progress-label').textContent = unlimited ? 'Begalybės tikslas – rinkite be pabaigos ∞' : gameHearts >= target ? `Tikslas ${target.toLocaleString('lt-LT')} pasiektas! Dar vienas rekordas. ♥` : `Tikslas: ${target.toLocaleString('lt-LT')} širdelių · ${progress}%`;
      safeWrite('meile-game-hearts', gameHearts.toString()); safeWrite('meile-game-goal', goalSelect.value);
    };
    $('add-one-heart').addEventListener('click', () => { gameHearts += 1n; renderHeartGame(); });
    $('add-ten-hearts').addEventListener('click', () => { gameHearts += 10n; renderHeartGame(); });
    $('reset-heart-game').addEventListener('click', () => { if (confirm('Ar tikrai norite pradėti šį žaidimą iš naujo?')) { gameHearts = 0n; renderHeartGame(); } });
    goalSelect.addEventListener('change', renderHeartGame); renderHeartGame();

    let secret = Math.floor(Math.random()*100)+1; let attempts = 0; let best = Number(safeRead('meile-number-best',0)) || 0; let finished = false;
    const renderBest = () => { $('guess-best').textContent = best ? `${best} ${best===1?'bandymas':'bandymai'}` : 'Dar nėra'; };
    const newGuess = () => { secret = Math.floor(Math.random()*100)+1; attempts = 0; finished = false; $('guess-attempts').textContent = '0'; $('guess-hint').textContent = '?'; $('guess-status').textContent = 'Koks tai skaičius?'; $('guess-feedback').textContent = 'Įrašykite skaičių nuo 1 iki 100.'; $('guess-input').value = ''; $('guess-input').disabled = false; };
    $('guess-form').addEventListener('submit', event => {
      event.preventDefault(); if (finished) return;
      const guess = Number($('guess-input').value);
      if (!Number.isInteger(guess) || guess < 1 || guess > 100) { $('guess-feedback').textContent = 'Įrašykite sveiką skaičių nuo 1 iki 100.'; return; }
      attempts += 1; $('guess-attempts').textContent = String(attempts);
      if (guess === secret) {
        finished = true; $('guess-hint').textContent = String(secret); $('guess-status').textContent = 'Atspėjote! 🎉'; $('guess-feedback').textContent = `Puiku! Skaičių radote per ${attempts} ${attempts===1?'bandymą':'bandymus'}.`;
        if (!best || attempts < best) { best = attempts; safeWrite('meile-number-best', best); }
        $('guess-input').disabled = true; renderBest();
      } else $('guess-feedback').textContent = guess < secret ? 'Mano skaičius didesnis ↑ Bandykite dar.' : 'Mano skaičius mažesnis ↓ Bandykite dar.';
      $('guess-input').value = ''; $('guess-input').focus();
    });
    $('new-guess-game').addEventListener('click', newGuess); newGuess(); renderBest();

    const makeDaily = () => {
      const day = todayISO(); let saved = safeRead('meile-daily-number', {});
      if (saved.date !== day || !saved.value) { saved = { date:day, value:Math.floor(Math.random()*99)+1 }; safeWrite('meile-daily-number', saved); }
      $('daily-number').textContent = String(saved.value);
      $('daily-number-message').textContent = `Šios dienos skaičius – ${saved.value}. Paverskite jį mažu bendru iššūkiu: sugalvokite ${saved.value} sekundžių šokį, pasakykite tiek komplimentų arba sukurkite savo užduotį.`;
    };
    $('draw-daily-number').addEventListener('click', () => { safeWrite('meile-daily-number', { date:todayISO(), value:Math.floor(Math.random()*99)+1 }); makeDaily(); });
    makeDaily();
  }

})();
