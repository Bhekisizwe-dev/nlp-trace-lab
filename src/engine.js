/* Pure question generation, canonicalisation and grading. */
const Engine = (() => {
  const hash = text => [...String(text)].reduce((h,c) => Math.imul(h ^ c.charCodeAt(0),16777619) >>> 0,2166136261);
  function random(seed) {
    let state = hash(seed);
    return n => {
      state = (Math.imul(1664525,state)+1013904223) >>> 0;
      return Math.floor(state / 4294967296 * n);
    };
  }
  const f = (label, answer, explanation, type='text', meta={}) => ({label,answer,explanation,type,...meta});
  const join = a => a.length ? '{'+a.map(x=>'q'+x).join(', ')+'}' : '∅';
  const table = (heads,rows) => ({heads,rows});
  const task = (prompt,fields,reference=null,extra={}) => ({prompt,fields,reference,...extra});
  const levelSize = {foundation:2,guided:3,independent:4,transfer:5,advanced:6};
  const words = ['moss','fern','reed','pine','aloe','oak','mint','rose','iris','sage','lily','palm'];
  const tokens = r => { const i=r(words.length); return [words[i],words[(i+1+r(4))%words.length],words[(i+7+r(3))%words.length]]; };
  const sum = a => a.reduce((s,x)=>s+x,0);
  const chosen = (r,n) => Array.from({length:n},()=>r(2) ? 'a':'b').join('');
  function regex(r,n) {
    const pre=chosen(r,1+r(2)), suffix=r(2)?'x':'y', alphabet=r(2)?'ab':'ba', len=n+r(2);
    const middle=chosen(r,len), positive=pre+middle+suffix;
    const negative=r(2)?pre+middle.slice(1)+suffix:'z'+positive;
    const pattern='^'+pre+'['+alphabet+']{'+len+'}'+suffix+'$';
    return task('Write a whole-string pattern for prefix '+pre+', then exactly '+len+' symbols from {a, b}, then '+suffix+'. Use literal a/b, [ab], grouping, exact repetition and anchors. Check both supplied strings.',[
      f('Anchored pattern',pattern,'The prefix and suffix are literal. The character class is repeated exactly '+len+' times.','regex',{pre,suffix,len}),
      f('Accept '+positive+'?','yes','Its length, prefix, middle alphabet and suffix all match.','boolean'),
      f('Accept '+negative+'?','no','The near-match violates the exact count or whole-input prefix.','boolean')
    ]);
  }
  function automaton(r,n,type) {
    const labels=[0,1,2], target=r(3), start=r(3);
    const delta=labels.map(i=>['a','b'].map((_,j)=>{
      const first=r(3);
      if(type==='dfa') return [first];
      if(r(4)===0) return [];
      return [...new Set(r(2) ? [first,(first+1+r(2))%3] : [first])].sort();
    }));
    const eps=labels.map(i=>type==='nfsa'&&n>=4&&r(3)===0 ? [(i+1)%3] : []);
    const closure = nodes => {
      const seen=new Set(nodes);
      const pending=[...seen];
      while (pending.length) for (const next of eps[pending.pop()]) if (!seen.has(next)) {seen.add(next);pending.push(next);}
      return [...seen].sort();
    };
    const word=type==='nfsa'&&n>=4&&r(5)===0 ? '' : chosen(r,n);
    let active=closure([start]);
    const fields=[f('Initial active set',join(active),'Start at q'+start+' and include any states reachable by ε only.','set')];
    [...word].forEach((symbol,i)=>{
      const old=active;
      active=closure(old.flatMap(q=>delta[q][symbol==='a'?0:1]));
      fields.push(f('After '+word.slice(0,i+1),join(active),'From '+join(old)+' follow '+symbol+' and take the ε-closure of the union to obtain '+join(active)+'.','set'));
    });
    fields.push(f('Accept the whole input?',active.includes(target)?'yes':'no','The last set '+join(active)+(active.includes(target)?' intersects ':' is disjoint from ')+'A = {q'+target+'}.','boolean'));
    if(type==='nfsa'&&n>=5) {
      const dest=closure(active.flatMap(q=>delta[q][0]));
      fields.push(f('Subset-construction transition on a from the last set',join(dest),'In the corresponding DFSA this set is one state. Its a-edge goes to '+join(dest)+'.','set'));
    }
    return task('Trace '+(word||'ε (no symbols)')+' from q'+start+'. A = {q'+target+'}. Enter all states still possible after each prefix.',fields,
      table(['State','a','b','ε'],delta.map((row,i)=>['q'+i,...row.map(join),join(eps[i])])),{machine:{delta,eps,start,target,word}, signature:JSON.stringify([delta,eps,start,target,word])});
  }
  function fst(r,n) {
    const vowel=['a','e','i'][r(3)], stem=r(2)?'m'+vowel+'p':'t'+vowel+'k';
    const doub=r(2)===0, end=r(2)?'ed':'ing', surface=stem+(doub?stem.at(-1):'')+end;
    return task('Trace this toy generator for '+stem+' + '+end+'. This is the specified toy lexicon, so follow its stated flag even if the result differs from English.',[
      f('Output from stem',stem,'Stem letters pass through unchanged.'),
      f('Output at boundary',doub?stem.at(-1):'ε',doub?'The flagged stem emits one extra copy of its final consonant.':'This boundary emits ε, an empty output.','epsilon'),
      f('Complete surface form',surface,'Join '+stem+', '+(doub?stem.at(-1):'ε')+' and '+end+' in order.'),
      ...(n>=4?[f('Which state follows the boundary?','q2','The boundary arc ends in q2.')]:[])
    ],table(['From','Input','Output','To'],[['q0',stem,stem,'q1'],['q1','+',''+(doub?stem.at(-1):'ε'),'q2'],['q2',end,end,'q3']]));
  }
  function counts(r,n) {
    const [a,b,c]=tokens(r);
    const sequence=Array.from({length:2*n+1},()=>[a,b,c][r(3)]);
    const corpus=sequence.map((w,i)=>i%3===0?w.toUpperCase()+',':i%4===0?w+'.':w).join(' ');
    const types=new Set(sequence), count=sequence.filter(w=>w===a).length;
    const pairs=sequence.slice(1).filter((w,i)=>sequence[i]===a&&w===b).length;
    return task('Count in this single document. Lowercase, remove commas and full stops, and split on whitespace. Treat every remaining word as one token.',[
      f('Number of tokens',sequence.length,'After normalisation the token sequence is '+sequence.join(' ') +'.','number'),
      f('Number of types',types.size,'The distinct forms are '+[...types].join(', ')+'.','number'),
      f('C('+a+')',count,'Count each occurrence of '+a+' in the normalised sequence.','number'),
      ...(n>=4?[f('C('+a+', '+b+')',pairs,'Count adjacent ordered pairs beginning with '+a+' and followed by '+b+'.','number')]:[])
    ],table(['Document'],[[corpus]]));
  }
  function ngrams(r,n) {
    const [h,a,b]=tokens(r), v=3, k=n>=5?1+r(3):1, c=[1+r(n+1),r(n+1),0], total=sum(c);
    return task('Complete the bigram calculation given history '+h+'. The prediction vocabulary is exactly {'+[a,b,'other'].join(', ')+'}. k = '+k+'. All continuations of this history are shown.',[
      f('C('+h+')',total,'Sum the continuation counts '+c.join(' + ')+'.','number'),
      f('MLE P('+a+' | '+h+')',c[0]/total,'Use '+c[0]+'/'+total+'.','number'),
      f('Add-'+k+' denominator',total+k*v,'Use '+total+' + '+k+' × '+v+'.','number'),
      f('Smoothed P(other | '+h+')',k/(total+k*v),'The unseen continuation has count 0 and receives k pseudo-counts.','number'),
      ...(n>=4?[f('Sum of all three smoothed probabilities',1,'The numerator totals equal the common denominator.','number')]:[])
    ],table(['Continuation','Count'],[[a,c[0]],[b,c[1]],['other',0]]));
  }
  function pos(r,n) {
    const pairs=[['watch','birds'],['book','seats'],['record','sounds'],['plant','seeds'],['paint','walls'],['brush','teeth'],['light','candles'],['train','dogs']];
    const [word,obj]=pairs[r(pairs.length)], det=['the','a','this'][r(3)], modal=['can','will','may'][r(3)];
    const contexts=[det+' '+word,'they '+modal+' '+word+' '+obj,'we '+modal+' '+word+' '+obj];
    if(r(2)) [contexts[0],contexts[1]]=[contexts[1],contexts[0]];
    return task('Tag '+word+' in the displayed fragments. Use toy tagset N or V. Under the supplied rules, after a determiner choose N, after a modal choose V. Assume the target immediately follows its cue.',contexts.slice(0,n>=4?3:2).flatMap((line,i)=>{
      const before=line.split(' ')[line.split(' ').indexOf(word)-1], noun=before===det;
      return [f('Fragment '+(i+1)+' tag',noun?'N':'V',before+' is the preceding '+(noun?'determiner.':'modal.')),f('Fragment '+(i+1)+' cue',before,'The token immediately before '+word+' is '+before+'.')];
    }),table(['Fragment','Text'],contexts.slice(0,n>=4?3:2).map((x,i)=>[i+1,x])));
  }
  function hmm(r,n) {
    const start=(2+r(7))/10, p=(1+r(8))/10, q=(1+r(8))/10;
    const emission=()=> (1+r(8))/10;
    const factors=[[start,emission(),p,emission()],[1-start,emission(),q,emission()]];
    const scores=factors.map(row=>row.reduce((prod,x)=>prod*x,1));
    const display=factors.map(row=>row.map(x=>x.toFixed(1)));
    const winner=Math.abs(scores[0]-scores[1])<1e-8?'tie':scores[0]>scores[1]?'A':'B';
    return task('Two candidate tag paths produce the same two-word observation. Score both and compare them. Ignore end-state factors. Enter decimals or fractions without intermediate rounding.',[
      f('Score path A',scores[0],display[0].join(' × ')+' gives '+Number(scores[0].toFixed(5))+'.','number'),
      f('Score path B',scores[1],display[1].join(' × ')+' gives '+Number(scores[1].toFixed(5))+'.','number'),
      f('Higher scoring path (A, B, or tie)',winner,winner==='tie'?'Both products coincide.':'Path '+winner+' has the larger product.'),
      ...(n>=4?[f('Path B first-tag prior',1-start,'The first-tag prior for B is the first factor of its row.','number')]:[])
    ],table(['Path','Start prior','Emission 1','Transition','Emission 2'],[['A',...display[0]],['B',...display[1]]]));
  }
  function grammar(r,n,parse) {
    const [noun,other]=tokens(r), det=['the','a','this'][r(3)], verb=['moves','rests','shines'][r(3)];
    const det2=det==='the'?'a':'the';
    const nounPhrase=det+' '+noun, sent=nounPhrase+' '+verb, extra=parse&&n>=4&&r(2)===1;
    const rules=[['S','NP VP'],['NP','D N'],['VP','V'],['D',det+' | '+det2],['N',noun+' | '+other],['V',verb]];
    const sentence=sent+(extra?' '+other:'');
    return parse ? task('Use the given grammar on “'+sentence+'”. For bottom-up work, assume the first step converts the leftmost token to its lexical category.',[
      f('First top-down sentential form','NP VP','Expand S using S → NP VP.'),
      f('First bottom-up reduction (category)','D','The first word '+det+' is generated by D.'),
      f('Whole input has a complete parse?',extra?'no':'yes',extra?'S expands to a two-word NP and one-word VP, leaving the last word unconsumed.':'S derives exactly the displayed three words.','boolean'),
      f('Initial NP chunk as words',nounPhrase,'D N covers the first two words.'),
      ...(n>=4?[f('Top-down form after expanding NP','D N VP','Replace NP with D N while keeping VP.')]:[])
    ],table(['LHS','RHS'],rules)) : task('Give a leftmost derivation of “'+sent+'”. Start at S and replace one category per step.',[
      f('After expanding S','NP VP','The only S rule gives NP followed by VP.'),
      f('After expanding NP','D N VP','The leftmost NP becomes D N.'),
      f('After expanding D',det+' N VP','D chooses '+det+' to match the first leaf.'),
      f('After expanding N',nounPhrase+' VP','N chooses '+noun+'.'),
      f('After expanding VP',nounPhrase+' V','VP expands to V before the final lexical rewrite.'),
      f('Final leaf string',sent,'Expanding V yields '+sent+'.'),
      ...(n>=4?[f('Bracketed NP (use [NP words])','[NP '+nounPhrase+']','The two leaves under NP are '+nounPhrase+'.')]:[])
    ],table(['LHS','RHS'],rules));
  }
  function explain(r,n) {
    const variants=[
      ['Explain why reaching an accepting state before input is exhausted is insufficient.','An NFSA recognises complete input strings. Keep all current states as each symbol is consumed, close under ε when available, then intersect the last set with A. A branch that accepts a prefix may die on the next symbol. A transition table is needed to demonstrate this on a concrete string.'],
      ['Explain why an unseen bigram can have nonzero probability after smoothing.','Add-k adds positive k to every candidate continuation. If C(h,x)=0, its numerator becomes k and the denominator becomes C(h)+k|V|. For C(h)=4, |V|=3, k=1, the probability is 1/7. Excess smoothing can flatten useful distinctions.'],
      ['Compare counting tokens before and after normalisation.','Token counts use a defined segmentation rule, while types depend on normalisation. Lowercasing reduces two differently cased spellings to one type. For “Moss moss”, case-sensitive counting gives two types and lowercasing gives one. Case may carry information about names.'],
      ['Compare complete parsing and chunking for extracting noun phrases.','A full parse derives the entire string as S. Chunking marks local spans such as [NP the reed] even if the rest is malformed. Chunking can support extraction with incomplete input. It usually omits attachment and other global structure.'],
      ['Explain how contextual rules can resolve a predictable tag ambiguity.','A contextual tagger can prefer a verb after a modal. In “they will watch”, will cues V for watch. In “the watch”, the cues N. The rule needs a defined tagset and will fail outside its assumptions.'],
      ['Explain how a transducer can implement a spelling alternation.','Read lexical symbols on input labels and concatenate outputs. A state can record the preceding symbol or a lexicon flag. For a flagged stem, the boundary transition can emit a repeated consonant before reading the suffix. A small transducer must encode or exclude exceptions.']
    ];
    const [prompt,model]=variants[r(variants.length)];
    return task(prompt+' Write a short paragraph with the task, assumptions, procedure, example and limitation.',[],null,
      {signature:prompt, rubric:['Names the task and states a relevant assumption','Describes the mechanism in correct order','Works a concrete example correctly','Explains a relevant specific limitation'],model});
  }
  const generators={regex,dfa:(r,n)=>automaton(r,n,'dfa'),nfsa:(r,n)=>automaton(r,n,'nfsa'),fst,counts,ngrams,pos,hmm,
    cfg:(r,n)=>grammar(r,n,false),parsing:(r,n)=>grammar(r,n,true),explain};
  function generate(topic,mode,seed) {
    if (!Object.hasOwn(generators,topic) || !Object.hasOwn(levelSize,mode) || !/^[a-z\d-]{1,64}$/i.test(String(seed))) throw new Error('Unknown exercise');
    const result=generators[topic](random(topic+'-'+mode+'-'+seed),levelSize[mode]);
    return {...result,topic,mode,seed:String(seed),fingerprint:hash(topic+'-'+(result.signature||
      JSON.stringify([result.prompt,result.reference,result.fields.map(x=>[x.label,x.answer])]))).toString(36)};
  }
  const clean = value => String(value??'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
  function canonicalSet(input) {
    let s=clean(input);
    if (['∅','empty','empty set'].includes(s)) return '';
    if (s.startsWith('{')&&s.endsWith('}')) {s=s.slice(1,-1).trim(); if(!s) return '';}
    if (!/^q?\d+(?:(?:\s*,\s*|\s+)q?\d+)*$/.test(s)) return null;
    return [...new Set(s.split(/[\s,]+/).map(x=>Number(x.replace('q',''))))].sort((a,b)=>a-b).join(',');
  }
  function number(input) {
    const s=clean(input);
    if (/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s)) return Number(s);
    const fraction=s.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
    return fraction&&Number(fraction[2]) ? Number(fraction[1])/Number(fraction[2]) : NaN;
  }
  function check(field,input) {
    if (!clean(input)) return false;
    if(field.type==='number') return Math.abs(number(input)-field.answer)<1e-6;
    if(field.type==='boolean') return (field.answer==='yes'?['yes','accept','accepted']:['no','reject','rejected']).includes(clean(input));
    if(field.type==='set') return canonicalSet(input)===canonicalSet(field.answer);
    if(field.type==='epsilon') return (field.answer==='ε'?['ε','epsilon','empty','empty output']:[field.answer]).includes(clean(input));
    if(field.type==='regex') {
      // Canonicalise a deliberately finite grammar. No user-supplied RegExp is executed.
      const s=String(input).replace(/\s/g,'');
      const prefix='^'+field.pre,suffix=field.suffix+'$';
      if(!s.startsWith(prefix)||!s.endsWith(suffix)) return false;
      const middle=s.slice(prefix.length,-suffix.length);
      const atom=String.raw`(?:\[(?:ab|ba)\]|\((?:a\|b|b\|a)\)|\(\?:(?:a\|b|b\|a)\))`;
      return new RegExp('^(?:'+atom+'{'+field.len+'}|'+atom+'\\{'+field.len+'\\})$').test(middle);
    }
    return clean(input).replace(/\s*([\[\]])\s*/g,'$1')===clean(field.answer).replace(/\s*([\[\]])\s*/g,'$1');
  }
  const grade=(exercise,draft)=>exercise.fields.map((field,i)=>check(field,draft[i]));
  return {generate,grade,check,hash,random,canonicalSet,number,levelSize};
})();
if (typeof module !== 'undefined') module.exports = Engine;
