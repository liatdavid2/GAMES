(() => {
const themes={
 forest:{name:'Enchanted Forest',avatars:['unicorn','fairy','wizard','princess','dragon'],items:['rainbow','crystal','fairy','horn','flower','magic-heart','magic-tiara','magic-cuff','magic-buckle','rose','violet','sunflower','lily','butterfly','unicorn','angel','gold','peacock','new-moon','wizard','magic-rainbow','magic-crystal','magic-fairy']},
 pop:{name:'Pop Stars',avatars:['princess','robot','fairy'],items:['kpop-','stage-','magic-headphones','magic-heart','magic-cuff','magic-tiara','star','crystal','new-party','new-stars','new-heart']},
 sports:{name:'Sports World',avatars:[],items:['soccer-','magic-soccer','sports-']},
 space:{name:'Outer Space',avatars:['robot','alien'],items:['adventure-','new-space','new-stars','new-moon','star','ice','hero-','magic-crystal']},
 ocean:{name:'Ocean World',avatars:['mermaid','octopus','pirate','penguin'],items:['new-sea','new-tropical','new-pirate','pearl','blue','ice','crystal-','magic-crystal','new-frost']},
 heroes:{name:'Superheroes',avatars:['robot','dragon','wizard'],items:['hero-','new-rescue','new-darkbat','new-web','new-goldstar','new-fire','new-pilot','star','dragon','adventure-']},
 animals:{name:'Animal Kingdom',avatars:['lion','dino','dragon','penguin','fox','cat','bunny','bear','panda'],items:['new-jungle','new-safari','new-cat','new-rabbit','new-fox','new-panda','butterfly','new-dot','new-tropical','peacock','dragon','new-garden','adventure-1']}
};
const id=new URLSearchParams(location.search).get('world')||'forest';
const theme=themes[id]||themes.forest;
window.ARWorld={id:themes[id]?id:'forest',...theme,match(kind,entry){const item=entry.split(':')[0];if(kind==='ear')return id==='animals'||id==='forest';return theme.items.some(x=>item===x|| (x.endsWith('-')&&item.startsWith(x))||item==='new-'+x);}};
})();
