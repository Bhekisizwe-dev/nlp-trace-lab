const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const Engine=require('../src/engine');
const Curriculum=require('../src/content');

function baselineScope() {
  const scripts=['content','engine','progress','cards'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n');
  return vm.runInNewContext(scripts+'\n({Progress,Cards,Curriculum})');
}
const {Progress,Cards}=baselineScope();

test('QA-01 curriculum has all seven outcomes and an acyclic valid dependency graph',()=>{
  assert.equal(new Set(Curriculum.map(t=>t.outcome)).size,7);
  const visited=new Set();
  for(const t of Curriculum) {
    assert(t.deps.every(x=>visited.has(x)));
    assert(t.concept.length>20&&t.gap&&t.terms.length>=3);
    visited.add(t.id);
  }
});

test('QA-02 generation deterministic, variable and scoreable across 5,500 exercises',()=>{
  for(const {id} of Curriculum) for(const mode of Progress.MODES){
    const identities=new Set();
    for(let i=0;i<100;i++){
      const q=Engine.generate(id,mode,String(i));
      assert.deepEqual(q,Engine.generate(id,mode,String(i)));
      identities.add(q.fingerprint);
      if(q.rubric){assert.equal(q.rubric.length,4);assert(q.model.length>80);continue;}
      assert(q.fields.length>1);
      assert(Engine.grade(q,q.fields.map(f=>f.answer)).every(Boolean),id+'/'+mode+'/'+i);
      assert(Engine.grade(q,q.fields.map(()=>'<wrong>')).every(x=>!x));
    }
    assert(identities.size>=5,id+' has insufficient meaningful variation');
  }
  assert.throws(()=>Engine.generate('__proto__','guided','1'));
});

test('QA-03 DFSA and NFSA sets match independent path search including epsilon cycles',()=>{
  for(const id of ['dfa','nfsa'])for(let i=0;i<300;i++){
    const q=Engine.generate(id,'advanced',String(i));
    const {delta,eps,start,target,word}=q.machine;
    function pathStates(input){
      const pending=[[start,0]], visited=new Set(), final=new Set();
      while(pending.length){
        const [node,index]=pending.shift(), key=node+'-'+index;
        if(visited.has(key))continue;
        visited.add(key);
        if(index===input.length)final.add(node);
        for(const next of eps[node])pending.push([next,index]);
        if(index<input.length)for(const next of delta[node][input[index]==='a'?0:1])pending.push([next,index+1]);
      }
      return [...final].sort().join(',');
    }
    for(let n=0;n<=word.length;n++)assert.equal(Engine.canonicalSet(q.fields[n].answer),pathStates(word.slice(0,n)));
    assert.equal(q.fields[word.length+1].answer,pathStates(word).split(',').includes(String(target))?'yes':'no');
    if(id==='nfsa')assert.equal(Engine.canonicalSet(q.fields.at(-1).answer),pathStates(word+'a'));
  }
});

test('QA-04 counts, probabilities, HMM products and grammar derivations verified against independent oracles',()=>{
  for(let i=0;i<180;i++){
    const counts=Engine.generate('counts','advanced',String(i));
    const data=counts.reference.rows[0][0].toLowerCase().replace(/[,.]/g,'').split(/\s+/);
    const [a,b]=counts.fields.at(-1).label.slice(2,-1).split(', ');
    const pairs=data.slice(1).filter((w,n)=>data[n]===a&&w===b).length;
    assert.deepEqual(counts.fields.map(f=>f.answer),[data.length,new Set(data).size,data.filter(x=>x===a).length,pairs]);
    const ngram=Engine.generate('ngrams','advanced',String(i));
    const countsOnly=ngram.reference.rows.map(row=>row[1]);
    const k=Number(ngram.prompt.match(/k = (\d)/)[1]);
    const total=countsOnly.reduce((a,b)=>a+b);
    const denom=total+k*countsOnly.length;
    assert.deepEqual(ngram.fields.map(f=>f.answer),[total,countsOnly[0]/total,denom,k/denom,1]);
    assert(Math.abs(countsOnly.map(c=>(c+k)/denom).reduce((a,b)=>a+b)-1)<1e-12);
    const hmm=Engine.generate('hmm','transfer',String(i));
    const exact=hmm.reference.rows.map(row=>row.slice(1).reduce((p,n)=>p*Math.round(Number(n)*10),1));
    for(let j=0;j<2;j++)assert(Math.abs(exact[j]/10000-hmm.fields[j].answer)<1e-12);
    assert.equal(hmm.fields[2].answer,exact[0]===exact[1]?'tie':exact[0]>exact[1]?'A':'B');
    const cfg=Engine.generate('cfg','advanced',String(i));
    const expansions=Object.fromEntries(cfg.reference.rows.map(([x,y])=>[x,y.split(' | ')]));
    let prior=['S'];
    for(const field of cfg.fields.slice(0,-1)){
      const at=prior.findIndex(x=>Object.hasOwn(expansions,x)), next=field.answer.split(' ');
      assert(expansions[prior[at]].some(right=>[...prior.slice(0,at),...right.split(' '),...prior.slice(at+1)].join(' ')===next.join(' ')));
      prior=next;
    }
    assert(cfg.prompt.includes('“'+prior.join(' ')+'”'));
  }
});

test('QA-12 original V1 content remains byte-for-byte recoverable',()=>{
  const bytes=fs.readFileSync('legacy/index.html');
  const checksum=require('node:crypto').createHash('sha256').update(bytes).digest('hex');
  assert.equal(checksum,'82a12dd1b7c9b0f32af5535ec904d3f0a478bde82fb83fa98cd0ef4625a4dfb5');
});

test('QA-05 scoped equivalence and invalid numeric/set/regex inputs',()=>{
  const q=Engine.generate('regex','foundation','idea');
  const p=q.fields[0], equivalent='^'+p.pre+'(?:b|a)'.repeat(p.len)+p.suffix+'$';
  assert(Engine.check(p,equivalent));
  assert(!Engine.check(p,'^'+p.pre+'[ab]*'+p.suffix+'$'));
  assert(!Engine.check(p,equivalent.slice(1)));
  assert.equal(Engine.canonicalSet('{q₁, q0, 1}'),'0,1');
  assert.equal(Engine.canonicalSet('{}'),'');
  assert.equal(Engine.canonicalSet('ε'),null);
  assert(Engine.check({type:'number',answer:0.25},'1 / 4'));
  assert(!Engine.check({type:'number',answer:0.25},'1 / 0'));
});

test('QA-06 mastery refuses assisted, duplicate, premature, self-marked and expired Level 4 evidence',()=>{
  const a=(day,props={})=>({topic:'dfa',mode:'independent',kind:'independent',fingerprint:'abc',at:day*Progress.DAY,
    hints:0,total:5,correct:4,elapsed:20,first:null,onTime:false,self:false,...props});
  function level(attempts){const db=Progress.fresh();db.attempts=attempts;return Progress.mastery(db,'dfa').level;}
  assert.equal(level([]),0);
  assert.equal(level([a(1,{hints:4})]),2);
  assert.equal(level([a(1,{self:true})]),2);
  assert.equal(level([a(1)]),3);
  const later=a(4,{mode:'transfer',onTime:true,fingerprint:'different'});
  assert.equal(level([a(1),later]),4);
  for(const invalid of [{onTime:false},{at:3*Progress.DAY},{fingerprint:'abc'},{hints:1},{self:true},{correct:3}])
    assert.equal(level([a(1),{...later,...invalid}]),3);
});

test('QA-07 well-formed V2 drafts are preserved and V1 evidence remains separate',()=>{
  const db=Progress.fresh();
  db.legacy=Progress.legacy({version:1,level:4,history:[],errors:[],session:{draft:{s0:'q0'}}});
  db.session={kind:'foundation',items:[{topic:'nfsa',mode:'foundation',seed:'123'}],index:0,draft:{0:'{q₀}'},
    hints:1,revealed:false,started:1000,deadline:null,override:false,result:null};
  const read=Progress.validate(JSON.parse(JSON.stringify(db)));
  assert.equal(read.session.draft[0],'{q₀}');
  assert.equal(read.legacy.session.draft.s0,'q0');
  assert.equal(Progress.mastery(read,'nfsa').level,2);
  assert.throws(()=>Progress.validate({...db,session:{...db.session,items:[{topic:'missing',mode:'foundation',seed:'123'}]}}));
  assert.throws(()=>Progress.validate({...db,session:{...db.session,draft:{'<bad>':'<script>'}}}));
  assert.throws(()=>Progress.validate({...db,cards:{evil:{}}}));
});

test('QA-08 card intervals, due priority, bookmarks and terminology-only credit',()=>{
  const db=Progress.fresh(), card=Cards.all().find(c=>c.topic==='regex');
  db.cards[card.id]=Progress.cardResult(null,1,true,1000);
  assert.equal(db.cards[card.id].due,1000+Progress.DAY);
  assert(Cards.queue(db,'regex','star','4').some(c=>c.id===card.id));
  assert.equal(Cards.queue(db,'regex','due','4',1000).some(c=>c.id===card.id),false);
  assert.equal(Cards.queue(db,'regex','due','4',1000+Progress.DAY)[0].id,card.id);
  db.cards[card.id]=Progress.cardResult(db.cards[card.id],3,true,5000);
  db.cards[card.id]=Progress.cardResult(db.cards[card.id],3,true,10000);
  assert.equal(db.cards[card.id].due,10000+5*Progress.DAY);
  assert.equal(Progress.mastery(db,'regex').level,1);
  assert.equal(Progress.readyFor(db,Curriculum.find(t=>t.id==='dfa')),false);
  assert.equal(Progress.validate(db).cards[card.id].star,true);
});
