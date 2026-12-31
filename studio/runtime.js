// Local-only snapshots. Explicit edits keep an entry’s ID and its place in history. No account, storage API, or remote resources.
let language = /^ru/i.test(navigator.language) ? 'ru' : 'en';
const t = (en, ru) => language === 'ru' ? ru : en;
const $ = id => document.getElementById(id);
const make = (tag, text, cls) => {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (cls) el.className = cls;
  return el;
};
const set = (id, text) => { $(id).textContent = text; };
const message = text => set('status', text);
const button = (label, action, cls) => {
  const b = make('button', label, cls);
  b.type = 'button';
  b.addEventListener('click', action);
  return b;
};
const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset()*60000).toISOString().slice(0,10);
};
const validDate = s => !s.startsWith('0000-') && /^\d{4}-\d\d-\d\d$/.test(s) && Number.isFinite(Date.parse(s))
  && new Date(s).toISOString().slice(0,10) === s;
const byKind = k => chapters.find(s => s.id === k);
const limit = 8 * 1024 * 1024;
const maxText = 8000;
let editing = null, fromChat = false, returnTo = null;
const earlierForForm = () => editing ? records.slice(0,records.indexOf(editing)) : records;
const refers = (a,b) => byKind(a.kind).fields.some(([key,,type])=>type==='ref:'+b.kind && a.values[key]===b.id);
const dependents = row => records.filter(r=>refers(r,row));
const names = rows => rows.slice(0,5).map(r=>r.id+' · '+r.day+' · '+r.title.slice(0,64)).join('\n')
    + (rows.length>5?'\n… +'+(rows.length-5):'');
function report(text){
  message(text);
  $('status').scrollIntoView({block:'nearest'});
}
let records = [], active = chapters[0], current = null, changed = false, dirty = false;
const allFields = spec => [
  ['day',['Record date','Дата записи'],'date',true],
  ['title',['Topic or short title','Тема или короткое название'],'line',true],
  ...spec.fields
];
function check(spec, values, earlier) {
  if (!values || typeof values !== 'object' || Array.isArray(values) ||
      Object.keys(values).length !== allFields(spec).length) throw Error();
  for (const [key,,type,required] of allFields(spec)) {
    const val = values[key];
    if (type === 'check') {
      if (typeof val !== 'boolean' || (required && !val)) throw Error();
      continue;
    }
    if (typeof val !== 'string' || val.length > maxText ||
        (required && !val.trim())) throw Error();
    if (!val) continue;
    if (type === 'date' && !validDate(val)) throw Error();
    if (Array.isArray(type) && !type.some(row => row[0] === val)) throw Error();
    if (typeof type === 'string' && type.startsWith('ref:') &&
        !earlier.some(r => r.id === val && r.kind === type.slice(4))) throw Error();
  }
  const problem = spec.validate?.(values, earlier, t);
  if (problem) throw Error(problem);
}
function readArchive(data) {
  if (data?.format !== 'PS-1' || !Array.isArray(data.records) || data.records.length > 1000) throw Error();
  const good = [];
  for (const row of data.records) {
    const spec = byKind(row.kind);
    if (!spec || !/^r[1-9]\d{0,6}$/.test(row.id) || typeof row.id !== 'string' ||
        good.some(x => x.id === row.id)) throw Error();
    check(spec, row.values, good);
    good.push({id:row.id, kind:spec.id, values:row.values,
               day:row.values.day, title:row.values.title});
  }
  // An accepted archive must still fit after a round trip (including any
  // escaping or whitespace normalization performed by JSON.stringify).
  if(new Blob([archive(good)]).size>limit) throw Error();
  return good;
}
function archive(rows) {
  return JSON.stringify({format:'PS-1',records:rows.map(({id,kind,values})=>({id,kind,values}))});
}
function download(name, blob) {
  const a=make('a');
  a.href=URL.createObjectURL(blob);
  a.download=name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function searchHistory(){
  const query=$('search').value.trim().toLowerCase().split(/\s+/);
  let matches=0;
  for(const item of $('history').children){
    const text=item.textContent.toLowerCase();
    item.hidden=!query.every(q=>text.includes(q));
    if(!item.hidden) matches++;
  }
  set('matches',query[0]?t('Found · ','Найдено · ')+matches:'');
}
$('search').oninput=searchHistory;
function menu() {
  set('steps', t('Chapters','Разделы'));
  set('past', t('My notes','Мои записи') + ' · ' + records.length);
  $('chapters').replaceChildren();
  chapters.forEach((c,i)=>{
    const b=button(t(...c.label),()=>select(c), c===active && !current ? 'active':'');
    b.prepend(make('span',String(i+1).padStart(2,'0'),'num'));
    $('chapters').append(b);
  });
  $('search').hidden=records.length<2;
  $('search').placeholder=t('Title, date, chapter…','Тема, дата, раздел…');
  $('search').setAttribute('aria-label',t('Find a note by title, date or chapter','Найти запись по теме, дате или разделу'));
  $('history').replaceChildren();
  for(const r of [...records].reverse()){
    const b=button(r.title,()=>select(byKind(r.kind),r),r===current?'active':'');
    b.append(make('small',r.day+' · '+t(...byKind(r.kind).label)));
    if(r.kind==='review'){
      const next=byKind('review').nextDate(r.values);
      b.append(make('small',next ? t('Proposed · ','Предложено · ')+next :
        r.values.status==='pause'?t('Paused','Пауза'):t('No date','Без даты')));
    }
    $('history').append(b);
  }
  if(!records.length) $('history').append(make('small',t('Your first entry will appear here.','Здесь появится первая запись.')));
  searchHistory();
  $('export').disabled=!records.length && !changed;
}
function valuesOf(form, preserve=false) {
  return Object.fromEntries(allFields(active).map(([key,,type])=>{
    const el=form.elements.namedItem(key);
    if(el.disabled && !preserve) return [key,type==='check'?false:''];
    return [key,type==='check'?el.checked:preserve?el.value:el.value.trim()];
  }));
}
function canLeave(){
  return !dirty || confirm(t('Discard the unsaved changes?', 'Отказаться от несохраненных изменений?'));
}
function select(spec, row=null, draft=null) {
  if(!canLeave()) return;
  editing=null; fromChat=false; returnTo=null;
  dirty=false; active=spec; current=row; render(draft);
  $('kicker').scrollIntoView({block:'start'});
}
function openDraft(values) {
  if(!canLeave()) return false;
  returnTo={spec:active,row:current};
  editing=null; current=null; active=byKind('strategy'); fromChat=true; dirty=true;
  render({title:t('Personal strategy','Личная стратегия'), ...values});
  queueMicrotask(()=>{
    $('kicker').tabIndex=-1;
    $('kicker').focus({preventScroll:true});
    $('kicker').scrollIntoView({block:'start'});
  });
  return true;
}
function editEntry(row){
  editing=row; current=null; dirty=false;
  render(row.values);
  $('kicker').scrollIntoView({block:'start'});
}
function deleteEntry(row){
  const linked=dependents(row);
  if(linked.length){
    report(t('Remove or change the links in these notes first. Nothing was deleted.',
      'Сначала убери или измени ссылки в этих записях. Ничего не удалено.')+'\n'+names(linked));
    return;
  }
  if(!confirm(t('Delete this entry from the workbook? This cannot be undone. Existing downloads and copies will remain.',
      'Удалить запись из тетради? Отменить удаление нельзя. Ранее скачанные файлы и копии останутся.')+'\n'+names([row]))) return;
  records=records.filter(r=>r!==row);
  changed=true; $('search').value='';
  select(active);
  report(t('Entry removed. Save JSON to keep this change. Previous files still contain the old text.',
    'Запись удалена. Сохрани JSON заново. В старых файлах текст остался.'));
}
function render(draft=null) {
  document.documentElement.lang=language;
  set('lang', t('Русский','English'));
  set('from-chat',t('From chat','Из чата'));
  set('load', t('Open JSON','Открыть JSON'));
  set('export', t('Save JSON','Сохранить JSON'));
  set('privacy', t('Offline workbook · Notes stay in this tab until you save a private JSON file. No automatic saving.','Личная тетрадь · Записи живут в этой вкладке. Перед закрытием сохрани JSON в личную папку. Автосохранения нет.'));
  set('footer', t('Personal Strategist · Keep files private. This workbook runs offline. Bring a reviewed excerpt to your chat if you choose.','Personal Strategist · Тетрадь работает без сети. Храни файл у себя. В чат можно передать выбранный фрагмент после проверки.'));
  launch($('launch'),t,make,button,t(...prompts));
  menu(); message('');
  clearSheet();
  $('form').replaceChildren(); $('tools').replaceChildren(); $('output').replaceChildren();
  $('form').hidden=!!current;
  set('kicker',current?current.day+' / '+t(...active.label):t('New entry','Новая запись')+' / '+String(chapters.indexOf(active)+1).padStart(2,'0'));
  set('title',current?current.title:t(...active.label));
  set('lead',current?'':t(...active.hint));
  if(editing) {
    set('kicker',t('Edit entry','Исправление записи')+' · '+editing.id);
    set('lead',t('Saving replaces this entry. Choose New version instead if you want to keep both texts.',
      'Сохранение заменит эту запись. Чтобы оставить оба текста, отмени правку и выбери «Новая версия».'));
  } else if(fromChat){
    set('kicker',t('Draft from chat','Черновик из чата'));
    set('lead',t('Review the fields and remove anything private. This is a new entry. Leave approval unchecked to save a draft.',
      'Проверь поля и убери лишнее. Это новая запись. Чтобы сохранить черновик, оставь подтверждение в конце формы пустым.'));
  }
  if(current) show(current);
  else buildForm(draft);
}
function describeLength(el){
  const count=make('small',undefined,'length');
  count.id=el.id+'-length';
  count.setAttribute('aria-live','polite');
  el.setAttribute('aria-describedby',count.id);
  const update=()=>{
    const n=el.value.length;
    const over=n>maxText;
    const error=over ? t('Too long. Shorten before saving. The full text is still here.',
      'Сократи текст перед сохранением. Весь ввод остался в поле.') : '';
    el.setCustomValidity(error);
    el.setAttribute('aria-invalid',String(over));
    count.classList.toggle('over',over);
    count.textContent=n>0 ? n+' / '+maxText+(over?' · '+error:'') : '';
  };
  el.addEventListener('input',update);
  update();
  return count;
}
function buildForm(draft) {
  const form=$('form');
  if(active.id==='evolution' && new Set(records.filter(r=>r.kind==='strategy' && r.values.approved).map(r=>r.day)).size<2){
    form.append(make('p',t('You need two approved versions with different dates. Keep one today and return when something changes. You can also open a saved workbook above.',
      'Нужны две подтвержденные стратегии с разными датами. Сохрани первую сейчас и вернись, когда появятся перемены. Если есть сохраненная тетрадь, открой ее выше.')),
      button(t('Go to Personal strategy','Перейти к личной стратегии'),()=>select(byKind('strategy')),'primary'));
    return;
  }
  for(const [key,label,type,required] of allFields(active)){
    const box=make('div',undefined,'field'+(type==='check'?' check':''));
    const cap=make('label',t(...label)+(required?' *':''));
    cap.htmlFor='field-'+key;
    let items=Array.isArray(type)?type:null;
    if(typeof type==='string' && type.startsWith('ref:')){
      items=earlierForForm().filter(r=>r.kind===type.slice(4)
        && (key!=='original'||!r.values.original)
        && ((r.kind!=='strategy'||r.values.approved) && (r.kind!=='episode'||r.values.review) || editing?.values[key]===r.id)).map(r=>[r.id,r.id+' · '+r.day+' · '+r.title,r.id+' · '+r.day+' · '+r.title]);
    }
    // Single-line HTML inputs silently remove line breaks from pasted text.
    const freeText=type==='text' || type==='line';
    const el=make(items?'select':freeText?'textarea':'input');
    if(items) {
      el.add(new Option(items.length?t('Choose…','Выбери…'):t('No matching notes yet','Сначала добавь запись'), ''));
      for(const [value,en,ru] of items) el.add(new Option(t(en,ru),value));
      const full=make('small');
      const explain=()=>{full.textContent=el.value && el.selectedOptions[0].text.length>25 ? el.selectedOptions[0].text:'';};
      el.addEventListener('change',explain);
      box.append(cap,el,full); queueMicrotask(explain);
    } else if(type==='check') el.type='checkbox';
    else if(type==='date') el.type='date';
    else el.rows=type==='text'?3:1;
    if(active.id==='future' && ['available','hours'].includes(key)) el.inputMode='decimal';
    el.required=!!required; el.id=cap.htmlFor; el.name=key;
    if(type==='check') el.checked=!!draft?.[key];
    else el.value=draft?.[key]??(key==='day'?today():'');
    if(type==='check') {
      cap.replaceChildren(el,make('span',cap.textContent)); box.append(cap);
    } else if(!items) {
      box.append(cap,el);
      if(freeText) box.append(describeLength(el));
    }
    form.append(box);
  }
  if(fromChat && !draft?.expanded){
    const omitted=active.fields.filter(([key])=>key!=='approved' && !draft?.[key])
      .map(([key])=>form.elements.namedItem(key).closest('.field'));
    const reveal=()=>{
      for(const box of omitted) box.hidden=false;
      more.remove();
    };
    const more=button(t('Show remaining fields','Показать остальные поля')+' · '+omitted.length,reveal);
    more.id='show-fields';
    const approval=form.elements.namedItem('approved');
    if(omitted.length && !approval.checked){
      for(const box of omitted) box.hidden=true;
      approval.closest('.field').before(more);
      approval.addEventListener('change',reveal,{once:true});
    }
  }
  if(active.id==='decision'){
    const original=form.elements.namedItem('original');
    const switchMode=()=>{
      const revisiting=!!original.value;
      for(const [key] of active.fields){
        if(key==='original') continue;
        const el=form.elements.namedItem(key);
        const off=['actual','lesson'].includes(key)!==revisiting;
        el.closest('.field').hidden=off;
        el.disabled=off;
      }
      if(revisiting) set('lead',t('Record what happened. Your original expectations stay intact.',
        'Запиши, что произошло. Прежние ожидания сохранятся в исходной записи.'));
      else set('lead',t(...active.hint));
    };
    let last=original.value, actualFor=draft?.actualFor||last;
    original.dataset.actualFor=actualFor;
    original.addEventListener('change',()=>{
      const target=original.value;
      const field=key=>form.elements.namedItem(key);
      if(target && actualFor && actualFor!==target){
        if(['actual','lesson','title'].some(k=>field(k).value.trim()) &&
            !confirm(t('Clear the title, outcome and lesson to review a different decision?',
              'Очистить название, результат и урок, чтобы выбрать другое решение?'))){
          original.value=last;
          original.closest('.field').querySelector('small').textContent=last?original.selectedOptions[0].text:'';
          return;
        }
        field('actual').value=''; field('lesson').value='';
        field('title').value=records.find(r=>r.id===target).title;
        for(const key of ['actual','lesson','title']) field(key).dispatchEvent(new Event('input'));
      }
      if(target) actualFor=target;
      original.dataset.actualFor=actualFor; last=target;
      switchMode();
    });
    switchMode();
  }
  const submit=make('button',editing?t('Save changes','Сохранить изменения'):t('Add to workbook','Добавить в тетрадь'),'primary');
  submit.type='submit';
  const actions=make('div',undefined,'actions'); actions.append(submit);
  if(editing || fromChat){
    const cancel=button(t('Cancel','Отмена'),()=>{
      if(editing) select(active,editing);
      else select(returnTo.spec,returnTo.row);
    });
    cancel.id='cancel-edit';
    actions.append(cancel);
  }
  form.append(make('small',t('* Required. Add only what you want in your private file.','* Обязательные поля. Записывай только то, что хочешь сохранить у себя.')),actions);
}
function show(r) {
  const root=$('output'), earlier=records.slice(0,records.indexOf(r));
  if(active.documents && r.values.approved) strategyMap(root,r.values,earlier,t,make);
  const sections=active.analyze(r.values,earlier,t);
  const lines=['# '+r.title, r.day+' · '+t(...active.label)];
  for(const [heading,body] of sections){
    if(!body) continue;
    root.append(make('h2',heading),make('p',body));
    lines.push('## '+heading,body);
  }
  if(active.visual) active.visual(root,r.values,earlier,t,make);
  const details=make('details');
  details.append(make('summary',t('Original entry','Исходная запись')));
  for (const [key,label,type] of active.fields) {
    let val=r.values[key];
    if(type==='check') val=val?t('Yes','Да'):t('No','Нет');
    if(!val) continue;
    if(Array.isArray(type)) val=t(...type.find(x=>x[0]===val).slice(1));
    if(typeof type==='string' && type.startsWith('ref:')) val=earlier.find(x=>x.id===val)?.title;
    details.append(make('h3',t(...label)),make('p',val));
  }
  root.append(details);
  const actions=$('tools');
  const next={...r.values,day:today()};
  if(active.id==='strategy' && r.values.approved) next.previous=r.id;
  for(const [key,,type] of active.fields) if(type==='check') next[key]=false;
  actions.append(
    button(t('New version','Новая версия'),()=>select(active,null,next),'primary'),
    button(t('Save result as text','Результат в TXT'),()=>download('result-'+r.id+'.txt',new Blob([lines.join('\n\n')],{type:'text/plain;charset=UTF-8'}))),
    button(t('Print / PDF','Печать / PDF'),()=>window.print()),
    button(t('New entry','Новая запись'),()=>select(active)));
  if(active.documents && r.values.approved) {
    const docs=active.documents(r.values,t);
    const files=['book','principles','strategy'];
    const group=make('div',undefined,'actions documents');
    for(const [i,[name,body]] of docs.entries()){
      const text=[name,body].join('\n\n');
      group.append(button(name+' · TXT',()=>download(files[i]+'-'+r.id+'.txt',
        new Blob([text],{type:'text/plain;charset=UTF-8'}))));
    }
    group.append(button(t('Print strategy sheet','Распечатать лист стратегии'),()=>{
      clearSheet();
      const sheet=make('article');
      sheet.id='sheet';
      sheet.append(make('small','Personal Strategist · '+r.day),make('h1',docs[2][0]),make('p',docs[2][1]));
      document.body.classList.add('sheet-only');
      document.body.append(sheet);
      window.print();
    }));
    actions.prepend(group);
    const old=earlier.find(item=>item.id===r.values.previous && item.kind==='strategy' && item.values.approved);
    if(old && old.day<r.day){
      actions.append(button(t('Compare these versions','Сравнить эти версии'),()=>{
        select(byKind('evolution'),null,{day:today(),title:r.title,before:old.id,after:r.id});
      },'compare'));
    }
  }
  if(r.kind==='review'){
    actions.append(button(t('Start another review','Начать новый обзор'),()=>{
      select(active,null,{day:today(),title:r.title,cadence:r.values.cadence,strategy:r.values.strategy});
    },'another-review'));
  }
  if(r.kind==='decision' && !r.values.original){
    actions.append(button(t('Record outcome','Записать результат'),()=>{
      select(active,null,{day:today(),title:r.title,original:r.id});
    },'outcome'));
  }
  if(active.actions) active.actions(actions,r,earlier,t,button,download);
  const manage=make('div',undefined,'actions manage');
  const edit=button(t('Edit','Исправить'),()=>editEntry(r));
  const remove=button(t('Delete','Удалить'),()=>deleteEntry(r),'danger');
  edit.id='edit'; remove.id='delete';
  manage.append(edit);
  // A whole book or an unapproved strategy is too broad for one checkbox.
  const excerpts=r.kind==='strategy' ? active.fields
    .filter(([, ,type])=>['line','text','date'].includes(type))
    .map(([key,label])=>[t(...label),r.values[key]]) : sections;
  const label=r.kind!=='strategy'?t(...active.label):r.values.approved?
    t('Confirmed strategy','Подтвержденная стратегия'):t('Draft, not approved','Неподтвержденный черновик');
  offerExcerpt(manage,excerpts,label);
  manage.append(remove);
  actions.append(manage);
  const links=make('div',undefined,'actions related');
  for(const other of records){
    if(other.kind==='strategy' && !other.values.approved) continue;
    if(other.kind==='episode' && !other.values.review) continue;
    if(!refers(r,other) && !refers(other,r)) continue;
    const label=t(...byKind(other.kind).label)+' · '+other.day+' · '+other.title;
    const link=button(label,()=>select(byKind(other.kind),other));
    link.dataset.ref=other.id;
    links.append(link);
  }
  if(links.childElementCount){
    links.prepend(make('h3',t('Linked notes','Связанные записи')));
    actions.append(links);
  }
}
$('form').oninput=event=>{
  dirty=true;
  message('');
  if(editing && active.id==='strategy' && event.target.name!=='approved'){
    const approval=$('field-approved');
    if(approval.checked){
      approval.checked=false;
      $('lead').textContent=t('Text changed. Confirm it again below or save a draft.',
        'Текст изменен. Подтверди его заново в конце формы или сохрани черновик.');
    }
  }
};
$('form').onkeydown=e=>{
  if(e.key==='Enter' && !e.isComposing && e.target.tagName==='INPUT') e.preventDefault();
};
$('form').onsubmit=e=>{
  e.preventDefault();
  if(e.submitter?.type!=='submit' || current) return;
  const values=valuesOf($('form'));
  try { check(active,values,earlierForForm()); }
  catch(error){report(error.message||t('Check the fields.','Проверь заполнение полей.'));return;}
  if([...$('form').elements].some(el=>el.disabled && el.value.trim())
     && !confirm(t('This will discard text in the hidden fields of the other mode. Continue?',
       'В скрытых полях другого режима есть текст. Продолжить без его сохранения?'))) return;
  const id=editing?.id || 'r'+(records.reduce((n,r)=>Math.max(n,+r.id.slice(1)),0)+1);
  const row={id,kind:active.id,values,day:values.day,title:values.title};
  const proposed=editing?records.map(r=>r===editing?row:r):[...records,row];
  if(proposed.length>1000 || id.length>8 || new Blob([archive(proposed)]).size>limit){
    report(t('The workbook is full. Keep this draft open and download the saved entries below, or shorten the entry.',
      'В тетради нет места. Можно сократить запись или оставить черновик открытым и скачать сохраненные записи.'));
    $('status').append(button(t('Download without draft','Скачать без черновика'),downloadArchive));
    return;
  }
  if(editing){
    const linked=dependents(editing);
    // Revalidate downstream analyses against the proposed history, without
    // mutating any entry or substituting an unrelated version.
    for(const dependent of linked){
      try{
        if(row.kind==='strategy' && editing.values.approved && !values.approved) throw Error();
        if(row.kind==='episode' && editing.values.review && !values.review) throw Error();
        check(byKind(dependent.kind),dependent.values,proposed.slice(0,proposed.indexOf(dependent)));
      } catch {
        report(t('This change would invalidate a linked note. Cancel and use New version, or change the link first.',
          'Изменение нарушит связь с другой записью. Отмени правку и создай новую версию или сначала измени ссылку.')+'\n'+names([dependent]));
        return;
      }
    }
    if(linked.length && !confirm(t('Replace the original? These notes will use the corrected text. For a change over time, cancel and use New version.',
       'Заменить исходную запись? Ниже перечислены записи, в которых изменится результат. Для сравнения во времени отмени правку и создай новую версию.')+'\n'+names(linked))) return;
  }
  records=proposed;
  $('search').value=''; changed=true; dirty=false;
  select(active,row);
};
$('export').onclick=()=>{
  if(dirty) {report(t('Save or cancel the draft first.','Сначала сохрани или отмени черновик.'));return;}
  downloadArchive();
};
function downloadArchive(){
  download('strategy-'+today()+'.json',new Blob([archive(records)],{type:'application/json'}));
  report(t('Check your downloads. Keep this unencrypted file private. ','Проверь загрузки. Храни этот незашифрованный файл в личном месте. '));
  if(changed) $('status').append(button(t('I have the file','Файл у меня'),()=>{
    changed=false;
    message(t('Download confirmed.','Сохранение подтверждено.'));
  }));
}
$('load').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const file=e.target.files[0]; e.target.value=''; if(!file) return;
  try{
    if(file.size>limit) throw Error();
    const data=JSON.parse(await file.text());
    if(data?.format==='PS-DRAFT-1'){
      report(t('Use From chat for this draft. Your workbook is unchanged.',
        'Открой черновик через «Из чата». Тетрадь не изменилась.'));
      return;
    }
    const imported=readArchive(data);
    if((records.length||dirty||changed) && !confirm(t('Replace this tab with the selected file?', 'Заменить данные вкладки содержимым выбранного файла?')))return;
    editing=null; fromChat=false; returnTo=null; $('search').value=''; records=imported; current=records.at(-1)||null; active=current?byKind(current.kind):chapters[0];
    changed=false; dirty=false; render();
  } catch {
    message(t('File not loaded. Check the format and workbook version. Current data is unchanged.','Файл не открыт. Проверь формат и версию тетради. Текущие записи сохранены во вкладке.'));
  }
};
$('lang').onclick=()=>{
  const draft=current || !$('field-day') ? null : valuesOf($('form'),true);
  if(draft && fromChat) draft.expanded=!$('show-fields');
  if(draft && active.id==='decision') draft.actualFor=$('field-original').dataset.actualFor;
  language=t('ru','en'); render(draft);
};
function clearSheet(){
  document.body.classList.remove('sheet-only');
  $('sheet')?.remove();
}
window.addEventListener('afterprint',clearSheet);
window.addEventListener('beforeunload',event=>{
  if(changed || dirty){event.preventDefault();event.returnValue='';}
});
setupExchange();
render();
