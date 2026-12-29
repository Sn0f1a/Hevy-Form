// Inputs are already limited to the currently authenticated document.
// These are descriptive comparisons, not physiological thresholds.
(function(root){
  const week=7*86400000;
  const answers=new Map();
  const events=new Map();
  root.addEventListener?.('hf-history-reset',()=>{answers.clear();events.clear()});
  function summarize(sessions,now){
    const weeks=[0,0,0,0,0];
    for(const session of sessions){
      const age=now-Date.parse(session.date);
      if(!(age>=0&&age<=5*week))continue;
      const i=Math.max(0,Math.ceil(age/week)-1);
      weeks[i]+=session.sets;
    }
    const current=weeks[0],previous=weeks[1];
    const sample=weeks.slice(1).filter(x=>x>0).sort((a,b)=>a-b);
    const ref=sample.length<3?null:sample.length===3?sample[1]:(sample[1]+sample[2])/2;
    const level=!ref?'unknown':current>=1.5*ref?'high':current>ref?'above':'usual';
    return {current,previous,ref,level};
  }
  const labels={unknown:'○ Limited history',usual:'✓ Within reference',above:'↗ Above reference',high:'↑ High volume'};
  const choices=[
    ['ready','Fully recovered','Start with an easy warm-up. Increase gradually only if movement feels normal.'],
    ['mild','Mild soreness','Try a lighter warm-up. Reduce sets or weight if soreness affects technique.'],
    ['sore','Significant soreness','Give this area more time. Consider a comfortable activity for another area.'],
    ['tired','Unusual fatigue','Shorten the session or rest. Seek advice if unexplained fatigue persists.'],
    ['movement','Discomfort during movement','Avoid the movement that brings it on. Choose a comfortable alternative and get assessed if it persists.'],
    ['pain','Sharp or unusual pain','Stop the painful movement. Seek professional assessment. After injury, severe or worsening pain, marked swelling or inability to bear weight needs urgent care.'],
    ['range','Reduced range of motion','Avoid forcing the range or loading the restricted movement. Seek assessment if new or persistent.'],
    ['unsure','Unsure','Avoid a heavy test set. Reassess after rest and get advice if symptoms concern you.']
  ];
  function suggestion(choice,load,failures,reported){
    const answer=choices.find(([id])=>id===choice);
    if(!answer)return '';
    if(['pain','movement','range'].includes(choice))return answer[2];
    if(reported)return 'Review the workout note first. Avoid any movement that still causes pain. '+(choice==='ready'?'Feeling better alone cannot confirm healing.':answer[2]);
    const context=['above','high'].includes(load.level)?'Volume is above your recent reference. Consider fewer sets today. ':
      failures?'The last session included failure work. Allow extra rest if needed. ':'';
    return context+answer[2];
  }
  function node(tag,text,cls){
    const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;
  }
  function fold(label){
    const d=node('details',null,'hfCheck');d.append(node('summary',label));return d;
  }
  function sources(){
    const d=fold('Sources & limitations');
    d.append(node('p','Compare the last seven days with the median of the previous four weeks that had mapped sets here. At least three active weeks are needed. Direct sets count as 1, supporting sets as ½. Missing logs can change the comparison.'),
      node('p','High means at least 1.5× that reference. This display rule, the set weights and glow timing are estimates. They cannot diagnose injury, overtraining or readiness. Activity uses its own adjustable set target.'),
      node('p','Failure can delay recovery. One study followed ten trained men doing squats and bench presses. It cannot predict your recovery time.'));
    for(const [name,url] of [
      ['Recovery after failure · controlled study','https://doi.org/10.1007/s00421-017-3725-7'],
      ['Training to failure · meta-analysis','https://doi.org/10.1016/j.jshs.2021.01.007'],
      ['Weekly volume · meta-analysis','https://doi.org/10.1080/02640414.2016.1210197'],
      ['Sprains and strains · NHS','https://www.nhs.uk/conditions/sprains-and-strains/']
    ]){
      const a=node('a',name+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';d.append(a);
    }
    return d;
  }
  const fmt=n=>Number(n.toFixed(2)).toString();
  function append(card,group,name,r,link,review){
    const {current,previous,ref,level}=r.week;
    const tag=node('strong',labels[level],'hfLoadLabel');tag.dataset.level=level;card.append(tag);
    const delta=ref!==null?current-ref:0;
    card.append(node('small',fmt(current)+' weighted sets · 7 days'+(ref===null?' · Need 3 prior active weeks':' · '+fmt(ref)+' usual ('+(delta>0?'+':'')+fmt(delta)+')')));
    if(previous>0)card.append(node('small','Previous 7 days · '+fmt(previous)+' sets '+(current>previous?'↗ Higher now':current<previous?'↘ Lower now':'→ Unchanged')));
    if(review){
      const b=node('button','Review workout note ↗','hfReport');b.type='button';b.onclick=review;card.append(b);
    }
    const check=fold('How does this area feel?');
    const select=node('select');select.setAttribute('aria-label','How does this area feel? '+name);
    select.add(new Option('Choose how it feels',''));
    for(const [id,title] of choices)select.add(new Option(title,id));
    const reply=node('p');reply.setAttribute('role','status');
    const key=group+'|'+r.last;
    const today=()=>new Date().toDateString();
    if(answers.get(key)?.day===today())select.value=answers.get(key).value;
    function update(){
      if(select.value)answers.set(key,{day:today(),value:select.value});else answers.delete(key);
      reply.textContent=suggestion(select.value,r.week,r.failures,!!review);
      reply.hidden=!reply.textContent;
    }
    select.onchange=update;update();
    check.append(select,reply,node('small','Only in this tab today. Choose the first option to clear.'));
    card.append(check);
    if(r.sessions.length){
      const log=fold('Recent sessions');
      for(const row of r.sessions.slice(0,3)){
        log.append(link(row),node('p',row.names.join(' · ')+' · '+fmt(row.sets)+' weighted sets'));
      }
      card.append(log);
    }
    card.append(sources());
  }
  root.hfRecoveryCheck={summarize,append,labels,suggestion,events};
})(globalThis);
