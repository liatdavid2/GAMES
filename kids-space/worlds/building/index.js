(()=>{const {base,el,button,intro,picture,label,paint,palette,colors}=CreativeWorlds.helpers;
CreativeWorlds.factories.building=(root,api)=>base(root,api,[['🏰 Palace',(p,k)=>RobotWorkshop(p,k,'palace')],['🚗 Car',(p,k)=>RobotWorkshop(p,k,'car')],['🤖 Robot',(p,k)=>RobotWorkshop(p,k)],['🚀 Spaceship',(p,k)=>RobotWorkshop(p,k,'space')]]);
})();