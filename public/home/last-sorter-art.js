// Artwork taken unchanged from Filemon's own game, Last Sorter: robot, monsters and city.
// Call lastSorterArt(ctx) once; it draws everything with code, no image files.
function lastSorterArt(g) {
const Q = 1, tiles = {};
function circ(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function rr(x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.fill()}
/* sprite digambar sekali: garis tebal, gradasi, kilau */
const INK='#070918';
function sprite(w,h,fn){const c=document.createElement('canvas');c.width=w*3;c.height=h*3;const x=c.getContext('2d');x.scale(3,3);x.translate(w/2,h/2);x.lineJoin=x.lineCap='round';fn(x);return{c,w,h}}
function white(s){const c=document.createElement('canvas');c.width=s.c.width;c.height=s.c.height;const x=c.getContext('2d');x.drawImage(s.c,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);return{c,w:s.w,h:s.h}}
function blit(s,x,y){g.drawImage(s.c,x-s.w/2,y-s.h/2,s.w,s.h)}
function grad(x,a,b,y0,y1){const q=x.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q}
function shape(x,d,fill,lw=3){const p=typeof d==='string'?new Path2D(d):d;x.fillStyle=fill;x.fill(p);if(lw){x.strokeStyle=INK;x.lineWidth=lw;x.stroke(p)}}
function box(x,l,t,w,h,r,fill,lw=3){const p=new Path2D();p.roundRect?p.roundRect(l,t,w,h,r):p.rect(l,t,w,h);shape(x,p,fill,lw)}
function dot(x,cx,cy,r,fill,lw=0){const p=new Path2D();p.arc(cx,cy,r,0,7);shape(x,p,fill,lw)}
function face(x,y,s,mood){for(const k of [-1,1]){dot(x,k*s,y,s*.62,'#fff',2);dot(x,k*s*.82,y+s*.12,s*.3,INK);x.strokeStyle=INK;x.lineWidth=2.5;x.beginPath();x.moveTo(k*s*1.7,y-s);x.lineTo(k*s*.3,y-s*.45);x.stroke()}
  if(mood){shape(x,`M${-s} ${y+s*1.2} Q0 ${y+s*.7} ${s} ${y+s*1.2} Q0 ${y+s*2.100} ${-s} ${y+s*1.2}Z`,INK,0);shape(x,`M${-s*.5} ${y+s*1.050}l${s*.25} ${s*.4} ${s*.25}-${s*.45}M${s*.1} ${y+s}l${s*.25} ${s*.45} ${s*.2}-${s*.35}`,'#fff',0)}}
const SP={
 bag:sprite(46,46,x=>{shape(x,'M-15 15Q-21-7-6-10L-13-19 0-13 13-19 6-10Q21-7 15 15Q0 20-15 15Z',grad(x,'#f4fbff','#8fa9d6',-18,18));x.strokeStyle='#ffffffaa';x.lineWidth=2;x.beginPath();x.moveTo(-11,8);x.quadraticCurveTo(-13,-2,-7,-6);x.stroke();face(x,0,5,true)}),
 can:sprite(36,42,x=>{box(x,-11,-16,22,32,6,grad(x,'#ff9a5c','#e0316a',-16,16));box(x,-12,-18,24,6,3,'#dfe8f5',2);box(x,-12,12,24,6,3,'#9fb0cc',2);box(x,-9,-9,4,18,2,'#ffffff66',0);face(x,-2,4.5,true)}),
 drum:sprite(58,62,x=>{box(x,-20,-25,40,50,10,grad(x,'#ffe066','#d97b12',-25,25));box(x,-22,-17,44,6,3,'#6b4a12',2);box(x,-22,14,44,6,3,'#6b4a12',2);face(x,-4,7,true);dot(x,0,-25,6,'#7dff6a',2);dot(x,9,-27,3,'#7dff6a',1.5)}),
 king:sprite(150,170,x=>{box(x,-17,-70,34,24,6,'#2a79d6');dot(x,0,4,52,grad(x,'#a8f0ff','#2d6fd2',-48,56),4);box(x,-34,-30,9,46,5,'#ffffff55',0);face(x,-4,17,true);shape(x,'M-32-54-38-84-17-69 0-88 17-69 38-84 32-54Z',grad(x,'#fff08a','#f59b00',-86,-54),4);dot(x,0,-66,5,'#ff5cc8',2)}),
 med:sprite(150,150,x=>{dot(x,-28,22,32,grad(x,'#e0475f','#7a1638',-10,54),4);dot(x,28,22,32,grad(x,'#e0475f','#7a1638',-10,54),4);dot(x,0,-8,42,grad(x,'#ff8095','#b51f48',-50,34),4);box(x,-7,-45,14,28,3,'#fff',2);box(x,-14,-38,28,14,3,'#fff',2);face(x,4,16,true)}),
 slime:sprite(52,46,x=>{shape(x,'M-20 14C-26-2-14-18 0-18S26-2 20 14Q14 21 8 15Q2 22-6 16Q-14 22-20 14Z',grad(x,'#d8ff7a','#3f9e2c',-18,18));dot(x,-11,-7,3.5,'#ffffffaa');dot(x,10,9,3,'#2f7a2099');face(x,-1,6,true);shape(x,'M4-18q6-7 13-3q-6 6-13 3Z','#ffd04d',2)}),
 mini:sprite(28,26,x=>{shape(x,'M-10 7C-13-3-7-9 0-9S13-3 10 7Q5 12 0 8Q-5 12-10 7Z',grad(x,'#d8ff7a','#4cae33',-9,10),2.5);face(x,-1,3.5)}),
 bottle:sprite(36,54,x=>{box(x,-6,-24,12,8,2,'#2f7bff',2);shape(x,'M-6-17H6Q6-10 12-6V18Q12 23 6 23H-6Q-12 23-12 18V-6Q-6-10-6-17Z',grad(x,'#c8f6ff','#2fa8d8',-17,23));box(x,-12,8,24,9,1,'#ff5cc8',2);box(x,-8,-4,4,10,2,'#ffffff99',0);face(x,-2,4.5,true)}),
 battery:sprite(38,48,x=>{box(x,-6,-22,12,6,2,'#c9d6e2',2);box(x,-13,-17,26,37,6,grad(x,'#4a4f7d','#20234a',-17,20));box(x,-13,-17,26,13,5,'#ff2e63',2.5);shape(x,'M3 3l-9 10h6l-2 8 9-11H1z','#ffd04d',2);face(x,-6,4.5)}),
 tire:sprite(52,52,x=>{for(let i=0;i<12;i++){x.save();x.rotate(i*.5236);box(x,-4,-25,8,7,2,'#2c3052',2);x.restore()}dot(x,0,0,20,grad(x,'#555b8a','#1d2040',-20,20),3);dot(x,0,0,12,grad(x,'#eef2ff','#8d93c4',-12,12),2.5);face(x,-2,4.5,true)}),
 syringe:sprite(34,54,x=>{x.rotate(.25);x.strokeStyle='#dfe6ff';x.lineWidth=2.5;x.beginPath();x.moveTo(0,14);x.lineTo(0,25);x.stroke();box(x,-10,-25,20,5,2,'#c9d6e2',2);box(x,-3,-21,6,8,1,'#c9d6e2',2);box(x,-10,-14,20,29,5,'#eef8ff');box(x,-8,0,16,13,3,'#ff5cc8',0);face(x,-6,3.8,true)}),
 tv:sprite(160,150,x=>{x.strokeStyle=INK;x.lineWidth=5;x.beginPath();x.moveTo(-18,-44);x.lineTo(-36,-68);x.moveTo(18,-44);x.lineTo(36,-68);x.stroke();dot(x,-36,-68,7,'#ff5cc8',3);dot(x,36,-68,7,'#4dffb0',3);for(const k of[-1,1]){box(x,k*66-9,-10,18,48,8,'#4a3d7a');box(x,k*30-14,44,28,20,6,'#2c2452')}box(x,-58,-46,116,94,18,grad(x,'#b79bff','#4b2ea8',-46,48),4);box(x,-45,-34,90,70,12,'#0b0e24');x.strokeStyle='#4de3ff33';x.lineWidth=2;for(let y=-28;y<34;y+=8){x.beginPath();x.moveTo(-40,y);x.lineTo(40,y);x.stroke()}face(x,-6,14,true)}),
 queen:sprite(150,140,x=>{shape(x,'M-62 46C-78 4-46-46 0-46S78 4 62 46Q46 64 30 50Q14 68-6 52Q-28 68-44 50Q-56 62-62 46Z',grad(x,'#e4ff8a','#3a9a2b',-46,56),4);dot(x,-34,-12,10,'#ffffff99');dot(x,-44,6,5,'#ffffff77');dot(x,36,28,9,'#2f7a2088');dot(x,-26,32,6,'#2f7a2088');face(x,0,17,true);shape(x,'M-30-40L-34-62-15-50 0-68 15-50 34-62 30-40Q0-52-30-40Z','#ff5cc8',4);dot(x,0,-52,6,'#fff',2)}),
 octo:sprite(160,150,x=>{x.lineCap='round';for(const [a,b,c,d] of [[-30,20,-78,30],[-22,34,-56,68],[-6,38,-16,70],[30,20,78,30],[22,34,56,68],[6,38,16,70]]){const q=new Path2D(`M${a} ${b}Q${c} ${d-30} ${c} ${d}`);x.strokeStyle=INK;x.lineWidth=22;x.stroke(q);x.strokeStyle='#5b3b9c';x.lineWidth=15;x.stroke(q);dot(x,c,d,4,'#d9b8ff')}shape(x,'M-48 30C-62-20-36-66 0-66S62-20 48 30Q24 48 0 42Q-24 48-48 30Z',grad(x,'#a874e8','#2e1c5c',-66,46),4);dot(x,-24,-40,12,'#ffffff55');dot(x,-8,-52,5,'#ffffff77');face(x,-8,16,true)}),
 smoke:sprite(160,160,x=>{for(const k of[-1,1]){box(x,k*34-12,-70,24,48,4,grad(x,'#c9cfe0','#5a6180',-70,-22));box(x,k*34-15,-74,30,10,3,'#ff5d6c');dot(x,k*34+k*8,-72,0,'#0000')}for(const k of[-1,1]){box(x,k*58-14,0,28,44,10,'#7a3b1d');dot(x,k*58,46,13,'#3a3f5c',3)}box(x,-50,-30,100,92,18,grad(x,'#ffb356','#b4431a',-30,62),4);for(const k of[-36,36])for(const j of[-18,48])dot(x,k,j,4,'#ffe0a8',2);dot(x,0,30,19,'#070918',3);dot(x,0,30,13,'#ffd04d');dot(x,0,30,6,'#fff');face(x,-8,14,false)}),
 banana:sprite(40,44,x=>{shape(x,'M-3-19Q4-20 4-14Q19 4 15 18Q8 12 3 14Q1 22-6 19Q-6 13-9 12Q-15 13-17 17Q-19 0-5-13Z',grad(x,'#fff27a','#e0a200',-20,20));box(x,-4,-21,6,6,2,'#6b4a12',2);dot(x,8,6,1.6,'#8a5a10');dot(x,-11,7,1.3,'#8a5a10');face(x,-1,4.5,true)}),
 box:sprite(56,54,x=>{box(x,-21,-18,42,40,5,grad(x,'#f0bd7e','#a96a30',-18,22));shape(x,'M-21-18L-26-26-6-23 0-18ZM21-18L26-26 6-23 0-18Z','#f7cf97',2.5);box(x,-5,-18,10,13,1,'#c98a48',2);face(x,3,6.5,true)}),
 phone:sprite(34,50,x=>{box(x,-12,-21,24,42,6,grad(x,'#a99bff','#4330a8',-21,21));box(x,-9,-15,18,29,2,'#0b0e24',0);x.strokeStyle='#dffaff';x.lineWidth=1.4;x.stroke(new Path2D('M-9-7l7 6-4 4 8 7'));face(x,-3,4,true);dot(x,0,18,1.8,'#dfe6ff')}),
 bot:sprite(52,60,x=>{dot(x,-10,17,7,'#232a55',3);dot(x,10,17,7,'#232a55',3);box(x,-22,-1,8,15,4,'#2fc98a');box(x,14,-1,8,15,4,'#2fc98a');box(x,-16,-14,32,31,11,grad(x,'#9dffd4','#17b877',-14,17));box(x,-12,-9,24,15,6,INK,0);x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.moveTo(0,-14);x.lineTo(0,-22);x.stroke();dot(x,0,-23,4.5,'#ffd04d',2.5);x.strokeStyle='#04503a';x.lineWidth=2;x.stroke(new Path2D('M-4 12l4-4 4 4'));box(x,-12,-12,10,3,1.5,'#ffffffaa',0)})
};
/* lapisan detail + pencahayaan di atas sprite dasar */
function detail(k,fn){const s=SP[k],x=s.c.getContext('2d');x.save();x.lineJoin=x.lineCap='round';fn(x);x.restore()}
function line(x,d,c,w=2){x.strokeStyle=c;x.lineWidth=w;x.stroke(new Path2D(d))}
function label(x,t,a,b,size,c){x.fillStyle=c;x.font=`900 ${size}px sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(t,a,b)}
function behind(x,fn){x.save();x.globalCompositeOperation='destination-over';fn();x.restore()}
function volume(k){const s=SP[k],x=s.c.getContext('2d');x.save();x.globalCompositeOperation='source-atop';const r=Math.max(s.w,s.h)*.7,q=x.createRadialGradient(-s.w*.2,-s.h*.25,2,0,0,r);q.addColorStop(0,'#ffffff55');q.addColorStop(.45,'#ffffff00');q.addColorStop(1,'#14053088');x.fillStyle=q;x.fillRect(-s.w/2,-s.h/2,s.w,s.h);x.restore()}
detail('bag',x=>{line(x,'M-12 11q3-6 1-12M12 12q-4-5-2-13M-4 15q4-3 9 0','#5d74a8',1.4);box(x,-7,-13,14,5,2,'#ff2e63',1.8);shape(x,'M-5-11l-7 6 8-2M5-11l8 6-9-2','#ff2e63',1.4);label(x,'♻',9,10,7,'#3d8f6b')});
detail('can',x=>{box(x,-11,6,22,6,1,'#ffffffdd',1.2);label(x,'SODA',0,9.200,5.500,'#c4245c');box(x,-4,-19,8,3,1.500,'#9fb0cc',1.400);line(x,'M7-9l-3 3 4 3','#7a1638',1.400);shape(x,'M8-12q4 6 1 8q-4-1-1-8z','#9ff3ff',1)});
detail('slime',x=>{box(x,-17,4,8,5,2,'#ffffff99',1.200);dot(x,13,3,3,'#c9d6e2',1.200);dot(x,13,3,1,'#5a6180');for(const [a,b,r] of[[-13,8,2],[16,11,1.500],[2,-14,1.700],[-4,13,1.300]])dot(x,a,b,r,'#f4ffd0aa');shape(x,'M-18 13q-1 9-4 7q-1-4 1-8z','#7fcf45',1.500)});
detail('mini',x=>{dot(x,-4,-4,2,'#ffffffaa');dot(x,6,4,1.200,'#f4ffd0')});
detail('bottle',x=>{label(x,'PET',0,12.500,7,'#fff');for(const [a,b,r] of[[-6,4,1.500],[7,-4,1.200],[5,19,1.700]])dot(x,a,b,r,'#ffffffcc');line(x,'M-6-22h12M-6-20h12','#9fd0ff',1);line(x,'M-11 3q11 5 22 0','#ffffff88',1.400)});
detail('drum',x=>{dot(x,0,7.500,6.500,'#ffd04d',2);for(let i=0;i<3;i++){const a=i*2.094-1.570;x.fillStyle=INK;x.beginPath();x.moveTo(0,7.500);x.arc(0,7.500,5.200,a-.5,a+.5);x.fill()}dot(x,0,7.500,1.500,'#ffd04d');for(const a of[-16,16])for(const b of[-21,-10,10,21])dot(x,a,b,1.500,'#fff3b0',.8);shape(x,'M-16-24q4 9 7 1q3 14 8 0l5-1v-2h-20z','#7dff6a',1.500)});
detail('battery',x=>{for(let i=-11;i<11;i+=7)shape(x,`M${i} 14h4l-4 5h-4z`,'#ffd04d',0);label(x,'+',-7,-11,9,'#fff');label(x,'−',7,-11,9,'#fff');line(x,'M-15-8l-3 4 3 2-3 5M15-12l3 5-3 2 3 4','#fff6b0',1.600)});
detail('tire',x=>{for(let i=0;i<6;i++){const a=i*1.047;dot(x,Math.cos(a)*9.500,Math.sin(a)*9.500,1.300,'#3a3f66')}for(let i=0;i<6;i++){const a=i*1.047+.5;x.save();x.rotate(a);shape(x,'M-3-19L0-26 3-19z','#dfe6ff',1.500);x.restore()}});
detail('syringe',x=>{x.rotate(.25);for(let y=-11;y<12;y+=4)line(x,`M4 ${y}h5`,'#5a6180',1);dot(x,-4,7,1.400,'#ffffffcc');dot(x,3,10,1,'#ffffffcc');x.save();x.rotate(-.5);box(x,-9,-1,11,4,2,'#f2c69a',1.200);x.restore();dot(x,0,26,1.800,'#ff5cc8',1)});
detail('king',x=>{behind(x,()=>shape(x,'M-40-14Q-72 30-58 68L-30 52 0 70 30 52 58 68Q72 30 40-14Z','#c2185b',4));for(const [a,c] of[[-20,'#4de3ff'],[0,'#ff2e63'],[20,'#4dffb0']])dot(x,a,-59,4,c,2);for(const [a,b,c] of[[-26,38,'#ff5d6c'],[0,44,'#ffd04d'],[26,38,'#4dffb0']]){dot(x,a,b,8,c,2.500);label(x,'♻',a,b,9,INK)}line(x,'M-42 22q8 14 16 16M34 40q10-8 13-20','#1b4f9e',3)});
detail('queen',x=>{for(const k of[-1,1])for(let i=0;i<3;i++)line(x,`M${k*(24+i*5)} ${-15+i*2}l${k*6} ${-7+i*2}`,INK,2.500);box(x,-54,14,18,12,4,'#ffffffaa',2);dot(x,46,8,8,'#c9d6e2',2);dot(x,46,8,3,'#5a6180');for(const [a,b,r] of[[-52,30,4],[52,36,5],[14,48,4],[-14,44,3],[30,-22,5]])dot(x,a,b,r,'#f4ffd0aa',1.500);dot(x,-26,6,7,'#ff5cc866');dot(x,26,6,7,'#ff5cc866')});
detail('med',x=>{behind(x,()=>{line(x,'M-40-4Q-72-20-60-52',INK,9);line(x,'M-40-4Q-72-20-60-52','#9ff3ff',5);box(x,-72,-72,24,26,6,'#dff8ff',3);box(x,-69,-60,18,11,3,'#ff5d6c',0)});for(const [a,b] of[[30,-22],[-36,34]]){x.save();x.translate(a,b);x.rotate(.7);box(x,-11,-4,22,8,4,'#f2c69a',2);box(x,-3,-3,6,6,1,'#d9a778',0);x.restore()}line(x,'M14 36l22 6M18 32l-2 9M25 34l-2 9M32 36l-2 9','#4a0d20',2);dot(x,32,8,9,'#ffd04d',2);label(x,'☣',32,8.500,13,INK)});
detail('octo',x=>{for(const [a,b] of[[-64,24],[-44,46],[-14,56],[64,24],[44,46],[14,56]]){dot(x,a,b,3.500,'#d9b8ff',1.200)}x.strokeStyle='#ffd04d';x.lineWidth=3.500;x.beginPath();x.arc(17,-9,15,0,7);x.stroke();line(x,'M31-3q8 14 2 28','#ffd04d',1.800);box(x,-24,-74,48,9,3,'#141030',3);box(x,-15,-74,30,4,1,'#ff5cc8',0);for(const [a,b] of[[-30,24],[28,30],[0,36]])shape(x,`M${a} ${b}q7 12 0 15q-7-3 0-15z`,'#120a24',0)});
detail('tv',x=>{line(x,'M-44-34l18 16-8 7 16 13M45 36l-14-9 3-9','#dffaff',1.800);for(const [b,c] of[[-26,'#ff5d6c'],[-12,'#ffd04d'],[2,'#4dffb0']])dot(x,51,b,4,c,2);for(let y=14;y<34;y+=6)line(x,`M47 ${y}h9`,INK,2.500);label(x,'ERROR',-20,26,10,'#ff5d6c');behind(x,()=>{line(x,'M-50 30q-28 12-20 40M50 30q28 14 16 40',INK,8);line(x,'M-50 30q-28 12-20 40M50 30q28 14 16 40','#4dffb0',3)})});
detail('smoke',x=>{for(const a of[-30,30]){dot(x,a,48,9,'#eef2ff',2.500);line(x,`M${a} 48l${a<0?4:-3}-5`,'#ff2e63',2)}for(let i=-42;i<42;i+=14)shape(x,`M${i} -27h7l-7 8h-7z`,INK,0);box(x,-27,4,54,5,2,'#5a2410',0);line(x,'M-50 6h-6v30h8M50 6h6v30h-8','#8d93c4',5);for(const a of[-34,34])label(x,'CO₂',a,-52,9,INK)});
detail('bot',x=>{behind(x,()=>{box(x,-20,-18,40,24,7,'#2b4f9e',3);box(x,-23,-20,8,8,3,'#ffd04d',2);box(x,15,-20,8,8,3,'#ffd04d',2)});for(const k of[-1,1]){dot(x,k*16,-6,6,'#eafff5',2.500);dot(x,k*16,-6,2,'#17b877');box(x,k*10-7,15,14,7,3.500,'#232a55',2);for(const d of[-4,0,4])dot(x,k*10+d,18.500,1,'#8d93c4')}dot(x,0,10,5.500,'#eafff5',1.800);label(x,'♻',0,10.300,8,'#0b8a57');line(x,'M-9-6q4-2 9-2','#ffffff99',1.500);for(const k of[-1,1])box(x,k*17-2,-3,4,7,2,'#ffd04d',1.500)});
for(const k in SP)volume(k);
const WH={};for(const k of ['bag','can','drum','king','med','slime','mini','bottle','battery','tire','syringe','tv','queen','octo','smoke','banana','box','phone'])WH[k]=white(SP[k]);
const glows={};
function glow(x,y,r,c){if(r<[60,28,0][Q])return;let s=glows[c];if(!s){s=glows[c]=document.createElement('canvas');s.width=s.height=64;const q=s.getContext('2d'),gr=q.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,c+'aa');gr.addColorStop(1,c+'00');q.fillStyle=gr;q.fillRect(0,0,64,64)}g.drawImage(s,x-r,y-r,r*2,r*2)}
function shadow(x,y,r){g.fillStyle='#0006';g.beginPath();g.ellipse(x,y,r,r*.35,0,0,7);g.fill()}
const ZONES=[
 {name:'PUSAT KOTA',road:'#343a78',a:'#5862a8',b:'#525ca0',line:'#8d97dc',dust:'#8dffce',roof:['#7a4fb5','#c2528b','#3f7fc4','#d9824f'],green:'#2f9a72'},
];
function tile(z,v){
  const key=z*10+v;if(tiles[key])return tiles[key];
  const Z=ZONES[z],c=document.createElement('canvas');c.width=c.height=800;const x=c.getContext('2d');x.scale(2,2);
  let seed=key*97+13;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const q=(l,t,w,h,r,f)=>{x.fillStyle=f;x.beginPath();x.roundRect?x.roundRect(l,t,w,h,r):x.rect(l,t,w,h);x.fill()},o=(a,b,r,f)=>{x.fillStyle=f;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
  const tree=(a,b,r)=>{o(a+7,b+10,r,'#0004');o(a,b,r,Z.green);o(a-r*.3,b-r*.3,r*.62,'#ffffff1f');o(a-r*.45,b-r*.45,r*.25,'#ffffff33');for(let i=0;i<5;i++)o(a+(R()-.5)*r*1.3,b+(R()-.5)*r*1.3,2,'#0003')};
  q(0,0,400,400,0,Z.road);
  for(let i=0;i<420;i++){x.fillStyle=R()<.5?'#ffffff0d':'#0000001f';x.fillRect(R()*400,R()*400,2,2)}
  // trotoar dengan pinggiran timbul
  q(44,48,312,312,24,'#00000040');q(42,40,316,316,24,Z.line);q(47,45,306,306,19,Z.a);
  x.strokeStyle='#00000018';x.lineWidth=1.5;for(let i=78;i<348;i+=30){x.beginPath();x.moveTo(i,45);x.lineTo(i,351);x.moveTo(47,i);x.lineTo(353,i);x.stroke()}
  x.fillStyle='#ffe58acc';for(let i=8;i<400;i+=44){x.fillRect(i,18,22,4);x.fillRect(18,i,4,22)}
  x.fillStyle='#ffffff88';for(let i=0;i<6;i++){q(150+i*18,3,9,34,2,'#ffffff70');q(3,150+i*18,34,9,2,'#ffffff70')}
  if(v===0){ // taman
    q(88,86,224,224,30,Z.green);q(96,94,208,208,24,'#00000022');
    x.strokeStyle=Z.line+'cc';x.lineWidth=22;x.beginPath();x.moveTo(88,200);x.quadraticCurveTo(200,150,312,215);x.stroke();
    for(let i=0;i<90;i++){x.fillStyle=R()<.8?'#ffffff33':['#ffd04d','#ff8ac2','#fff'][i%3];x.fillRect(96+R()*206,94+R()*206,2,4)}
    for(const [a,b,r] of [[130,128,28],[265,135,32],[142,262,30],[268,268,24]])tree(a,b,r);
  }else if(v===1){ // atap gedung
    for(const [l,t,w,h,i] of [[72,70,122,150,0],[212,70,116,104,1],[72,238,122,92,2],[212,192,116,138,3]]){
      q(l+10,t+14,w,h,10,'#0005');q(l,t,w,h,10,Z.roof[i]);q(l+7,t+7,w-14,h-14,6,'#00000026');q(l,t,w,7,4,'#ffffff44');
      for(let k=0;k<3;k++){const a=l+16+R()*(w-52),b=t+18+R()*(h-52);q(a+3,b+4,24,20,4,'#0004');q(a,b,24,20,4,'#dfe4f4');o(a+12,b+10,6,'#8a92b8')}
    }
  }else if(v===2){ // alun-alun
    o(200,202,104,'#0000002e');o(200,198,100,Z.line);o(200,198,88,Z.b);x.strokeStyle='#ffffff66';x.lineWidth=4;for(const r of [74,52]){x.setLineDash([14,9]);x.beginPath();x.arc(200,198,r,0,7);x.stroke()}x.setLineDash([]);
    o(200,198,34,'#2aa7d8');o(200,198,24,'#6fe0ff');o(192,190,8,'#ffffffaa');
    for(const [a,b] of [[86,84],[314,84],[86,312],[314,312]])tree(a,b,22);
  }else{ // parkiran dan kios
    x.strokeStyle='#ffffff77';x.lineWidth=3;for(let i=82;i<=318;i+=59){x.beginPath();x.moveTo(i,76);x.lineTo(i,158);x.stroke()}
    for(const [a,col] of [[90,Z.roof[0]],[208,Z.roof[1]],[267,Z.roof[2]]]){q(a+6,82,44,76,13,'#0004');q(a,74,44,76,13,col);q(a+6,90,32,19,6,'#182048');q(a+6,124,32,13,5,'#182048');q(a+8,111,28,11,3,'#ffffff2e');o(a+10,77,3,'#fff3b0');o(a+34,77,3,'#fff3b0')}
    for(const [a,col] of [[82,Z.roof[3]],[216,Z.roof[1]]]){q(a+7,236,104,82,8,'#0004');q(a,228,104,82,8,'#f2f2f8');for(let i=0;i<6;i++)q(a+i*17.4,228,17.4,52,2,i%2?'#fff':col);for(let i=0;i<6;i++)o(a+8.7+i*17.4,280,8.7,i%2?'#fff':col);q(a+12,292,80,12,3,'#8a92b8')}
  }
  for(let i=0;i<10;i++){const a=R()*380+10,b=R()*380+10;x.save();x.translate(a,b);x.rotate(R()*6);q(-5,-3,10,6,2,['#ffffff88','#ff8a5c88','#4dffb077','#ffd04d77'][i%4]);x.restore()}
  o(372,200+R()*100,14,'#0006');o(372,200,0,'#000');
  return tiles[key]=c;
}
let baked=-1;
return { SP, WH, INK, circ, rr, blit, glow, shadow, tile };
}
