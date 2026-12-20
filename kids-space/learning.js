/* Offline age-aware question engine, no external APIs. */
(function(){
const rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=rand(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const words=[
[['cat','חתול','🐱'],['dog','כלב','🐶'],['sun','שמש','☀️'],['fish','דג','🐟'],['apple','תפוח','🍎'],['star','כוכב','⭐'],['moon','ירח','🌙'],['bird','ציפור','🐦'],['car','מכונית','🚗'],['flower','פרח','🌷'],['red','אדום','🔴'],['blue','כחול','🔵'],['ball','כדור','⚽'],['egg','ביצה','🥚'],['tree','עץ','🌳'],['book','ספר','📖']],
[['school','בית ספר'],['friend','חבר'],['happy','שמח'],['water','מים'],['bread','לחם'],['house','בית'],['window','חלון'],['chair','כיסא'],['green','ירוק'],['yellow','צהוב'],['morning','בוקר'],['night','לילה'],['small','קטן'],['big','גדול'],['run','לרוץ'],['jump','לקפוץ']],
[['beautiful','יפה'],['because','מפני ש'],['together','ביחד'],['tomorrow','מחר'],['yesterday','אתמול'],['library','ספרייה'],['different','שונה'],['usually','בדרך כלל'],['important','חשוב'],['question','שאלה'],['answer','תשובה'],['weather','מזג אוויר'],['between','בין'],['healthy','בריא'],['remember','לזכור'],['quiet','שקט']]
];
function english(age,level){let tier=level==='easy'?0:level==='hard'?2:age<=6?0:age<=9?1:2;let pool=words[tier],entry=pool[rand(0,pool.length-1)],reverse=tier>0&&Math.random()<.45;let idx=reverse?1:0,answer=entry[idx];let opts=[answer,...shuffle(pool.filter(v=>v!==entry)).slice(0,3).map(v=>v[idx])];return {subject:'english',prompt:reverse?'מה הפירוש של '+entry[0]+'?':(entry[2]||'')+' איך אומרים '+entry[1]+' באנגלית?',answer,options:shuffle(opts)}}
function math(age,level){let tier=level==='easy'?Math.max(3,age-2):level==='hard'?Math.min(12,age+2):age, a,b,answer,prompt;
if(tier<=4){a=rand(1,5);answer=a;prompt='כמה יש? '+Array(a).fill('⭐').join(' ')}
else if(tier<=6){a=rand(1,10);b=rand(1,10);if(Math.random()<.5){answer=a+b;prompt=a+' + '+b+' = ?'}else{if(b>a)[a,b]=[b,a];answer=a-b;prompt=a+' − '+b+' = ?'}}
else if(tier<=8){a=rand(2,10);b=rand(2,10);if(Math.random()<.55){answer=a*b;prompt=a+' × '+b+' = ?'}else{a=rand(10,50);b=rand(1,20);answer=a+b;prompt=a+' + '+b+' = ?'}}
else if(tier<=10){a=rand(2,12);b=rand(2,12);answer=a;prompt=(a*b)+' ÷ '+b+' = ?'}
else{a=rand(2,10)*10;b=[10,20,25,50][rand(0,3)];a=Math.round(a/4)*4;answer=a*b/100;prompt='כמה זה '+b+'% מתוך '+a+'?'}
const opts=new Set([answer]);let span=answer>20?12:5;while(opts.size<4){opts.add(Math.max(0,answer+rand(-span,span)))}return{subject:'math',prompt,answer:String(answer),options:shuffle([...opts].map(String))}}
function question(subject,profile){const custom=(profile.custom||[]).filter(q=>q.subject===subject);if(custom.length&&Math.random()<.45){const q=custom[rand(0,custom.length-1)];return {...q,options:shuffle(q.options)}}return subject==='english'?english(profile.age,profile.level):math(profile.age,profile.level)}
window.Learning={question,math,english,shuffle};
})();
