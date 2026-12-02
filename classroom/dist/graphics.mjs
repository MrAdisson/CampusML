const paths = {
  data:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M10 4v16"/>',
  vision:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.6"/><path d="m3 17 5-5 4 4 4-6 5 7"/>',
  home:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  book:'<path d="M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14"/>',
  flask:'<path d="M8 3h8m-6 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10"/>',
  note:'<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M9 3v18M3 7h4M3 12h4M3 17h4m10-9h-3"/>',
  code:'<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-14-2 18"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  play:'<path d="m8 4 12 8-12 8z" fill="currentColor" stroke="none"/>',
  user:'<circle cx="12" cy="8" r="3.5"/><path d="M4.5 21c0-8.5 15-8.5 15 0"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  layers:'<path d="m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  chip:'<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/><rect x="9" y="9" width="6" height="6"/>',
  check:'<path d="m4 12 5 5L20 6"/>', download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'
};
export const icon = (name,size=18) => '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
const line=(x,y,X,Y,attr='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" '+attr+'/>';
const circle=(x,y,r,attr='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+attr+'/>';
const poly=(points,attr)=>'<polygon points="'+points.map(p=>p.join(',')).join(' ')+'" '+attr+'/>';
const txt=(x,y,s,attr='')=>'<text x="'+x+'" y="'+y+'" '+attr+'>'+s+'</text>';
export function court(){
  const p=(u,v,z=0)=>[208+u*204-v*157,58+u*71+v*107-z];
  const face=(coords,style)=>poly(coords.map(c=>p(...c)),style);
  const stroke=(a,b,attr)=>line(...p(...a),...p(...b),attr);
  let grid='';
  for(let i=0;i<=12;i++)grid+=stroke([i/12,0],[i/12,1],'stroke="#69aa90" opacity=".29"')+stroke([0,i/12],[1,i/12],'stroke="#69aa90" opacity=".29"');
  function paddle(u,v,color){
    const U=u+.060,V=v+.315,H=16;
    return face([[u,v,H],[U,v,H],[U,V,H],[u,V,H]],'fill="'+color+'" stroke="#bafbd5"')+
      face([[u,V,H],[U,V,H],[U,V],[u,V]],'fill="#31957f" stroke="#a3e4c4"')+
      face([[U,v,H],[U,V,H],[U,V],[U,v]],'fill="#4ab998" stroke="#b2edca"');
  }
  const ball=p(.52,.46,40);
  return '<svg class="court-art" viewBox="20 8 420 258" role="img" aria-label="Terrain de raquette en perspective, balle en vol et trajectoire en pointillés"><g stroke-linejoin="round">'+
   face([[0,1],[1,1],[1,1,-7],[0,1,-7]],'fill="#184c41" stroke="#70bba0"')+face([[1,0],[1,1],[1,1,-7],[1,0,-7]],'fill="#256454" stroke="#70bba0"')+
   face([[0,0],[1,0],[1,1],[0,1]],'fill="#26614f" stroke="#b5e9be" stroke-width="1.5"')+grid+
   stroke([.5,0],[.5,1],'stroke="#caeac9" stroke-width="1.5" stroke-dasharray="5 5"')+
   paddle(.04,.55,'#99f1c1')+paddle(.90,.20,'#99f1c1')+
   '<path d="M120 144 Q184 108 '+ball.join(' ')+' T301 145" stroke="#e0f8ac" stroke-width="1.8" stroke-dasharray="5 5" fill="none"/>'+
   circle(...p(.52,.46),5,'fill="#143d31" opacity=".5"')+circle(...ball,7.5,'fill="#def78b" stroke="#edfcb9" stroke-width="2"')+
   '<g font-family="monospace" font-size="10" fill="#b3dbc8"><path d="M115 153 85 180H49M299 91l22-33h25" fill="none" stroke="#77a993" stroke-dasharray="3 3"/>'+txt(48,194,'agent')+txt(322,51,'action')+'</g></g></svg>';
}
export function netArt(live){
  const cols=[[55,[37,63,89]],[145,[20,49,78,107]],[235,[40,86]]];
  let edges='', nodes='';
  cols.forEach(([x,ys],i)=>ys.forEach((y,j)=>{
    if(i<2)cols[i+1][1].forEach((Y,k)=>{edges+=line(x,y,cols[i+1][0],Y,'stroke="#6792be" opacity="'+(.34+((k+j)%3)*.22)+'"');});
    nodes+=circle(x,y,7.2,'fill="'+(i===1?'#81aad7':'#bdd7ed')+'" stroke="#4e78a8" stroke-width="1.5"');
  }));
  return edges+nodes;
}
export function cover(type){
  let drawing='';
  if(type==='gradient'){
    for(let i=0;i<8;i++){
      const y=25+i*8.6;
      drawing+='<path d="M26 '+y+' C65 '+(y-5)+' 80 '+(y-16)+' 112 '+(y+3)+' S177 '+(y+37)+' 209 '+(y+5)+' Q235 '+(y-17)+' 270 '+(y-12)+'" fill="none" stroke="#69ad94" opacity="'+(.32+i*.055)+'"/>';
    }
    drawing+='<path d="m73 30 27 9 24 15 19 13 18 7" fill="none" stroke="#25745b" stroke-dasharray="4 3" stroke-width="2"/>';
    [[73,30],[100,39],[124,54],[143,67],[161,74]].forEach(([x,y],i)=>drawing+=circle(x,y,i===4?5:3.7,'fill="#27785e" stroke="#def3e6" stroke-width="1.5"'));
  }else if(type==='network')drawing=netArt();
  else if(type==='loop'){
   drawing='<g fill="none" stroke="#a47634" stroke-width="1.6"><path d="M83 47q55-49 120 0m-8-1 9 2-3-9M204 79q-55 48-120 0m8 1-9-2 3 9"/></g><g stroke="#aa7d3b" fill="#f3deaf"><rect x="47" y="44" width="58" height="35" rx="6"/><rect x="190" y="44" width="64" height="35" rx="6"/></g><g font-family="monospace" text-anchor="middle" fill="#73552c" font-size="13">'+txt(76,66,'Agent')+txt(222,66,'Env.')+txt(148,18,'action','font-size="10"')+txt(148,115,'récompense','font-size="10"')+'</g>';
  }else if(type==='bandits'){
    [49,127,205].forEach((x,i)=>{
      drawing+='<rect x="'+x+'" y="28" width="50" height="74" rx="8" fill="#d2e8de" stroke="#548674"/><rect x="'+(x+8)+'" y="40" width="34" height="28" rx="3" fill="#315c51"/>'+txt(x+25,59,['A','B','C'][i],'text-anchor="middle" fill="#effade" font-family="monospace"')+circle(x+25,84,5,'fill="#709d87"');
    });
  }else if(type==='navigation'||type==='planning'){
    for(let row=0;row<4;row++)for(let col=0;col<6;col++){
      const pit=row===3&&col>0&&col<5;
      const paint=pit?'#d8ae95':type==='planning'?'hsl(146 28% '+(88-3*(row+col))+'%)':'#e0eaf3';
      drawing+='<rect x="'+(64+col*28)+'" y="'+(12+row*27)+'" width="24" height="23" rx="3" fill="'+paint+'" stroke="#8ba79b"/>';
    }
    drawing+=type==='navigation'?'<path d="M76 104V77h140v27" fill="none" stroke="#447c91" stroke-width="3" stroke-dasharray="4 3"/>':'<g fill="#285944" text-anchor="middle" font-family="monospace">'+txt(132,82,'→')+txt(160,82,'→')+txt(188,82,'→')+txt(216,82,'↓')+'</g>';
  }else{
    drawing='<path d="M35 100h221M144 13v92" fill="none" stroke="#c0a3b8"/><path d="M44 97 195 30h57" fill="none" stroke="#a26996" stroke-width="3"/><path d="M195 30v70" stroke="#a26996" stroke-dasharray="4 4"/>';
  }
  return '<div class="cover '+type+'"><svg viewBox="0 0 295 130" aria-hidden="true">'+drawing+'</svg></div>';
}
