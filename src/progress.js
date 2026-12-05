/* Local data, review intervals, and evidence rules. Times are epoch milliseconds. */
const Progress = (() => {
  const KEY='nlp-trace-lab-v2', LEGACY='cos4861-trace-lab-v1', DAY=86400000;
  const LEVELS=['Not started','Recognises','Guided','Proficient','Delayed transfer'];
  const MODES=['foundation','guided','independent','transfer','advanced'];
  const KINDS=[...MODES,'exam','mixed','review'];
  const fresh=()=>({version:2,attempts:[],cards:{},recent:[],session:null,legacy:null,theme:'system'});
  const stamp=n=>Number.isSafeInteger(n)&&n>=0&&n<=4102444800000;
  const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
  const topic=id=>Curriculum.some(t=>t.id===id);
  const identifier=x=>typeof x==='string'&&/^[a-z\d-]{1,64}$/i.test(x);
  const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const assert=(pass,reason)=>{if(!pass)throw new Error(reason);};
  const cardIds=()=>new Set(Cards.all().map(c=>c.id));
  function legacy(raw) {
    assert(object(raw)&&raw.version===1&&integer(raw.level,0,4)&&Array.isArray(raw.history)&&Array.isArray(raw.errors),'This is not a valid V1 save.');
    if(raw.history.length>500||raw.errors.length>2000) throw new Error('V1 export exceeds the migration limit.');
    return {
      version:1,level:raw.level,level3At:stamp(raw.level3At)?raw.level3At:null,
      foundation:raw.foundation===true,due:stamp(raw.due)?raw.due:null,
      repair:raw.repair===true,nextRetrieval:integer(raw.nextRetrieval,0,4)?raw.nextRetrieval:0,
      nextTimed:integer(raw.nextTimed,0,2)?raw.nextTimed:0,history:raw.history,errors:raw.errors,session:object(raw.session)?raw.session:null
    };
  }
  function validate(raw) {
    assert(object(raw)&&raw.version===2&&Array.isArray(raw.attempts)&&raw.attempts.length<=5000,'Unsupported or oversized progress export.');
    assert(object(raw.cards)&&Array.isArray(raw.recent)&&raw.recent.length<=11,'Invalid card or navigation history.');
    const attempts=raw.attempts.map(a=>{
      assert(object(a)&&topic(a.topic)&&MODES.includes(a.mode)&&KINDS.includes(a.kind)&&identifier(a.fingerprint)&&stamp(a.at)
        &&integer(a.hints,0,4)&&integer(a.total,1,12)&&integer(a.correct,0,a.total)&&Number.isFinite(a.elapsed)&&a.elapsed>=0
        &&(a.first===null||integer(a.first,0,a.total-1))&&typeof a.onTime==='boolean'&&typeof a.self==='boolean',
        'Invalid attempt evidence.');
      return {topic:a.topic,mode:a.mode,kind:a.kind,fingerprint:a.fingerprint,at:a.at,hints:a.hints,total:a.total,correct:a.correct,
        elapsed:a.elapsed,first:a.first,onTime:a.onTime,self:a.self};
    });
    attempts.sort((a,b)=>a.at-b.at);
    const ids=cardIds(), cards={};
    for(const [id,c] of Object.entries(raw.cards)) {
      assert(ids.has(id)&&object(c)&&stamp(c.due)&&integer(c.rating,1,3)&&integer(c.streak,0,50)
        &&integer(c.count,1,1000000)&&integer(c.missed,0,c.count)&&typeof c.star==='boolean','Invalid flashcard evidence.');
      cards[id]={due:c.due,rating:c.rating,streak:c.streak,count:c.count,missed:c.missed,star:c.star};
    }
    let session=null;
    if(raw.session!==null) {
      const s=raw.session;
      assert(object(s)&&KINDS.includes(s.kind)&&Array.isArray(s.items)&&s.items.length>0&&s.items.length<=5
        &&integer(s.index,0,s.items.length-1)&&stamp(s.started)&&(stamp(s.deadline)||s.deadline===null)
        &&object(s.draft)&&integer(s.hints,0,4)&&typeof s.revealed==='boolean'&&typeof s.override==='boolean'
        &&(s.result===null||(object(s.result)&&stamp(s.result.at)
          &&(s.result.first===null||integer(s.result.first,0,11))
          &&typeof s.result.right==='boolean'&&integer(s.result.firstScore,0,12))),'Invalid unfinished session.');
      const items=s.items.map(x=>{
        assert(object(x)&&topic(x.topic)&&MODES.includes(x.mode)&&identifier(x.seed),'Invalid exercise seed.');
        return {topic:x.topic,mode:x.mode,seed:x.seed};
      });
      const current=Engine.generate(items[s.index].topic,items[s.index].mode,items[s.index].seed);
      const draft={};
      for(const [k,v] of Object.entries(s.draft)) {
        assert((k==='paragraph'||k==='rubric'||(/^[0-9]$/.test(k)&&Number(k)<current.fields.length))&&typeof v==='string'&&v.length<=5000&&(k!=='rubric'||/^[0-4]?$/.test(v)),'Invalid unfinished answer.');
        draft[k]=v;
      }
      session={kind:s.kind,items,index:s.index,started:s.started,deadline:s.deadline,draft,hints:s.hints,revealed:s.revealed,
        override:s.override,result:s.result&&{first:s.result.first,right:s.result.right,firstScore:s.result.firstScore,at:s.result.at}};
    }
    return {version:2,attempts,cards,recent:[...new Set(raw.recent.filter(topic))],session,
      legacy:raw.legacy?legacy(raw.legacy):null,theme:['system','light','dark'].includes(raw.theme)?raw.theme:'system'};
  }
  const score=a=>a.correct/a.total;
  const independent=a=>!a.self&&a.hints===0&&['independent','transfer','advanced'].includes(a.mode);
  const interval=(s,h)=>s<.8||h?1:s<.9?3:5;
  function mastery(db,id,now=Date.now()) {
    const attempts=db.attempts.filter(a=>a.topic===id);
    const known=attempts.some(a=>score(a)>=.5)||Object.entries(db.cards).some(([key,c])=>key.startsWith(id+'-')&&c.rating>=2);
    let level=known?1:0, first=null;
    if(attempts.some(a=>score(a)>=.8)||id==='nfsa'&&db.legacy?.level>=2) level=2;
    for(const a of attempts) {
      if(!independent(a)||score(a)<.8) continue;
      if(!first){first=a;level=3;continue;}
      if(a.fingerprint!==first.fingerprint && a.at-first.at>=3*DAY && a.onTime && ['transfer','advanced'].includes(a.mode)) level=4;
    }
    const last=attempts.at(-1);
    const due=last ? last.at+interval(score(last),last.hints)*DAY : null;
    return {level,due,review:due!==null&&now>=due,attempts,last};
  }
  function recommend(db,now=Date.now()) {
    for(const t of Curriculum) if(mastery(db,t.id,now).review) return {topic:t.id,mode:'review',why:'A spaced retrieval is due for '+t.title+'.'};
    const nfsa=mastery(db,'nfsa',now);
    if(db.legacy&&!nfsa.attempts.length) return {topic:'nfsa',mode:'guided',why:'Continue from your V1 NFSA evidence and practise the expanded trace format.'};
    for(const t of Curriculum) {
      const m=mastery(db,t.id,now);
      if(m.level<3&&t.id!=='explain') return {topic:t.id,mode:m.level>=2?'independent':'foundation',
        why:m.last&&score(m.last)<.6?'Repair recent errors with a fresh foundation exercise.':'Build evidence for '+t.title+'.',
        ...(m.last&&score(m.last)<.6?{mode:'foundation'}:{})};
    }
    return {topic:'explain',mode:'guided',why:'Practise explaining an algorithm with a concrete example and limitation.'};
  }
  function cardResult(previous,rating,star,now=Date.now()) {
    const streak=rating===3?Math.min((previous?.streak||0)+1,50):0;
    const days=rating===1?1:rating===2?2:[3,5,9,16,28][Math.min(streak-1,4)];
    return {due:now+days*DAY,rating,streak,count:Math.min((previous?.count||0)+1,1000000),
      missed:Math.min((previous?.missed||0)+Number(rating===1),1000000),star};
  }
  function seed() {
    return typeof crypto!=='undefined'&&crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(2)).join('-') :
      Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);
  }
  function freshItem(db,topic,mode,makeSeed=seed) {
    const past=new Set(db.attempts.filter(a=>a.topic===topic).slice(-24).map(a=>a.fingerprint));
    let result;
    for(let i=0;i<48;i++){
      result={topic,mode,seed:makeSeed()};
      if(!past.has(Engine.generate(topic,mode,result.seed).fingerprint)) break;
    }
    return result;
  }
  const readyFor=(db,t)=>t.deps.every(id=>mastery(db,id).level>=3)&&mastery(db,t.id).level>=3;
  return {KEY,LEGACY,DAY,LEVELS,MODES,KINDS,fresh,legacy,validate,mastery,score,independent,recommend,cardResult,seed,freshItem,readyFor};
})();
