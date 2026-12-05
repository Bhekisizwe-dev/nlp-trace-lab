/* Presentation and learner actions. Markup is escaped at dynamic text boundaries. */
(() => {
  const $=(selector,root=document)=>root.querySelector(selector);
  const page=$('#main'), status=$('#save-state');
  const html=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const byId=id=>Curriculum.find(t=>t.id===id);
  const title=id=>byId(id)?.title||'Mixed topics';
  const date=time=>time?new Intl.DateTimeFormat('en-ZA',{dateStyle:'medium',timeZone:'Africa/Johannesburg'}).format(time):'—';
  const percent=n=>n===null?'No evidence':Math.round(100*n)+'%';
  const names={foundation:'Foundation',guided:'Guided',independent:'Independent',transfer:'Transfer',advanced:'Advanced',exam:'Assessment',mixed:'Mixed practice',review:'Retrieval'};
  const link=(href,label,style='')=>'<a class="btn '+style+'" href="#'+href+'">'+label+'</a>';
  const action=(name,label,style='',data='')=>'<button type="button" class="'+style+'" data-action="'+name+'" '+data+'>'+label+'</button>';
  const go=(topic,mode,label=names[mode],style='')=>action('start',label,style,'data-topic="'+topic+'" data-mode="'+mode+'"');
  const option=(value,label=value)=>'<option value="'+html(value)+'">'+html(label)+'</option>';
  const tag=value=>'<span class="label">'+html(value)+'</span>';
  const crumb=(href,text,current)=>'<p class="crumb"><a href="#'+href+'">'+text+'</a> / '+html(current)+'</p>';
  const grid=blocks=>'<div class="grid">'+blocks.join('')+'</div>';
  const captionTable=(headers,rows,caption='',isReference=false)=>'<div class="table-scroll"><table class="data-table'+(isReference?' reference':'')+'">'+
    (caption?'<caption>'+html(caption)+'</caption>':'')+'<thead><tr>'+headers.map(h=>'<th scope="col">'+html(h)+'</th>').join('')+
    '</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((x,i)=>i===0?'<th scope="row">'+html(x)+'</th>':'<td>'+html(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  const reference=q=>q.reference?captionTable(q.reference.heads,q.reference.rows,'Question data',true):'';
  let db=Progress.fresh(), flash=null, summary=null, dedicated=false, questionSize='', questionOpen=true, notice='';
  let filters={search:'',outcome:'all',mastery:'all',activity:'all'};
  const scratchDemo = new URLSearchParams(location.search).get('demo')==='1';
  let storage=true, recovery=false;
  try {
    if(!scratchDemo) {
    const raw=localStorage.getItem(Progress.KEY);
    if(raw) db=Progress.validate(JSON.parse(raw));
    else {
      const prior=localStorage.getItem(Progress.LEGACY);
      if(prior) db.legacy=Progress.legacy(JSON.parse(prior));
    }
    }
  } catch {recovery=true;notice='An existing save could not be read. Restore a valid backup or confirm reset to resume saving.';}
  function save() {
    if(!scratchDemo&&!recovery) try {localStorage.setItem(Progress.KEY,JSON.stringify(db));storage=true;} catch {storage=false;}
    status.textContent=scratchDemo?'Demo · session only':recovery?'Recovery mode · original save preserved':storage?'Progress stays in this browser':'Storage unavailable · export to retain progress';
    document.documentElement.dataset.theme=db.theme;
  }
  function route() {
    const raw=location.hash.replace(/^#/,'');
    if(raw==='main') return ['home'];
    if(!raw && db.session) return ['exercise'];
    return (raw||'home').split('/');
  }
  const navigate=path=>location.hash==='#'+path?render():location.hash=path;
  const current=()=>{const q=db.session.items[db.session.index];return Engine.generate(q.topic,q.mode,q.seed);};
  const recent=t=>{db.recent=[t,...db.recent.filter(x=>x!==t)].slice(0,11);save();};
  const activeLevel=t=>Progress.mastery(db,t.id);
  const readout=t=>{const m=activeLevel(t);return 'L'+m.level+' '+(m.review?'· Review due':Progress.LEVELS[m.level]);};

  function home() {
    const rec=Progress.recommend(db), last=db.attempts.at(-1);
    const proficient=Curriculum.filter(t=>activeLevel(t).level>=3).length;
    const due=Curriculum.filter(t=>activeLevel(t).review).length;
    return '<div class="hero"><section class="hero-main"><p class="eyebrow">Natural language processing practice</p>'+
      '<h1>Work through the reasoning.</h1><p>Learn to trace automata, calculate language-model probabilities and derive parses. Start with a worked example and build up to independent practice.</p>'+
      '<div class="actions">'+(db.session?link('exercise','Resume exercise','primary'):link('topic/'+rec.topic,'Continue learning','primary'))+
      link('curriculum','Explore the curriculum')+link('academy','Learn from scratch')+'</div></section>'+
      '<section class="workbench"><p class="eyebrow">Next study session</p><h2>'+html(title(rec.topic))+'</h2><p>'+html(rec.why)+'</p>'+
      (db.session?link('exercise','Resume saved question'):go(rec.topic,rec.mode,rec.mode==='review'?'Start retrieval':'Quick practice'))+
      '<hr><p>'+proficient+' of '+Curriculum.length+' topics independently proficient · '+due+' due for retrieval</p>'+
      (last?'<p class="note">Latest attempt · '+html(title(last.topic))+' · '+percent(Progress.score(last))+'</p>':'<p class="note">No attempts recorded in this profile.</p>')+'</section></div>'+
      '<section><h2>Choose a study mode</h2>'+grid([
        tile('Foundation Academy','Open introductions and fresh beginner exercises.','academy'),
        tile('Guided and independent practice','Choose a topic and the level of support.','curriculum'),
        tile('Flashcards','Recall definitions, notation and short applications.','cards'),
        tile('Assessments','Timed or untimed sets with original questions.','exam'),
        tile('Mistake review','Revisit weak topics and see first-attempt evidence.','progress'),
        tile('Mixed-topic practice','Alternate between objective exercises.','exam')
      ])+'</section>';
  }
  const tile=(heading,desc,path)=>'<article class="tile"><div><h3><a href="#'+path+'">'+html(heading)+'</a></h3><p class="note">'+html(desc)+'</p></div></article>';
  function listings(academy) {
    const picked=Curriculum.filter(t=>{
      const search=filters.search.trim().toLowerCase();
      return (!search||[t.title,t.id,...t.terms.flat()].join(' ').toLowerCase().includes(search))
        &&(filters.outcome==='all'||Number(filters.outcome)===t.outcome)
        &&(filters.mastery==='all'||Number(filters.mastery)===activeLevel(t).level)
        &&(filters.activity==='all'||filters.activity==='foundation'||filters.activity==='practical'&&t.id!=='explain'||filters.activity==='rubric'&&t.id==='explain');
    });
    return picked.length?grid(picked.map(t=>'<article class="tile"><div><p>'+tag('O'+t.outcome)+' '+tag(readout(t))+'</p><h2><a href="#topic/'+t.id+'">'+html(t.title)+'</a></h2><p class="note">'+html(t.concept)+'</p></div>'+
      '<div class="actions">'+(academy?go(t.id,'foundation','Try foundation'):link('topic/'+t.id,'Open topic','plain'))+'</div></article>')):
      '<p class="empty">No topics match those filters.</p>';
  }
  function curriculum(academy=false) {
    return '<h1>'+(academy?'Foundation Academy':'Curriculum explorer')+'</h1><p class="readable">'+(academy?
      'Every introduction and beginner exercise is open. Follow prerequisites when you want a suggested study order.':
      'Eleven modules cover representative skills across the seven verified outcomes. Topic pages identify where assessed skills still need practice.')+'</p>'+
      '<div class="actions">'+link(academy?'curriculum':'academy',academy?'Curriculum explorer':'Foundation Academy')+'</div>'+
      '<details class="paper"><summary>Prerequisite map</summary>'+captionTable(['Topic','Recommended before advanced practice'],
        Curriculum.map(t=>[t.title,t.deps.map(title).join(' · ')||'Start here']),'Topic dependencies')+
      '<div class="actions">'+Curriculum.map(t=>link('topic/'+t.id,title(t.id),'plain')).join('')+'</div></details>'+
      (db.recent.length?'<p class="note">Recently visited · '+db.recent.slice(0,4).map(t=>'<a href="#topic/'+t+'">'+html(title(t))+'</a>').join(' · ')+'</p>':'')+
      '<div class="filters"><div><label for="find">Search topics or terms</label><input id="find" type="search" data-filter="search" value="'+html(filters.search)+'"></div>'+
      '<div><label for="outcome">Outcome</label><select id="outcome" data-filter="outcome">'+option('all','All outcomes')+[1,2,3,4,5,6,7].map(o=>option(o,'Outcome '+o)).join('')+'</select></div>'+
      '<div><label for="mastery">Mastery</label><select id="mastery" data-filter="mastery">'+option('all','All levels')+Progress.LEVELS.map((l,i)=>option(i,'L'+i+' '+l)).join('')+'</select></div>'+
      '<div><label for="activity">Activity</label><select id="activity" data-filter="activity">'+option('all','Every activity')+option('foundation','Foundation')+option('practical','Objective practice')+option('rubric','Self-marked writing')+'</select></div></div>'+
      '<div id="topic-results" aria-live="polite">'+listings(academy)+'</div>';
  }
  function topic(t) {
    const example=Engine.generate(t.id,'foundation','model-v2'), m=activeLevel(t);
    const missing=t.deps.filter(id=>activeLevel(byId(id)).level<3);
    return crumb('curriculum','Curriculum',t.title)+'<p class="eyebrow">Outcome '+t.outcome+' / '+html(readout(t))+'</p><h1>'+html(t.title)+'</h1>'+
      '<p class="readable">'+html(t.concept)+' '+html(t.why)+'</p>'+
      '<div class="actions">'+go(t.id,'foundation','Try a beginner exercise','primary')+go(t.id,'guided')+go(t.id,'independent')+
      link('cards/'+t.id,'Topic flashcards','plain')+'</div>'+
      '<div class="split-lesson"><section class="paper"><h2>Worked example</h2><p>'+html(example.prompt)+'</p>'+reference(example)+
      (example.model?'<p>'+html(example.model)+'</p>':'<ol class="dense">'+example.fields.map(f=>'<li><b>'+html(f.label)+' · '+html(typeof f.answer==='number'?Number(f.answer.toFixed(6)):f.answer)+'</b><br>'+html(f.explanation)+'</li>').join('')+'</ol>')+
      '</section><section class="paper"><h2>Notation and terms</h2><p>'+html(t.notation)+'</p><dl>'+
      t.terms.map(([word,meaning])=>'<dt><b>'+html(word)+'</b></dt><dd>'+html(meaning)+'</dd>').join('')+'</dl><p>'+html(t.rule)+'</p></section></div>'+
      '<section class="paper"><h2>Progression</h2><p>Foundation starts with notation. Guided practice builds procedural fluency. Independent and transfer tasks introduce unfamiliar inputs. Timed advanced work contributes to delayed transfer evidence.</p>'+
      (t.deps.length?'<p>Recommended prerequisites · '+t.deps.map(d=>'<a href="#topic/'+d+'">'+html(title(d))+'</a> '+tag(readout(byId(d)))).join(' · ')+'</p>':'<p>This topic has no recommended prerequisites.</p>')+
      (!Progress.readyFor(db,t)?'<p class="note">Advanced practice is recommended after this topic and its prerequisites reach Level 3.'+
        (missing.length?' Build proficiency in '+html(missing.map(title).join(', '))+'.':'')+'</p>':'<p>Advanced practice is recommended now.</p>')+
      '<div class="actions">'+go(t.id,'transfer')+go(t.id,'advanced',Progress.readyFor(db,t)?'Advanced practice':'Challenge / override')+go(t.id,'review',m.review?'Start due retrieval':'Fresh retrieval')+'</div>'+
      '<p class="note">'+html(t.source)+'. '+html(t.gap)+'</p></section>';
  }
  function launch(topicId,kind,seconds=0,examTopics=[]) {
    if(db.session&&!confirm('Replace your unfinished exercise? First submissions already scored will stay in your history.'))return;
    const t=byId(topicId);
    const gated=t&&kind==='advanced'&&!Progress.readyFor(db,t);
    if(gated&&!confirm('This challenge is ahead of the recommended progression. Continue anyway?'))return;
    let items;
    if(kind==='exam'||kind==='mixed'){
      items=[];
      examTopics.forEach((id,i)=>{
        const pending=items.map(x=>({topic:x.topic,fingerprint:Engine.generate(x.topic,x.mode,x.seed).fingerprint}));
        items.push(Progress.freshItem({...db,attempts:[...db.attempts,...pending]},id,id==='explain'?'transfer':i===0?'independent':'advanced'));
      });
    }else{
      const m=activeLevel(t);
      const mode=kind==='review'?(m.last&&Progress.score(m.last)<.6?'guided':m.level>=3?'transfer':'independent'):kind;
      items=[Progress.freshItem(db,topicId,mode)];
      if(kind==='review'&&mode==='transfer')seconds=180;
    }
    const started=Date.now();
    db.session={kind,items,index:0,draft:{},hints:0,revealed:false,result:null,started,deadline:seconds?started+seconds*1000:null,override:Boolean(gated)};
    summary=null;questionOpen=true;notice='';save();navigate('exercise');
  }
  function openHint(q,s) {
    if(!s.hints)return '';
    const first=s.result?.first??Math.max(0,Engine.grade(q,s.draft).indexOf(false));
    const field=q.fields[first], t=byId(q.topic);
    if(s.hints===1)return 'Start with '+(field?field.label.toLowerCase():'the procedure you need to describe')+'. Use the question data in order.';
    if(s.hints===2)return t.rule;
    if(s.hints===3)return field?field.explanation:q.rubric.join('. ')+'.';
    return q.model||q.fields.map(x=>x.label+' → '+(typeof x.answer==='number'?Number(x.answer.toFixed(7)):x.answer)).join(' · ');
  }
  function exercise() {
    const s=db.session;
    if(!s) return '<h1>Practice workspace</h1><p>No exercise is in progress.</p>'+link('curriculum','Choose a topic','primary');
    const q=current(), t=byId(q.topic), rubric=Boolean(q.rubric), timed=s.deadline!==null;
    const shown=q.fields.map((field,i)=>'<div class="field"><label for="a'+i+'">'+html(field.label)+'</label><input id="a'+i+'" data-field="'+i+'" maxlength="220" autocomplete="off" spellcheck="false" value="'+html(s.draft[i])+'"'+
      (s.result?.first===i&&!s.result.right?' aria-invalid="true"':'')+'></div>').join('');
    const feedback=s.result?(s.result.right?'Answer verified. '+(rubric?'Self-mark recorded.':q.fields.at(-1).explanation):
      'First step to repair · '+(rubric?'apply the rubric to your paragraph.':q.fields[s.result.first]?.label+'. '+q.fields[s.result.first]?.explanation)):'';
    return crumb('topic/'+q.topic,t.title,names[s.kind])+'<div class="examhead">'+tag('Question '+(s.index+1)+' / '+s.items.length)+' '+tag(names[q.mode])+
      (s.override?tag('Challenge override'):'')+action('focus',dedicated?'Exit focus mode':'Focus mode','plain')+
      (timed?'<span id="timer" class="timer" aria-label="Time remaining"></span>':'')+'</div>'+
      '<div class="exercise '+questionSize+'"><details class="question paper" id="question" '+(questionOpen?'open':'')+'><summary>Question &amp; reference</summary>'+
      '<p id="question-text">'+html(q.prompt)+'</p>'+reference(q)+'<p class="note">'+html(t.notation)+'</p>'+
      (q.mode==='guided'?'<p class="callout">'+html(t.rule)+'</p>':'')+
      '<div class="actions desktop-size"><button type="button" class="plain" data-action="width">Change panel width</button></div></details>'+
      '<section class="paper"><h1>'+html(t.title)+'</h1>'+
      '<form id="answer"><div class="fields">'+(rubric?
        '<div class="field"><label for="paragraph">Your paragraph</label><textarea id="paragraph" data-field="paragraph" maxlength="5000">'+html(s.draft.paragraph)+'</textarea></div>'+
        (s.revealed?'<div class="callout" id="model-rubric">'+html(q.model)+'</div><label for="rubric">Criteria met out of '+q.rubric.length+'</label><ol class="dense">'+q.rubric.map(x=>'<li>'+html(x)+'</li>').join('')+'</ol>'+
        '<select id="rubric" data-field="rubric">'+option('','Choose…')+[0,1,2,3,4].map(i=>option(i)).join('')+'</select>':''):shown)+'</div>'+
      '<p class="callout '+(s.result&&!s.result.right?'error':'')+'" id="feedback" role="status" tabindex="-1">'+html(feedback)+'</p>'+
      '<p class="callout" id="hint" role="status" tabindex="-1">'+html(openHint(q,s))+'</p>'+
      '<div class="actions">'+(rubric&&!s.revealed?action('rubric','Compare with model','primary'):
        '<button type="submit" class="primary">'+(rubric?'Record self-mark':s.result?'Check retry':'Check answer')+'</button>')+
      (!rubric&&(!timed||s.result)&&s.hints<4?action('hint','Hint '+(s.hints+1)+' / 4'):'')+
      (s.result?action('next',s.index+1<s.items.length?'Next question':'Finish and review'):'')+
      action('pause','Pause','plain')+(s.items.length===1?action('regenerate','Generate new exercise','plain'):'')+
      '</div></form></section></div>';
  }
  function beginFlash() {
    const topic=$('#deck').value, filter=$('#card-filter').value;
    flash={topic,filter,items:Cards.queue(db,topic,filter),index:0,reveal:false,draft:'',summary:[0,0,0]};
    render();
  }
  function flashcards(topicId='all') {
    if(flash){
      const c=flash.items[flash.index];
      if(!c)return '<h1>Flashcard session</h1><p>'+ (flash.items.length?'Forgot '+flash.summary[0]+' · Difficult '+flash.summary[1]+' · Recalled '+flash.summary[2]:'This deck has no matching cards.')+
        '</p>'+action('card-exit','Choose another deck','primary');
      return crumb('cards','Flashcards',title(c.topic))+'<h1>Recall before revealing</h1><section class="paper readable"><p class="eyebrow">'+html(c.format)+' / '+(flash.index+1)+' of '+flash.items.length+'</p>'+
        '<p>'+html(c.prompt)+'</p>'+(c.typed?'<label for="recall">Your term</label><input id="recall" maxlength="100" value="'+html(flash.draft)+'">':'')+
        (flash.reveal?'<p class="callout" id="card-answer" tabindex="-1">'+html(c.answer)+
          (c.typed&&flash.draft.trim()?' · '+(Engine.check({type:'text',answer:c.answer},flash.draft)?'Exact term matched':'Compare your recall with the suggested term.'):'')+
          '</p><label><input id="card-star" type="checkbox" '+((flash.star??db.cards[c.id]?.star)?'checked':'')+'> Bookmark card</label><div class="actions">'+
          ['Forgot','Difficult','Recalled'].map((x,i)=>action('rate',x,i===2?'primary':'','data-rating="'+(i+1)+'"')).join('')+'</div>':
          '<div class="actions">'+action('reveal','Reveal answer','primary')+'</div>')+
        '<div class="actions">'+action('card-exit','End session','plain')+'</div></section>';
    }
    return '<h1>Flashcards</h1><p>Practise terminology, notation and miniature reasoning tasks. Rate yourself after checking each answer.</p>'+
      '<section class="paper readable"><label for="deck">Deck</label><select id="deck">'+option('all','Mixed topics')+Curriculum.map(t=>option(t.id,t.title)).join('')+
      '</select><label for="card-filter">Selection</label><select id="card-filter">'+option('due','Due and new')+option('all','All cards / random')+option('star','Bookmarked')+'</select>'+
      '<div class="actions">'+action('card-begin','Start flashcards','primary')+link('glossary','Search glossary')+'</div></section>';
  }
  function gloss(query='') {
    const term=query.toLowerCase();
    return Curriculum.flatMap(t=>t.terms.map(([w,d])=>[w,d,t.title])).filter(row=>row.join(' ').toLowerCase().includes(term))
      .map(([w,d,t])=>'<article class="paper"><h2>'+html(w)+'</h2><p>'+html(d)+'</p><p class="note">'+html(t)+'</p></article>').join('')||
      '<p class="empty">No matching terms.</p>';
  }
  function exam(){
    return '<h1>Assessments</h1><p class="readable">Original exam-style practice. The latest official exam format is unavailable. Choose a topic or mix several techniques, and work independently before checking.</p>'+
      '<form id="assessment" class="paper readable"><label for="assess-topic">Coverage</label><select id="assess-topic">'+option('all','Mixed topics')+Curriculum.map(t=>option(t.id,t.title)).join('')+
      '</select><label for="assess-time">Time limit</label><select id="assess-time">'+option('0','Untimed')+option('360','Six minutes')+option('540','Nine minutes')+
      '</select><p class="note">Three questions. Same-topic sets stay on the selected topic. Timed clocks continue if you leave the page.</p><button class="primary" type="submit">Start assessment</button></form>';
  }
  const avg=list=>list.length?list.reduce((s,x)=>s+x.correct,0)/list.reduce((s,x)=>s+x.total,0):null;
  function analytics() {
    const independent=db.attempts.filter(Progress.independent), objective=db.attempts.filter(x=>!x.self), terms=Object.values(db.cards);
    const outcomeRows=[1,2,3,4,5,6,7].map(o=>{const modules=Curriculum.filter(t=>t.outcome===o);
      return ['Outcome '+o,modules.length,modules.filter(t=>activeLevel(t).level>=3).length,modules.filter(t=>activeLevel(t).level>=4).length];});
    const review=Curriculum.filter(t=>activeLevel(t).review||activeLevel(t).last?.first!==null&&activeLevel(t).last?.first!==undefined);
    const errors=Object.entries(objective.filter(x=>x.first!==null).reduce((acc,x)=>{const label=title(x.topic)+' · field '+(x.first+1);acc[label]=(acc[label]||0)+1;return acc;},{}))
      .sort((a,b)=>b[1]-a[1]).slice(0,8);
    const levels=Curriculum.map(t=>[t.title,readout(t),activeLevel(t).attempts.length,date(activeLevel(t).due)]);
    return '<h1>Progress and evidence</h1><p class="readable">Activity counts report participation. Mastery requires increasingly demanding evidence. Readiness remains incomplete wherever delayed transfer or independently marked explanations are missing.</p>'+
      grid([metric(percent(avg(objective)),'Objective first-attempt accuracy'),metric(percent(avg(independent)),'Independent first-attempt accuracy'),
        metric(objective.length?percent(objective.filter(x=>x.hints>0).length/objective.length):'No evidence','Objective attempts assisted before checking'),
        metric(terms.length+' / '+Cards.all().length,'Cards with recorded ratings'),
        metric(terms.filter(x=>x.rating===3&&x.streak>=2).length,'Cards recalled on at least two reviews'),
        metric(Curriculum.filter(t=>activeLevel(t).level>=4).length+' / '+Curriculum.length,'Topics with delayed timed transfer')])+
      '<section class="paper"><h2>Outcome evidence</h2>'+captionTable(['Outcome','Topics represented','Proficient topics','Delayed transfer topics'],outcomeRows)+
      '<p class="note">Outcome 7 is self-marked. Use a human review for independent writing evidence. Coverage means the release has at least one representative exercise for each outcome.</p></section>'+
      '<section class="paper"><h2>Topic mastery and due dates</h2>'+captionTable(['Topic','Status','Attempts','Next retrieval'],levels)+
      '<p class="note">Level 3 requires ≥80% on first-pass unfamiliar independent work. Level 4 also requires a distinct, on-time transfer or advanced result at least three days later.</p></section>'+
      '<section class="paper"><h2>Review mistakes</h2>'+(review.length?'<div class="actions">'+review.map(t=>go(t.id,'review','Review '+t.title)).join('')+'</div>':'<p>First errors and due topics will appear here.</p>')+
      (errors.length?captionTable(['First error location','Occurrences'],errors):'')+'</section>'+
      '<section class="paper"><h2>Recent attempts</h2>'+(db.attempts.length?captionTable(['Topic','Mode','First pass','Hints','Date'],
        db.attempts.slice(-12).reverse().map(a=>[title(a.topic),names[a.kind]+(a.self?' (self-marked)':''),a.correct+'/'+a.total,a.hints,date(a.at)])):'<p>No attempts yet.</p>')+
      (db.legacy?'<p>Imported V1 NFSA evidence · Level '+db.legacy.level+' · '+db.legacy.history.length+' completed sessions.</p>':'')+'</section>'+
      '<section class="paper"><h2>Manage local progress</h2><div class="actions">'+action('export','Export JSON')+action('import','Import JSON')+action('reset','Reset progress','plain')+
      '<input id="file" type="file" accept="application/json,.json" hidden></div><p class="note">Import replaces current V2 progress after validation and confirmation. V1 exports are added as historical evidence.</p></section>';
  }
  const metric=(number,label)=>'<div class="paper"><span class="metric">'+html(number)+'</span>'+html(label)+'</div>';
  function report() {
    if(!summary)return '<h1>Session results</h1><p>See the progress screen for recorded attempts.</p>'+link('progress','Open progress');
    const rows=summary.attempts.map(a=>[title(a.topic),a.correct+'/'+a.total,a.first===null?'—':'Field '+(a.first+1),
      a.hints,a.self?'Self-marked':summary.timed?(a.onTime?'On time':'Over time'):'Untimed']);
    return '<h1>Session results</h1><p>'+html(names[summary.kind])+' · First-pass evidence</p>'+
      captionTable(['Topic','Score','First error','Hints','Evidence'],rows)+
      '<h2>Next revision</h2><p>'+html(Progress.recommend(db).why)+'</p><div class="actions">'+link('home','Study home','primary')+link('progress','Review mistakes')+'</div>';
  }
  function about() {
    return '<h1>About Trace Lab</h1><div class="readable stack"><p>This independent portfolio project supports first-principles NLP practice. It grew from a V1 NFSA tutor and now maps a broader set of NLP reasoning skills.</p>'+
      '<p>Question generation and checking are deterministic with a saved seed. Direct-answer checks use small explicit grammars and numeric or symbolic equivalence. Paragraphs use model answers and a self-marking rubric.</p>'+
      '<p>All practice content is original. This project has no institutional affiliation or endorsement. AI supported implementation and drafting. Learning impact has yet to be measured in study sessions.</p>'+
      '<div class="actions"><a class="btn" href="?demo=1#home">Open fresh demo</a><a class="btn plain" href="legacy/index.html">Open Version 1</a><a class="btn plain" href="legacy/export.html">Export Version 1 progress</a></div>'+
      '<label for="theme">Appearance</label><select id="theme">'+option('system','Use device theme')+option('light','Light')+option('dark','Dark')+'</select></div>';
  }
  function render(focus=true) {
    const [view,param]=route();
    document.body.classList.toggle('focus-mode',dedicated&&view==='exercise');
    document.querySelectorAll('nav a').forEach(a=>{
      if(a.getAttribute('href')==='#'+view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    });
    const views={home,curriculum:()=>curriculum(),academy:()=>curriculum(true),topic:()=>byId(param)?topic(byId(param)):curriculum(),
      exercise,cards:()=>flashcards(param),glossary:()=>'<h1>Glossary</h1><label for="gloss-find">Search terms and definitions</label><input id="gloss-find" type="search"><section class="stack" id="gloss-results">'+gloss()+'</section>',
      exam,progress:analytics,summary:report,about};
    page.innerHTML=(notice?'<p class="callout" role="status">'+html(notice)+'</p>':'')+(views[view]||home)();
    if(view==='curriculum'||view==='academy')for(const id of ['outcome','mastery','activity'])$('#'+id).value=filters[id];
    if(view==='cards'&&$('#deck'))$('#deck').value=byId(param)?param:'all';
    if($('#rubric'))$('#rubric').value=db.session.draft.rubric??'';
    if($('#theme'))$('#theme').value=db.theme;
    if(view==='topic'&&byId(param)&&db.recent[0]!==param)recent(param);
    if($('#question')) $('#question').addEventListener('toggle',e=>{questionOpen=e.target.open;});
    if(focus){
      const h=$('h1',page);if(h){h.tabIndex=-1;h.focus({preventScroll:true});}
    }
    updateTimer();
  }
  function updateTimer() {
    const el=$('#timer');if(!el||!db.session)return;
    const remain=Math.max(0,Math.ceil((db.session.deadline-Date.now())/1000));
    el.textContent=remain?Math.floor(remain/60)+':'+String(remain%60).padStart(2,'0'):'Time elapsed';
    el.classList.toggle('expired',!remain);
  }
  function assess(event) {
    event.preventDefault();
    const s=db.session,q=current(), self=Boolean(q.rubric), now=Date.now();
    if(self?!s.draft.paragraph?.trim()||s.draft.rubric===undefined||s.draft.rubric==='':q.fields.some((_,i)=>!s.draft[i]?.trim())) {
      $('#feedback').textContent='Complete each answer before checking.';
      const missing=self?(!s.draft.paragraph?.trim()?'#paragraph':'#rubric'):'#a'+q.fields.findIndex((_,i)=>!s.draft[i]?.trim());
      $(missing)?.focus();return;
    }
    const marks=self?[]:Engine.grade(q,s.draft);
    const total=self?q.rubric.length:marks.length, correct=self?Number(s.draft.rubric):marks.filter(Boolean).length;
    const wrong=self?(correct===total?null:0):marks.indexOf(false)===-1?null:marks.indexOf(false);
    if(!s.result){
      const duplicate=db.attempts.some(a=>a.fingerprint===q.fingerprint);
      // Repeated content cannot be counted as unaided unfamiliar evidence.
      const hints=s.hints;
      const newAttempt={topic:q.topic,mode:duplicate&&Progress.MODES.indexOf(q.mode)>=2?'guided':q.mode,kind:s.kind,fingerprint:q.fingerprint,
        at:now,hints,total,correct,first:wrong,elapsed:Math.max(0,Math.round((now-s.started)/1000)),
        onTime:s.deadline!==null&&now<=s.deadline,self};
      db.attempts.push(newAttempt);
      if(db.attempts.length>5000)db.attempts.shift();
    }
    s.result={first:wrong,right:correct===total,firstScore:s.result?.firstScore??correct,at:s.result?.at??now};
    save();render(false);
    if(wrong!==null&&!self)$('#a'+wrong).focus();
    else $('#feedback').focus();
  }
  function finishQuestion(){
    const s=db.session;
    if(!s?.result)return;
    if(s.index+1<s.items.length){s.index++;s.draft={};s.hints=0;s.revealed=false;s.result=null;questionOpen=true;save();render();window.scrollTo(0,0);return;}
    summary={kind:s.kind,timed:s.deadline!==null,attempts:db.attempts.filter(a=>a.at>=s.started&&a.kind===s.kind).slice(-s.items.length)};
    db.session=null;dedicated=false;save();navigate('summary');
  }
  function exportProgress(){
    const url=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='Trace_Lab_progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function importProgress(file){
    if(!file)return;
    try {
      if(file.size>3_000_000)throw new Error('Progress backup is too large.');
      const raw=JSON.parse(await file.text());
      if(raw.version===1){
        const prior=Progress.legacy(raw);
        if(!confirm('Import this V1 record as historical NFSA evidence?'))return;
        db.legacy=prior;
      } else {
        const replacement=Progress.validate(raw);
        if(!confirm('Replace all current V2 progress with this backup?'))return;
        db=replacement;
      }
      recovery=false;notice='Progress imported.';flash=null;summary=null;save();render();
    }catch(error){notice='Import rejected. '+error.message;render();}
  }
  page.addEventListener('input',event=>{
    const el=event.target;
    if(el.dataset.field!==undefined&&db.session){
      db.session.draft[el.dataset.field]=el.value;
      el.removeAttribute('aria-invalid');save();
    }
    if(el.id==='find'){filters.search=el.value;$('#topic-results').innerHTML=listings(route()[0]==='academy');}
    if(el.id==='gloss-find')$('#gloss-results').innerHTML=gloss(el.value);
    if(el.id==='recall'&&flash)flash.draft=el.value;
  });
  page.addEventListener('change',event=>{
    const el=event.target;
    if(el.dataset.filter&&el.id!=='find'){filters[el.dataset.filter]=el.value;$('#topic-results').innerHTML=listings(route()[0]==='academy');}
    if(el.id==='theme'){db.theme=el.value;save();}
    if(el.id==='file')importProgress(el.files[0]);
    if(el.id==='card-star'&&flash)flash.star=el.checked;
  });
  page.addEventListener('submit',event=>{
    if(event.target.id==='answer'){assess(event);return;}
    if(event.target.id==='assessment'){
      event.preventDefault();
      const selected=$('#assess-topic').value, seconds=Number($('#assess-time').value);
      const list=Curriculum.filter(t=>t.id!=='explain').map(t=>t.id), index=Engine.random(Progress.seed())(list.length);
      const topics=selected==='all'?[list[index],list[(index+3)%list.length],list[(index+6)%list.length]]:[selected,selected,selected];
      launch(null,seconds?'exam':'mixed',seconds,topics);
    }
  });
  page.addEventListener('click',event=>{
    const button=event.target.closest('[data-action]');
    if(!button)return;
    const name=button.dataset.action, s=db.session;
    if(name==='start'&&byId(button.dataset.topic))launch(button.dataset.topic,button.dataset.mode);
    if(name==='next')finishQuestion();
    if(name==='pause'){dedicated=false;navigate('home');}
    if(name==='focus'){dedicated=!dedicated;document.body.classList.toggle('focus-mode',dedicated);button.textContent=dedicated?'Exit focus mode':'Focus mode';}
    if(name==='width'){
      questionSize=questionSize===''?'question-wide':questionSize==='question-wide'?'question-narrow':'';
      $('.exercise').className='exercise '+questionSize;
    }
    if(name==='hint'&&s&&s.hints<4){s.hints++;save();render(false);$('#hint').focus();}
    if(name==='rubric'&&s){
      if(!s.draft.paragraph?.trim()){$('#feedback').textContent='Write your paragraph before comparing.';$('#paragraph').focus();return;}
      s.revealed=true;save();render(false);$('#model-rubric').tabIndex=-1;$('#model-rubric').focus();
    }
    if(name==='regenerate'&&s)launch(current().topic,s.kind);
    if(name==='export')exportProgress();
    if(name==='import')$('#file').click();
    if(name==='reset'&&confirm('Reset V2 learning progress and the imported V1 copy for this browser?')){
      db=Progress.fresh();flash=null;summary=null;recovery=false;notice='Progress reset.';save();render();
    }
    if(name==='card-begin')beginFlash();
    if(name==='card-exit'){
      if(flash?.index>0&&flash.index<flash.items.length){flash.items=flash.items.slice(0,flash.index);}
      else flash=null;
      render();
    }
    if(name==='reveal'&&flash){flash.reveal=true;render(false);$('#card-answer').focus();}
    if(name==='rate'&&flash){
      const card=flash.items[flash.index], rating=Number(button.dataset.rating);
      db.cards[card.id]=Progress.cardResult(db.cards[card.id],rating,$('#card-star').checked);
      flash.summary[rating-1]++;flash.index++;flash.reveal=false;flash.draft='';flash.star=undefined;save();render();
    }
  });
  $('.skip').addEventListener('click',event=>{event.preventDefault();page.focus();});
  window.addEventListener('hashchange',()=>{notice='';if(route()[0]!=='cards')flash=null;render();window.scrollTo(0,0);});
  setInterval(updateTimer,500);
  save();render();
})();
