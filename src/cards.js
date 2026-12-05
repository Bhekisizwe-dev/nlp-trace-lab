const Cards = (() => {
  const prompts = {
    regex:['Compare','How does [ab]{3} differ from (ab){3}?','The first matches any three choices from a/b. The second matches the literal pair ab three times.'],
    dfa:['Predict','A machine starts in q0 and q0 is accepting. Does it accept ε?','Yes. No symbol is consumed and the initial state is also the final state.'],
    nfsa:['Missing step','Take the union of a-destinations. What comes next if ε-edges exist?','Take the ε-closure of the union before moving to the next symbol.'],
    fst:['Notation','What does x:ε mean on a transducer arc?','Consume x and emit nothing.'],
    counts:['Mini problem','For “Reed reed pine”, lowercased and split on whitespace, how many tokens and types?','Three tokens and two types.'],
    ngrams:['Formula','Why is k|V| added to the denominator in add-k?','Each of the |V| possible continuations receives k pseudo-counts.'],
    pos:['Misconception','Can a POS tagger assign the same label to “watch” in every sentence?','A contextual tagger can assign different roles. “The watch” uses a noun and “they can watch” uses a verb.'],
    hmm:['Algorithm','Which algorithm keeps best partial path scores with backpointers?','Viterbi.'],
    cfg:['Notation','In NP → D N, which symbols are expanded and which are introduced?','Replace NP with D followed by N.'],
    parsing:['Compare','Can a chunker recover a noun phrase in a sentence that has no complete parse?','Yes. A chunk is a locally supported span.'],
    explain:['Missing step','A paragraph states a task and an algorithm with its steps. What evidence is still needed?','An explicit example, assumptions and a specific limitation or comparison.']
  };
  const all=()=>Curriculum.flatMap(t=>[
    ...t.terms.flatMap(([term,definition],i)=>[
      {id:t.id+'-term-'+i,topic:t.id,format:'Term to definition',prompt:term,answer:definition},
      {id:t.id+'-definition-'+i,topic:t.id,format:'Definition to term',prompt:definition,answer:term,typed:true}
    ]),
    {id:t.id+'-application',topic:t.id,format:prompts[t.id][0],prompt:prompts[t.id][1],answer:prompts[t.id][2]}
  ]);
  function queue(db,topic='all',filter='due',seed=Progress.seed(),now=Date.now()) {
    const rand=Engine.random(seed), list=all().filter(c=>topic==='all'||c.topic===topic);
    return list.filter(c=>filter==='all'||(filter==='star'?db.cards[c.id]?.star:!db.cards[c.id]||db.cards[c.id].due<=now))
      .map(c=>({c,order:rand(100000)})).sort((a,b)=>{
        const priority=c=>db.cards[c.id]?.rating===1 ? 0 : db.cards[c.id] ? 1 : 2;
        return filter==='due'?(priority(a.c)-priority(b.c)||a.order-b.order):a.order-b.order;
      }).slice(0,12).map(x=>x.c);
  }
  return {all,queue};
})();
