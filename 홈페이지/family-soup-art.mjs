// One renderer for the interactive pot and the downloadable family picture.
export function soupAppearance(s){
 return {broth:s.perillaAdded?['#d5aa68','#d6bc88','#e8d6b0'][s.perilla]:'#b97237',leaves:s.minariAdded?[5,13,25][s.minari]:0,seeds:s.perillaAdded?[28,65,120][s.perilla]:0};
}
export function drawSoup(canvas,state){
 const c=canvas.getContext('2d'),a=soupAppearance(state);
 c.clearRect(0,0,canvas.width,canvas.height);c.save();c.scale(canvas.width/620,canvas.height/504);
 const ellipse=(x,y,rx,ry,fill,stroke,line=4)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke();}};
 ellipse(310,464,210,18,'#49331e18');
 for(const x of [70,550]){ellipse(x,282,58,37,'#aa7045','#664025',9);ellipse(x,280,30,17,'#faf6ea','#664025',7);}
 const clay=c.createLinearGradient(0,200,0,455);clay.addColorStop(0,'#c29160');clay.addColorStop(1,'#805031');
 ellipse(310,312,240,140,clay,'#664025',8);
 ellipse(310,242,242,157,'#c48a54','#664025',9);
 ellipse(310,241,222,138,'#67442c');
 ellipse(310,245,210,124,a.broth,'#e2b171',4);
 c.save();c.beginPath();c.ellipse(310,245,206,120,0,0,Math.PI*2);c.clip();
 for(let i=0;i<24;i++){const t=i*2.399,r=35+(i%6)*27;ellipse(310+Math.cos(t)*r,245+Math.sin(t)*r*.55,4+(i%3),2.5,'#fff4cd70');}
 for(let i=0;i<3;i++){
  c.save();c.translate(215+i*67,285+(i%2)*19);c.rotate(-.35+i*.25);
  ellipse(0,0,53,23,'#cd8d53','#9c6538',3);ellipse(0,-5,47,17,'#f1bf85');
  c.strokeStyle='#d8965c';c.lineWidth=3;for(let j=-2;j<=2;j++){c.beginPath();c.moveTo(j*13-5,-15);c.lineTo(j*13+5,7);c.stroke();}c.restore();
 }
 for(let i=0;i<a.seeds;i++){const t=i*2.399,r=12+Math.sqrt(i/Math.max(a.seeds,1))*188;ellipse(310+Math.cos(t)*r,244+Math.sin(t)*r*.54,1.5,1,'#8b744e90');}
 for(let i=0;i<a.leaves;i++){
  const x=300+((i*47)%145),y=173+((i*31)%101),angle=-.9+((i*7)%12)*.13;
  c.save();c.translate(x,y);c.rotate(angle);c.strokeStyle='#73983c';c.lineWidth=4;c.beginPath();c.moveTo(0,48);c.lineTo(0,-17);c.stroke();
  for(let j=0;j<3;j++){for(const side of [-1,1]){c.save();c.translate(side*9,-16+j*16);c.rotate(side*.7);ellipse(0,0,10,18,i%3?'#4d812f':'#80a53e','#386626',1.5);c.restore();}}
  c.strokeStyle='#a9bf65';c.lineWidth=1.3;c.beginPath();c.moveTo(0,40);c.lineTo(0,-29);c.stroke();c.restore();
 }
 c.restore();
 c.strokeStyle='#dfb07e';c.lineWidth=4;c.beginPath();c.ellipse(310,239,232,147,0,Math.PI,Math.PI*2);c.stroke();
 c.restore();
}
