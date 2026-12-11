(() => {
const themes={
 forest:{name:'Enchanted Forest',avatars:['fairy','wizard','princess'],items:['rainbow','crystal','fairy','horn','flower','magic-heart','magic-tiara','magic-cuff','rose','violet','sunflower','lily','butterfly','unicorn','angel','gold','peacock','new-moon','wizard','magic-rainbow','magic-crystal','magic-fairy']},
 pop:{name:'Pop Stars',avatars:['princess','robot','fairy'],items:['kpop-','stage-','magic-headphones','magic-heart','magic-cuff','magic-tiara','star','crystal','new-party','new-stars','new-heart']},
 sports:{name:'Sports World',avatars:[],items:['soccer-','magic-soccer','sports-']},
 space:{name:'Outer Space',avatars:['robot','alien'],items:['adventure-','new-space','new-stars','new-moon','star','ice','hero-','magic-crystal']},
 ocean:{name:'Ocean World',avatars:['mermaid','pirate'],items:['new-sea','new-tropical','new-pirate','pearl','blue','ice','crystal-','magic-crystal','new-frost']},
 heroes:{name:'Superheroes',avatars:['robot','wizard'],items:['hero-','new-rescue','new-darkbat','new-web','new-goldstar','new-fire','new-pilot','star','dragon','adventure-']},
 powers:{name:'Super Powers',avatars:[],items:[]},
 animals:{name:'Animal Kingdom',avatars:['lion','dino','dragon','penguin','fox','cat','bunny','bear','panda','unicorn','octopus'],items:['new-jungle','new-safari','new-cat','new-rabbit','new-fox','new-panda','butterfly','new-dot','new-tropical','peacock','dragon','new-garden','adventure-1']}
};
const id=new URLSearchParams(location.search).get('world')||'forest';
const theme=themes[id]||themes.forest;
window.ARWorld={id:themes[id]?id:'forest',...theme,match(kind,entry){const item=entry.split(':')[0];if(kind==='belt'||id==='powers')return false;if(kind==='ear')return id==='animals';if(id==='animals')return /^(new-(jungle|safari|cat|rabbit|fox|panda|dot|tropical)|butterfly|peacock|dragon)$/.test(item);if(/(?:cat|rabbit|fox|panda|jungle|safari|darkbat|dot|butterfly|unicorn|dragon|horn|peacock|tropical)/.test(item))return false;return theme.items.some(x=>item===x|| (x.endsWith('-')&&item.startsWith(x))||item==='new-'+x);}};
})();
