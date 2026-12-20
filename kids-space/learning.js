/* Offline English-language learning and age-aware question engine. */
(function(){
const rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=rand(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const pictures=[['cat','🐱'],['dog','🐶'],['sun','☀️'],['fish','🐟'],['apple','🍎'],['star','⭐'],['moon','🌙'],['bird','🐦'],['car','🚗'],['flower','🌷'],['red','🔴'],['blue','🔵'],['ball','⚽'],['egg','🥚'],['tree','🌳'],['book','📖'],['bee','🐝'],['cake','🍰'],['duck','🦆'],['train','🚂'],['banana','🍌'],['shoe','👟'],['rain','🌧️'],['key','🔑']];
const vocabulary=[['school','A place where children learn'],['friend','Someone you like and enjoy spending time with'],['happy','Feeling glad'],['water','A clear liquid we drink'],['bread','Food made from flour and baked'],['house','A building people live in'],['window','An opening with glass in a wall'],['chair','Something you sit on'],['green','The color of most leaves'],['yellow','The color of a ripe lemon'],['morning','The first part of the day'],['night','The time when it is dark outside'],['small','The opposite of big'],['big','The opposite of small'],['run','Move quickly on your feet'],['jump','Push yourself up into the air'],['cold','The opposite of hot'],['teacher','A person who helps students learn'],['library','A place to borrow books'],['pencil','Something you use to write and erase']];
const advanced=[
['beautiful','Look at that ___ rainbow!',['quiet','empty','heavy']],
['because','I wore my coat ___ it was cold.',['until','although','while']],
['together','We worked ___ as a team.',['tomorrow','yesterday','outside']],
['tomorrow','The day after today is ___.',['yesterday','tonight','Monday']],
['yesterday','The day before today was ___.',['tomorrow','tonight','next']],
['library','You can borrow books from a ___.',['bakery','station','garage']],
['different','These two shapes are not the same; they are ___.',['equal','identical','similar']],
['usually','I ___ brush my teeth before bed.',['neither','recent','until']],
['important','It is ___ to look both ways before crossing.',['empty','tiny','silent']],
['question','A sentence that asks for information is a ___.',['story','answer','command']],
['answer','A reply to a question is an ___.',['example','alphabet','animal']],
['weather','Rain, sunshine and wind are types of ___.',['music','sports','food']],
['between','The middle chair is ___ the other two.',['above','behind','without']],
['healthy','Eating a variety of nutritious foods helps you stay ___.',['broken','empty','late']],
['remember','The opposite of forget is ___.',['repeat','remove','return']],
['quiet','Please be ___ while the baby sleeps.',['noisy','bright','busy']],
['went','Yesterday I ___ to the park.',['go','going','goes']],
['children','The plural of child is ___.',['childs','childes','childrens']],
['their','The students packed ___ bags.',['there','they','them']],
['were','The birds ___ flying above the trees.',['was','is','be']]
];
function english(age,level){
const adjusted=level==='easy'?Math.max(3,age-2):level==='hard'?Math.min(12,age+2):age;
if(adjusted<=6){
 const entry=pictures[rand(0,pictures.length-1)],reverse=Math.random()<.32;
 const answer=entry[reverse?1:0],options=shuffle([answer,...shuffle(pictures.filter(v=>v!==entry)).slice(0,3).map(v=>v[reverse?1:0])]);
 return {subject:'english',prompt:reverse?'Find the picture: '+entry[0]:'Which word matches '+entry[1]+'?',answer,options};
}
if(adjusted<=9){
 const entry=vocabulary[rand(0,vocabulary.length-1)],answer=entry[0];
 return {subject:'english',prompt:'Which word means: '+entry[1]+'?',answer,options:shuffle([answer,...shuffle(vocabulary.filter(v=>v!==entry)).slice(0,3).map(v=>v[0])])};
}
const entry=advanced[rand(0,advanced.length-1)];
return {subject:'english',prompt:entry[1],answer:entry[0],options:shuffle([entry[0],...entry[2]])};
}
function math(age,level){let tier=level==='easy'?Math.max(3,age-2):level==='hard'?Math.min(12,age+2):age,a,b,answer,prompt;
if(tier<=4){a=rand(1,5);answer=a;prompt='How many stars? '+Array(a).fill('⭐').join(' ')}
else if(tier<=6){a=rand(1,10);b=rand(1,10);if(Math.random()<.5){answer=a+b;prompt=a+' + '+b+' = ?'}else{if(b>a)[a,b]=[b,a];answer=a-b;prompt=a+' − '+b+' = ?'}}
else if(tier<=8){a=rand(2,10);b=rand(2,10);if(Math.random()<.55){answer=a*b;prompt=a+' × '+b+' = ?'}else{a=rand(10,50);b=rand(1,20);answer=a+b;prompt=a+' + '+b+' = ?'}}
else if(tier<=10){a=rand(2,12);b=rand(2,12);answer=a;prompt=(a*b)+' ÷ '+b+' = ?'}
else{a=rand(2,20)*20;b=[10,20,25,50][rand(0,3)];answer=a*b/100;prompt='What is '+b+'% of '+a+'?'}
const opts=new Set([answer]);let span=answer>20?12:5;while(opts.size<4){opts.add(Math.max(0,answer+rand(-span,span)))}return{subject:'math',prompt,answer:String(answer),options:shuffle([...opts].map(String))}}
function question(subject,profile){const custom=(profile.custom||[]).filter(q=>q.subject===subject);if(custom.length&&Math.random()<.45){const q=custom[rand(0,custom.length-1)];return {...q,options:shuffle(q.options)}}return subject==='english'?english(profile.age,profile.level):math(profile.age,profile.level)}
window.Learning={question,math,english,shuffle};
})();
