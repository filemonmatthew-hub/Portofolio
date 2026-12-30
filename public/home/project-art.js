// Drawings and rules copied from Filemon's own projects, so the small demos behave like the real thing.

// ---------- Kang Parkir Legend: street, cars, attendant ----------
function parkirKit(cv) {
const X = cv.getContext('2d'), rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => Math.max(a, Math.min(b, v)), RM = false, R3 = null, sv = { off: {} }, lv = () => 0, night = () => false;
const SX=[-156,-88,-20,48],SY=190,START=505,H=660;
let W = 520, sc = 1, oy = -70, bg = null, sky = 'siang'; const G = { mode: 'play' };
const DRIVERS={
 santai:{n:'Mas Bima',d:'santai, nurut aba-aba',col:'#e8433f',w:44,l:92,v:1,delay:0,assist:1.3,pay:1,say:['Makasih, Bang!','Mantap, Bang!']},
 chat:{n:'Mbak Sinta',d:'sambil balas chat, telat nurut',col:'#f7a6c4',w:44,l:90,v:.92,delay:.33,assist:1.1,pay:1,say:['Eh, udah sampai?','Bentar, lagi ngetik…']},
 belajar:{n:'Om Gatot',d:'baru belajar, kiri kanan kebalik!',col:'#ffd21f',w:44,l:90,v:.85,delay:0,assist:1.2,rev:1,pay:1.3,say:['Kiri itu yang mana sih?','Lulus ujian nih!']},
 travel:{n:'Bang Ucok',d:'sopir travel, ngejar jadwal, ngebut',col:'#f4f4ef',w:47,l:98,v:1.4,delay:0,assist:1.2,pay:1.3,van:1,say:['Cepat kali kan!','Lima menit aja, Bang!']},
 sayur:{n:'Pak Slamet',d:'pickup penuh sayur, setir berat',col:'#3f7fc4',w:46,l:100,v:.95,delay:.08,assist:.6,pay:1.3,pick:1,say:['Ini kangkung buat Abang.','Alon-alon, Bang.']},
 raka:{n:'Dek Raka',d:'musik kenceng, setirnya ikut joget',col:'#8b4be0',w:44,l:92,v:1.05,delay:0,assist:1,joget:1,pay:1.5,say:['Dengerin dropnya, Bang!','Asik kan lagunya?']},
 karto:{n:'Mbah Karto',d:'mobil tua, suka mogok mendadak',col:'#9c7b4f',w:45,l:92,v:.95,delay:0,assist:1,mogok:1,pay:1.5,say:['Lebih tua dari kamu ini.','Alhasil sampai juga.']},
 galon:{n:'Kang Dadang',d:'truk galon, panjang dan mepet',col:'#1fa3a8',w:49,l:106,v:.85,delay:0,assist:.8,galon:1,pay:2,say:['Isi ulang, Bang?','Awas pecah!']},
 sultan:{n:'Koh Rendy',d:'mobil sultan. Tip gede, lecet mahal',col:'#20222b',w:48,l:98,v:1,delay:0,assist:1,pay:3,rich:1,say:['Kembaliannya ambil aja.','Awas, ini cicilan.']}};
const cen=c=>[c.rx-Math.sin(c.th)*28,c.ry+Math.cos(c.th)*28];
function place(c,x,y,th){c.th=th;c.rx=x+Math.sin(th)*28;c.ry=y-Math.cos(th)*28}
function corners(c,p=0){const[x,y]=cen(c),w=c.D.w/2-p,l=c.D.l/2-p,a=Math.cos(c.th),b=Math.sin(c.th);return[[-w,-l],[w,-l],[w,l],[-w,l]].map(([u,v])=>[x+u*a-v*b,y+u*b+v*a])}
function sat(A,B){for(const P of[A,B])for(let i=0;i<4;i++){const p=P[i],q=P[(i+1)%4],n=[q[1]-p[1],p[0]-q[0]],f=Q=>{const v=Q.map(r=>r[0]*n[0]+r[1]*n[1]);return[Math.min(...v),Math.max(...v)]},a=f(A),b=f(B);if(a[1]<b[0]||b[1]<a[0])return false}return true}
const box=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const rr=(g,x,y,w,h,r,f)=>{g.beginPath();g.roundRect(x,y,w,h,r);if(f){g.fillStyle=f;g.fill()}};
const T=(g,t,x,y,s,f,st,al='center')=>{g.font=`${s}px "Lilita One",Impact,sans-serif`;g.textAlign=al;g.textBaseline='middle';if(st){g.lineJoin='round';g.lineWidth=s*.24;g.strokeStyle=st;g.strokeText(t,x,y)}g.fillStyle=f;g.fillText(t,x,y)};
function tree(g,x,y,s){g.fillStyle='#0003';g.beginPath();g.ellipse(x+12*s,y+14*s,34*s,30*s,0,0,7);g.fill();[['#2f7d3b',0,0,34],['#46a04a',-7,-7,25],['#6fc05b',-12,-12,14]].forEach(([c,a,b,r])=>{g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const q=i*.785;g.moveTo(x+a*s,y+b*s);g.arc(x+a*s+Math.cos(q)*r*.6*s,y+b*s+Math.sin(q)*r*.6*s,r*.5*s,0,7)}g.fill()})}
function shop(g,x,w,wall,aw,sign,txt,main){g.fillStyle=wall;g.fillRect(x,8,w,104);g.fillStyle='#0002';g.fillRect(x,8,8,104);
 rr(g,x+10,2,w-20,34,6,sign);g.strokeStyle='#2a1a14';g.lineWidth=3;g.stroke();T(g,txt,x+w/2,20,main?25:18,main?'#ffd21f':'#fff');
 const n=Math.round(w/22),q=w/n;for(let i=0;i<n;i++){g.fillStyle=i%2?'#fff6df':aw;g.beginPath();g.moveTo(x+i*q,42);g.lineTo(x+i*q+q,42);g.lineTo(x+i*q+q,62);g.arc(x+i*q+q/2,62,q/2,0,Math.PI);g.fill()}
 for(let i=0;i<(main?2:1);i++){const wx=main?(i?x+w-122:x+18):x+14,ww=main?104:w*.45;rr(g,wx,76,ww,32,3,'#ffe9a6');g.save();g.clip();for(let k=0;k<ww/12;k++){g.fillStyle=['#e0262b','#2f9e8f','#ff6a13','#1f7ad1','#fff'][k*3%5];g.fillRect(wx+3+k*12,86+k%3*4,9,30)}g.fillStyle='#fff5';g.beginPath();g.moveTo(wx+20,76);g.lineTo(wx+38,76);g.lineTo(wx+18,108);g.lineTo(wx,108);g.fill();g.restore();rr(g,wx,76,ww,32,3);g.strokeStyle='#2a1a14';g.lineWidth=2.5;g.stroke()}
 const dx=main?x+w/2-30:x+w*.62,dw=main?60:w*.28;g.fillStyle='#2a1a14';g.fillRect(dx-3,71,dw+6,41);g.fillStyle='#bfe9ee';g.fillRect(dx,74,dw,38);g.fillStyle='#2a1a14';g.fillRect(dx+dw/2-1.5,74,3,38)}
function mkBg(s){if(s)sky=s;if(R3){R3.env();return}bg=document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;if(!bg.width)return;const g=bg.getContext('2d'),h=W/2+4;g.setTransform(sc,0,0,sc,cv.width/2,oy*sc);
 const sk={siang:['#59bfe6','#d6f3f2'],sore:['#f0734d','#ffd98c'],hujan:['#6d8794','#b3c4c8'],malam:['#171a45','#43397c'],gelap:['#090a1c','#1c1d3a'],pesta:['#1d1250','#a03a78']}[sky],gr=g.createLinearGradient(0,-oy,0,30);gr.addColorStop(0,sk[0]);gr.addColorStop(1,sk[1]);g.fillStyle=gr;g.fillRect(-h,-oy,h*2,oy+40);
 g.fillStyle=night()?'#2a2a5c':'#0f8f8640';for(let x=-h,i=0;x<h;i++){const w=46+i*37%40,k=30+i*53%60;g.fillRect(x,6-k,w,k);x+=w+6}
 if(oy>50){g.fillStyle=night()?'#fff6df':'#fff3b0';g.beginPath();g.arc(110,-oy*.55,24,0,7);g.fill();if(!night()){g.fillStyle='#fffc';[[-120,.6],[20,.8]].forEach(([x,k])=>{g.beginPath();g.ellipse(x,-oy*k,34,10,0,0,7);g.ellipse(x+10,-oy*k-9,17,12,0,0,7);g.fill()})}}
 for(let i=0,x=205;x<h;x+=165,i++){shop(g,x,160,['#f4c8a0','#b8d8c0'][i%2],'#1f7ad1','#1f4f8f',['FOTOKOPI','PULSA'][i%2]);shop(g,-x-160,160,['#d5c2e4','#f7dd8d'][i%2],'#e0262b','#8c1f3f',['LAUNDRY','WARKOP'][i%2])}
 shop(g,-200,400,'#17a398','#e0262b','#c21d23',G.mode=='menu'&&oy<115?'':'TOKO MAJU JAYA',1);
 g.fillStyle='#d9cdb8';g.fillRect(-h,112,h*2,16);g.fillStyle='#a99c86';g.fillRect(-h,126,h*2,4);
 g.fillStyle='#5b5c66';g.fillRect(-h,130,h*2,410);for(let i=0;i<260;i++){g.fillStyle=i%2?'#ffffff0b':'#0000000f';g.fillRect((i*197.3%1)*h*2-h+(i*71%(h*2))-h*.0,132+i*83%400,3+i%5,2+i%3)}
 g.fillStyle='#0001';[[-90,380,50],[60,440,38],[-10,300,24]].forEach(([x,y,r])=>{g.beginPath();g.ellipse(x,y,r,r*.4,.2,0,7);g.fill()});
 g.strokeStyle='#fff6df';g.lineWidth=4;g.lineCap='round';for(let i=0;i<5;i++){g.beginPath();g.moveTo(-190+i*68,136);g.lineTo(-190+i*68,250);g.stroke()}
 SX.forEach((x,i)=>{rr(g,x-22,133,44,6,3,'#ffd21f');T(g,'P'+(i+1),x,226,17,'#fff6df66')});
 rr(g,82,128,10,128,3,'#e0262b');for(let i=0;i<4;i++){g.fillStyle='#fff';g.fillRect(82,140+i*32,10,14)}T(g,'MOTOR',145,270,16,'#fff6df99');
 {const q=g.createLinearGradient(0,130,0,172);q.addColorStop(0,'#1a122a66');q.addColorStop(1,'#1a122a00');g.fillStyle=q;g.fillRect(-h,130,h*2,42)}
 [-1,1].forEach(s=>{const R=(x,y,w,hh,r,c)=>rr(g,s<0?-x-w:x,y,w,hh,r,c);R(204,140,h,392,14,'#6fa64e');R(210,146,h,380,10,'#86bd5f');for(let i=0;i<h/2;i++){g.fillStyle=i%2?'#6fa64e':'#a3d277';g.fillRect(s*(216+i*47%Math.max(9,h-206)),152+i*89%366,2.5,6)}
  R(204,318,h,40,0,'#d9c9a3');for(let x=208;x<h;x+=30)R(x,322,26,32,5,(x/30|0)%2?'#e8dbb9':'#cfbd93');
  for(let x=236,i=0;x<h+30;x+=74,i++){[190,268,412,492].forEach((y,j)=>{const q=(i*37+j*53+(s>0?11:0))%10;if(i==0&&j==2)return;if(q<6||i==0)tree(g,s*(x+q),y+q,.72+q%4*.1);else{for(let k=0;k<9;k++){g.fillStyle=['#e0457b','#ffd21f','#fff'][(q+k%2)%3];g.beginPath();g.arc(s*(x-14+k*4.5),y+k*17%25-10,4,0,7);g.fill();g.fillStyle='#a04a1a';g.beginPath();g.arc(s*(x-14+k*4.5),y+k*17%25-10,1.4,0,7);g.fill()}}})}
  if(h>262){const x=s*246,y=410;g.save();g.translate(x,y);g.fillStyle='#0003';g.fillRect(-24,18,58,14);if(s>0){rr(g,-28,-14,56,34,4,'#1f7ad1');g.fillStyle='#fff';g.fillRect(-28,-3,56,12);T(g,'BAKSO',0,3.5,12,'#e0262b');rr(g,-24,-34,48,20,3,'#cfeef5');for(let i=0;i<5;i++){g.fillStyle='#a8755a';g.beginPath();g.arc(-16+i*8,-19,4,0,7);g.fill()}for(let i=0;i<6;i++){g.fillStyle=i%2?'#fff6df':'#e0262b';g.fillRect(-33+i*11,-46,11,13)}g.fillStyle='#17171b';for(const w of[-16,16]){g.beginPath();g.arc(w,22,8,0,7);g.fill()}g.fillStyle='#ccc';for(const w of[-16,16]){g.beginPath();g.arc(w,22,3.5,0,7);g.fill()}}else{for(const q of[-6,3,12])rr(g,-28,q,56,7,2,'#a5653a');g.fillStyle='#4a3020';g.fillRect(-24,19,5,9);g.fillRect(19,19,5,9);rr(g,-28,-18,56,8,2,'#c07f4c')}g.restore()}});
 g.fillStyle='#c9bda6';g.fillRect(-h,532,h*2,10);g.fillStyle='#5b5c66';g.fillRect(-200,528,400,16);
 g.fillStyle='#3d3e47';g.fillRect(-h,542,h*2,130);g.fillStyle='#ffd21f';for(let x=-h;x<h;x+=54)g.fillRect(x,600,30,5);
 if(sky=='sore'){g.fillStyle='#ff7a2e2e';g.fillRect(-h,-oy,h*2,H+oy)}if(sky=='siang'||sky=='sore'){g.fillStyle=sky=='sore'?'#ffd98c16':'#fff8d00f';for(const x of[-230,-60,120])g.beginPath(),g.moveTo(x,130),g.lineTo(x+70,130),g.lineTo(x+260,532),g.lineTo(x+150,532),g.fill()}if(sky=='hujan'){[['#ff5a4d',-110,70],['#ffd98c',0,46],['#4de0d2',120,60]].forEach(([c,x,w])=>{const q=g.createLinearGradient(0,150,0,470);q.addColorStop(0,c+'55');q.addColorStop(1,c+'00');g.fillStyle=q;for(let i=0;i<9;i++)g.fillRect(x-w/2+i*w/9,250+i*37%60,w/14,190-i*23%80)});g.fillStyle='#24405a50';g.fillRect(-h,-oy,h*2,H+oy);g.fillStyle='#bfe3f026';[[-130,430,46],[70,350,40],[0,490,60],[-60,300,26]].forEach(([x,y,r])=>{g.beginPath();g.ellipse(x,y,r,r*.38,0,0,7);g.fill()})}
 if(lv('ban')){for(const[x,y]of[[78,176],[78,226],[-122,140],[14,140],[-54,140]]){g.fillStyle='#1c1c22';g.beginPath();g.arc(x,y,9,0,7);g.fill();g.fillStyle='#5b5c66';g.beginPath();g.arc(x,y,4,0,7);g.fill()}}if(sky=='pesta'){for(let x=-h,i=0;x<h;x+=22,i++){g.strokeStyle='#2a1a14';g.lineWidth=1.5;g.beginPath();g.moveTo(x,66);g.quadraticCurveTo(x+11,76,x+22,66);g.stroke();g.fillStyle=['#ffd21f','#ff5a8a','#6fe3ff','#8dfba0'][i%4];g.beginPath();g.moveTo(x+6,71);g.lineTo(x+16,71);g.lineTo(x+11,83);g.fill()}}if(night()){g.fillStyle='#0c0e3a85';g.fillRect(-h,60,h*2,H);if(sky!='gelap'){g.globalCompositeOperation='lighter';[[-190,280,190],[190,300,190],[0,120,210]].forEach(([x,y,r])=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#ffcf7070');q.addColorStop(1,'#ffcf7000');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)});g.globalCompositeOperation='source-over'}}
 const vq=g.createRadialGradient(0,300,Math.max(W,H)*.38,0,300,Math.max(W,H+oy)*.78);vq.addColorStop(0,'#1a0f2a00');vq.addColorStop(1,'#1a0f2a70');g.fillStyle=vq;g.fillRect(-h,-oy,h*2,H+oy+20)}
function car(c,x,y,th){const g=X,w=c.D.w,l=c.D.l,a=-w/2,b=-l/2;g.save();g.translate(x,y);g.save();g.translate(5,7);g.rotate(th);rr(g,a,b,w,l,10,'#0004');g.restore();g.rotate(th);
 g.fillStyle='#17171b';for(const s of[-1,1])g.fillRect(s*(w/2-1)-3,b+14,6,17);for(const s of[-1,1]){g.save();g.translate(s*(w/2-2),l/2-22);g.rotate(-(c.s||0)*.5);g.fillRect(-3,-9,6,18);g.restore()}
 rr(g,a,b,w,l,[9,9,13,13],c.col);g.save();g.clip();{const q=g.createLinearGradient(a,0,-a,0);q.addColorStop(0,'#ffffff66');q.addColorStop(.2,'#ffffff1c');q.addColorStop(.6,'#00000000');q.addColorStop(1,'#0000006b');g.fillStyle=q;g.fillRect(a,b,w,l);g.strokeStyle='#0000002e';g.lineWidth=1.4;g.beginPath();g.moveTo(a+9,l/2-20);g.lineTo(a+12,l/2-3);g.moveTo(-a-9,l/2-20);g.lineTo(-a-12,l/2-3);g.moveTo(a,-2);g.lineTo(-a,-2);g.stroke();g.fillStyle='#17171b';g.fillRect(-9,l/2-4,18,4)}g.restore();
 if(c.D.pick){rr(g,a+4,b+5,w-8,50,3,'#24507f');for(let i=0;i<11;i++){g.fillStyle=['#58b04a','#8fd05a','#e8433f','#ff9a2e'][i%4];g.beginPath();g.arc(a+11+i%3*12,b+13+(i/3|0)*11,7.5,0,7);g.fill()}rr(g,a+3,b+58,w-6,25,6,'#5c9ce0');rr(g,a+6,b+74,w-12,12,3,'#1f3040')}
 else if(c.D.galon){rr(g,a+3,b+4,w-6,62,3,'#0f5f63');for(let i=0;i<15;i++){const x=a+11+i%3*13.5,y=b+11+(i/3|0)*12;g.fillStyle='#8fd8f5';g.beginPath();g.arc(x,y,5.6,0,7);g.fill();g.fillStyle='#1f7ad1';g.beginPath();g.arc(x,y,2.3,0,7);g.fill()}rr(g,a+3,b+69,w-6,32,6,'#35c4c9');rr(g,a+6,b+88,w-12,12,3,'#1f3040')}
 else{const f=c.D.van?b+68:b+60;rr(g,a+5,b+9,w-10,f-b+4,7,'#1f3040');rr(g,a+6,b+19,w-12,f-b-20,6,c.col);g.fillStyle='#fff2';g.fillRect(a+9,b+22,9,f-b-27);g.fillStyle='#9fd6e680';g.beginPath();g.moveTo(a+9,f+10);g.lineTo(a+18,f+10);g.lineTo(a+14,f+1);g.lineTo(a+7,f+1);g.fill();
  if(c.D.van){g.fillStyle='#e0262b';g.fillRect(a+6,b+36,w-12,9)}if(c.D.rev){rr(g,-16,b+29,32,14,2,'#fff');T(g,'BELAJAR',0,b+36.5,8,'#e0262b')}if(c.D.rich){g.strokeStyle='#e8c45a';g.lineWidth=2;g.strokeRect(a+9,b+23,w-18,f-b-28)}if(c.D.joget){g.fillStyle='#ffd21f';g.fillRect(-9,b+20,6,f-b-22);g.fillRect(3,b+20,6,f-b-22);T(g,'♪',0,b+38,20,'#fff')}if(c.D.mogok){g.strokeStyle='#5f4526';g.lineWidth=2.5;g.strokeRect(a+9,b+24,w-18,20);rr(g,-12,b+27,24,14,3,'#a8432f');g.fillStyle='#6b4a26';g.beginPath();g.arc(a+9,l/2-13,5,0,7);g.fill()}if(c.k=='chat'){T(g,'♥',0,b+36,19,'#e0457b')}}
 g.fillStyle=c.col;g.fillRect(a-5,l/2-36,6,7);g.fillRect(-a-1,l/2-36,6,7);
 const br=c.hop;g.fillStyle=br?'#ff3b30':'#a3171b';g.fillRect(a+4,b,10,5);g.fillRect(-a-14,b,10,5);if(c==G.car&&!br){g.fillStyle='#fff';g.fillRect(-5,b,10,4)}g.fillStyle='#fff3b0';rr(g,a+4,l/2-6,11,5,2,'#fff3b0');rr(g,-a-15,l/2-6,11,5,2,'#fff3b0');
 if(c==G.car&&c.sn!=null&&G.phase=='drive'){const n=c.sn<22?3:c.sn<70?2:1,cc=['#ffd21f','#ff9a2e','#4dff7a'][n-1];g.strokeStyle=cc;g.lineWidth=4;g.lineCap='round';for(let i=0;i<n;i++){g.globalAlpha=.9-i*.2;g.beginPath();g.arc(0,b+12,22+i*8,-2.2,-.94);g.stroke()}g.globalAlpha=1}
 if(c.dent){g.strokeStyle='#2a1a14';g.lineWidth=2.5;g.beginPath();g.moveTo(a+6,b+3);g.lineTo(a+14,b+11);g.lineTo(a+18,b+4);g.lineTo(a+27,b+13);g.stroke()}
 if(night()&&(c==G.car||c.out||c.jl)){g.globalCompositeOperation='lighter';const q=g.createLinearGradient(0,l/2,0,l/2+90);q.addColorStop(0,'#fff0a070');q.addColorStop(1,'#fff0a000');g.fillStyle=q;g.beginPath();g.moveTo(a+3,l/2);g.lineTo(-a-3,l/2);g.lineTo(-a+22,l/2+90);g.lineTo(a-22,l/2+90);g.fill()}g.restore()}
function kang(x,y,s,p,t){const g=X;g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='#0004';g.beginPath();g.ellipse(4,0,22,6,0,0,7);g.fill();const bob=RM?0:Math.sin(t*(p?16:4))*(p?1.6:.9),I='#2a1a14',SK='#b9774a';
 g.lineCap='round';g.lineJoin='round';g.strokeStyle=SK;g.lineWidth=7;g.beginPath();const wk=G.mode!='menu'&&Math.abs(G.kx-(G.kd??G.kx))>3&&!RM?Math.sin(t*22)*7:0,l1=Math.max(0,wk),l2=Math.max(0,-wk);g.moveTo(-7,-22);g.lineTo(-8,-4-l1);g.moveTo(7,-22);g.lineTo(8,-4-l2);g.stroke();rr(g,-16,-5-l1,14,6,3,'#1f7ad1');rr(g,2,-5-l2,14,6,3,'#1f7ad1');rr(g,-14,-32,28,17,4,'#4d5a3a');g.fillStyle='#39442b';g.fillRect(-1,-24,2,9);
 g.translate(0,bob);
 const arm=(sx,ax,ay,hx,hy)=>{g.strokeStyle='#fff6df';g.lineWidth=9;g.beginPath();g.moveTo(sx,-50);g.lineTo(ax,ay);g.stroke();g.strokeStyle=SK;g.lineWidth=6.5;g.beginPath();g.moveTo(ax,ay);g.lineTo(hx,hy);g.stroke();g.fillStyle=SK;g.beginPath();g.arc(hx,hy,5.4,0,7);g.fill()};
 if(p=='L'){arm(-13,-24,-50,-38,-52);arm(13,20,-42,2,-40)}else if(p=='R'){arm(13,24,-50,38,-52);arm(-13,-20,-42,-2,-40)}else if(p=='S'){arm(-13,-23,-62,-22,-82);arm(13,23,-62,22,-82)}else if(p=='P'){arm(-13,-20,-40,-16,-28);arm(13,24,-46,9,-61)}else{arm(-13,-20,-40,-17,-27);const q=RM?0:Math.sin(t*5)*4;arm(13,24,-56,28,-74+q)}
 rr(g,-15,-58,30,30,7,'#ff6a13');g.save();g.clip();g.fillStyle='#d44f00';g.fillRect(8,-58,8,30);g.fillStyle='#eaf7b0';g.fillRect(-15,-41,30,5);g.fillRect(-10,-58,4.5,30);g.fillRect(6,-58,4.5,30);g.restore();g.strokeStyle=I;g.lineWidth=1.3;g.beginPath();g.moveTo(0,-57);g.lineTo(0,-29);g.stroke();
 rr(g,-5,-62,10,7,3,'#9c6038');g.fillStyle=SK;g.beginPath();g.ellipse(0,-72,13.5,13,0,0,7);g.fill();g.beginPath();g.arc(-13.5,-71,3.4,0,7);g.arc(13.5,-71,3.4,0,7);g.fill();
 g.fillStyle='#fff';g.beginPath();g.ellipse(-5,-74,3.6,p?4.4:3.6,0,0,7);g.ellipse(5,-74,3.6,p?4.4:3.6,0,0,7);g.fill();g.fillStyle=I;const lk=p=='L'?-1.4:p=='R'?1.4:0;g.beginPath();g.arc(-5+lk,-73.6,1.8,0,7);g.arc(5+lk,-73.6,1.8,0,7);g.fill();
 g.fillStyle='#a5653a';g.beginPath();g.ellipse(0,-69.5,3,2.3,0,0,7);g.fill();
 if(p&&p!='P'){g.fillStyle='#6b1a14';g.beginPath();g.ellipse(0,-62,4.6,3.6,0,0,7);g.fill()}
 g.fillStyle=I;g.beginPath();g.moveTo(0,-68);g.quadraticCurveTo(-8,-70,-10,-63);g.quadraticCurveTo(-5,-65.5,0,-65);g.quadraticCurveTo(5,-65.5,10,-63);g.quadraticCurveTo(8,-70,0,-68);g.fill();
 g.strokeStyle='#e0262b';g.lineWidth=1.6;g.beginPath();g.moveTo(-6,-58);g.quadraticCurveTo(0,-46,p=='P'?4:6,-58);g.stroke();if(p=='P')rr(g,-2,-65,9,5,2,'#ffd21f');else rr(g,-3,-52,7,5,2,'#ffd21f');
 if(lv('kaca')&&!sv.off.kaca){rr(g,-12,-78,11,8,[2,2,5,5],'#17171b');rr(g,1,-78,11,8,[2,2,5,5],'#17171b');g.fillStyle='#17171b';g.fillRect(-13,-78,26,2.5);g.strokeStyle='#fff9';g.lineWidth=1.3;g.beginPath();g.moveTo(-9,-76);g.lineTo(-7,-72);g.moveTo(4,-76);g.lineTo(6,-72);g.stroke()}
 if(lv('caping')&&!sv.off.caping){g.fillStyle='#d9a94e';g.beginPath();g.moveTo(0,-101);g.quadraticCurveTo(10,-90,27,-78);g.quadraticCurveTo(0,-71,-27,-78);g.quadraticCurveTo(-10,-90,0,-101);g.fill();g.fillStyle='#0002';g.beginPath();g.moveTo(0,-101);g.quadraticCurveTo(10,-90,27,-78);g.quadraticCurveTo(14,-74,6,-74);g.fill();g.strokeStyle='#a5742a';g.lineWidth=1.2;g.beginPath();for(const x of[-16,-6,6,16]){g.moveTo(0,-100);g.lineTo(x,-75)}g.stroke()}
 else{g.fillStyle='#1f4f8f';g.beginPath();g.arc(0,-77,14,Math.PI,0);g.fill();rr(g,-17,-79,34,5.5,3,'#163a6b');T(g,'P',0,-84,9,'#ffd21f')}g.restore()}
return { X, G, SX, SY, START, DRIVERS, cen, place, corners, sat, box, rr, T, car, kang, cl, rnd, fit(w, h, d) { cv.width = w * d; cv.height = h * d; W = 520; sc = cv.width / W; mkBg('siang') }, begin() { if (!bg) return false; X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(bg, 0, 0); X.setTransform(sc, 0, 0, sc, cv.width / 2, oy * sc); return true } };
}

// ---------- Warung Madura 24 Jam: customers and banknotes ----------
const warungKit = (() => {
const K='#24123a',O=`stroke="${K}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`,N='stroke="none"';
const rp=n=>'Rp'+Math.max(0,Math.round(n)).toString().replace(/\B(?=(\d{3})+$)/g,'.');
const E=(x,y,a,b,f,s=O)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${s}/>`,Q=(x,y,w,h,f,r=0,s=O)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${s}/>`,P=(d,f='none',s=O)=>`<path d="${d}" fill="${f}" ${s}/>`;
const L=(d,c,w)=>P(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`),T=(x,y,t,s,c,r=0,f='Chango,Arial Black,sans-serif')=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="${f}" font-size="${s}" fill="${c}" ${r?`transform="rotate(${r} ${x} ${y})"`:''}>${t}</text>`;
let uid=0;
function face(m,y=100,sp=19,ns=0){const e=x=>m==='senang'?P(`M${x-8} ${y+2}q8-11 16 0`):E(x,y,5.500,7,K,N)+E(x+2,y-3,2,2,'#fff',N);
 return E(100-sp-13,y+16,9,6,'#ff6f61',N+' opacity=".5"')+E(100+sp+13,y+16,9,6,'#ff6f61',N+' opacity=".5"')+`<g class="ey">${e(100-sp)+e(100+sp)}</g>`+(m==='marah'?P(`M${100-sp-12} ${y-20}l20 9M${100+sp+12} ${y-20}l-20 9`)+P(`M84 ${y+32}q16-18 32 0z`,'#7d1f2e'):m==='kesal'?P(`M${100-sp-10} ${y-14}h17M${100+sp+10} ${y-14}h-17`)+P(`M88 ${y+27}q12-7 24 0`):m==='senang'?P(`M${100-sp-9} ${y-15}q9-6 17-1M${100+sp+9} ${y-15}q-9-6-17-1`)+P(`M82 ${y+18}q18 26 36 0z`,'#7d1f2e')+P(`M89 ${y+20}h22v5H89z`,'#fff',N):P(`M${100-sp-9} ${y-15}q9-5 17 0M${100+sp+9} ${y-15}q-9-5-17 0`)+P(`M90 ${y+24}q10 7 20 0`))+(ns?E(100,y+9,ns,ns*.8,'#e79a6c',`stroke="${K}" stroke-width="3"`):P(`M96 ${y+10}q4 5 8 0`))}
function man(o,m){const sk=m==='marah'?'#f39a78':o.sk||'#f3bd8e',sd=o.sd||'#d8925f',i='c'+uid++;return `<svg viewBox="0 0 200 250" aria-hidden="true"><defs><clipPath id="${i}"><path d="M28 262q-4-104 72-104t72 104z"/></clipPath></defs>`
 +(o.back||'')+P('M28 262q-4-104 72-104t72 104z',o.c)+`<g clip-path="url(#${i})">${o.pat||''}<path d="M128 150q30 40 24 120h50V150z" fill="${o.d}"/>${L('M46 218q4-28 24-42','#ffffff4d',7)}</g>`+P('M28 262q-4-104 72-104t72 104z')+(o.kr?P('M80 156l20 26 20-26-6-10H86z',o.kr):'')
 +Q(86,136,28,26,sd,10)+`<g transform="translate(100 146) scale(${o.hw||1} ${o.hh||1}) translate(-100 -146)">`+E(52,104,9,12,sk)+E(148,104,9,12,sd)+P('M100 48q50 0 48 54-2 48-48 50-46-2-48-50-2-54 48-54z',sk)+P('M126 56q30 40 4 92 20-14 18-46 0-34-22-46z',sd,N)+(o.pre||'')+face(m,100,o.sp,o.ns)+L('M62 122q4 14 14 20','#ffffff40',5)+(o.top||'')+'</g>'+(o.neck||'')+[[56,o.c,sk],[144,o.d,sd]].map(([x,c,h],i)=>P(`M${x-(i?6:26)} 212q${i?26:6} -8 ${i?32:26} 6l${i?-6:6} 30h-${i?26:32}z`,c)+E(x+(i?-6:6),242,20,12,h)+L(`M${x+(i?-12:0)} 238v8M${x+(i?-3:9)} 238v8`,K,2.500)).join('')+'</svg>'}
const hair=(d,c=K,hl='#5b4378')=>P(d,c)+L('M70 58q14-12 30-12',hl,5);
const WHO={
mhs:{n:'Mas Yoga',pt:1.05,w:['kopi','mi','rebus','roti','air'],ho:.92,l:['Skripsi bab dua, Cak. Dari tahun lalu.','Dosenku balas chat jam segini, Cak.','Revisi lagi. Semangatku tinggal kuah.'],a:m=>man({hw:.94,hh:1.02,c:'#3e7bfa',d:'#2a55bd',top:hair('M50 98q-10-62 52-58 58 0 48 60-8-24-24-30-10 12-34 10 6-6 4-8-32 4-46 26z')+(m==='senang'?'':L('M75 113q6 3 11 0M114 113q6 3 11 0','#c98560',3)),pre:'',back:P('M40 180q-16 30-10 80h30V170zM160 180q16 30 10 80h-30V170z','#ffd93b')},m)},
eni:{n:'Bu Eni',pt:.9,w:['telur','sabun','beras','sampo','nyamuk','mi'],ho:.95,l:['Anak saya baru bilang besok bawa telur.','Suami saya katanya mau masak. Doain ya.','Warung sebelah tutup jam sembilan. Lemah.'],a:m=>man({hw:1.05,hh:.95,sp:21,c:'#ff7eb6',d:'#d9508d',pat:[[50,200],[78,186],[70,228],[110,206],[100,240],[140,190]].map(([x,y])=>E(x,y,6,6,'#fff',N)+E(x,y,2.500,2.500,'#ffd93b',N)).join(''),top:hair('M50 100q-10-60 50-58 60-2 50 58-10-26-50-28-40 2-50 28z','#4b2a1e','#8a5a40')+[[62,58],[84,42],[110,40],[134,54]].map(([x,y])=>Q(x-13,y-10,26,20,'#8fe0c0',9)+L(`M${x-5} ${y-7}v14M${x+5} ${y-7}v14`,'#3f9b7a',3)).join('')},m)},
ojol:{n:'Bang Ojol',pt:.68,w:['bensin','kopi','air','roti'],ho:.8,l:['Cepat Cak, titiknya makin jauh!','Penumpangku nunggu di pohon beringin.','Bintang lima, Cak. Nyawaku bintang dua.'],a:m=>man({sk:'#cf9262',sd:'#aa6d3e',c:'#17b26a',d:'#0d8049',pat:Q(20,206,160,12,'#eafff3',0,N),kr:K,top:P('M44 104q-6-68 56-68t56 68l-14 2q-6-30-42-30t-42 30z','#17b26a')+P('M122 40q36 14 34 64l-14 2q-2-22-14-28z','#0d8049',N)+P('M50 82q50-26 100 0l-4 10q-46-20-92 0z','#fff')+L('M58 128q6 26 42 28t42-28',K,5)},m)},
bocil:{n:'Bocil',pt:.95,w:['kerupuk','roti','telur','air'],ho:1,l:['Disuruh Mama. Kembaliannya boleh buat aku.','Om, aku nggak takut gelap. Temenin dong.','Mama bilang jangan lama. Aku lupa apa.'],a:m=>`<svg viewBox="0 0 200 250" aria-hidden="true"><g transform="translate(24 62) scale(.76)">${man({c:'#ffd93b',d:'#e0a818',pat:T(88,232,'10',40,'#e5322d'),top:P('M52 92q-6-50 48-50t48 50q-10-22-48-22t-48 22z',K)+P('M100 42q-4-20 10-24 2 14 6 24z',K)},m).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g></svg>`},
nenek:{n:'Mbah Sum',pt:1.35,w:['telur','sabun','nyamuk','beras','roti','baterai','air'],ho:1,clue:1,l:['Aduh, namanya lupa.','Mbah tadi hafal, terus jalan, terus hilang.'],a:m=>man({hw:1.03,hh:.92,c:'#8b5fd6',d:'#6540a6',kr:'#ffe6f0',top:P('M50 100q-10-58 50-58t50 58q-16-30-50-30t-50 30z','#e8e2ee')+E(100,36,22,17,'#e8e2ee')+L('M82 34l36-6','#e5322d',5)+`<g fill="#dff6ff" fill-opacity=".5" ${O}><circle cx="80" cy="101" r="16"/><circle cx="120" cy="101" r="16"/></g>`+L('M96 100h8',K,4)},m)},
};
const NC={500:'#9aa3ad',1000:'#8f9a6b',2000:'#7d8797',5000:'#c07a2c',10000:'#8a4fc0',20000:'#2f9e5c',50000:'#2a72d1',100000:'#d9363e'};
function note(v,t,fk){const c=NC[v]||'#2a72d1',big=rp(v).slice(2),F='Fredoka,Verdana,sans-serif';return `<svg viewBox="0 0 160 90" aria-hidden="true">`+(fk==='daun'?`<g>${P('M8 50Q50 0 152 22 130 92 40 80 20 74 8 50z','#3fae5a')+L('M10 52Q70 40 146 26M50 45l10-20M50 47l18 24M88 38l8-17M88 39l20 20','#1f6e38',4)}<animate attributeName="opacity" values="0;0;0;1;1;0" dur="3.200s" repeatCount="indefinite"/></g><g><animate attributeName="opacity" values="1;1;1;0;0;1" dur="3.200s" repeatCount="indefinite"/>`:'<g>')
 +Q(4,8,152,74,c,5)+P('M6 58Q50 20 90 50t64-24v52q0 2-2 2H8q-2 0-2-2z','#ffffff2e',N)+[0,1,2,3].map(i=>L(`M10 ${22+i*15}q18-11 36 0t36 0 36 0 34 0`,'#ffffff30',1.5)).join('')+Q(9,13,142,64,'none',3,'stroke="#ffffff80" stroke-width="1.500"')
 +E(126,44,21,25,'#fffaf0','stroke="#ffffff" stroke-width="2"')+P('M110 42l5-13h22l5 13zM113 42h26v15h-26z',c,N)+Q(121,46,10,11,'#fffaf0',0,N)+T(56,43,big,v>=100000?25:29,'#fff',0,F)+T(56,67,t,19,'#fff',0,F)+'</g></svg>'}
const coin=v=>`<svg viewBox="0 0 160 90" aria-hidden="true">${E(80,50,39,37,'#0004',N)+E(80,45,39,37,v<1000?'#c9ced8':'#f1c04a')+E(80,45,31,29,'none','stroke="#0003" stroke-width="3" stroke-dasharray="3 4"')+L('M52 30q10-14 26-16','#ffffffb0',5)+T(80,55,v,28,K,0,'Fredoka,Verdana,sans-serif')}</svg>`;
return { WHO, note, coin, rp };
})();

// ---------- Awas Ketipu!: Grandma ----------
const awasKit = (() => {
const K='#2b1410',O=`stroke="${K}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const E=(x,y,a,b,f,s=O)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${s}/>`,Q=(x,y,w,h,f,r=0,s=O)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${s}/>`,P=(d,f='none',s=O)=>`<path d="${d}" fill="${f}" ${s}/>`,N='stroke="none"';
function gran(m){ // seated grandma, head centre 200,104
 const eye=x=>m==='panik'?E(x,104,9,11,'#fff',N)+E(x,105,3.500,3.500,K,N):m==='senang'?P(`M${x-8} 107q8-11 16 0`):m==='sebal'?P(`M${x-8} 104h16`)+E(x,107,3.500,3.500,K,N):E(x,105,4.500,5.500,K,N)+E(x+1.500,103,1.500,1.500,'#fff',N);
 const mouth={biasa:P('M188 131q12 8 24 0'),senang:P('M184 127q16 26 32 0z','#7d1f1c')+P('M191 129h9v5h-9z','#fff','stroke="none"'),panik:E(200,135,9,12,'#7d1f1c'),sebal:P('M187 135q13-9 26 0'),jahil:P('M187 129q16 12 27-3')}[m]||'';
 return P('M112 240V140q0-46 40-46h96q40 0 40 46v100z','#c4501d')+P('M250 94q38 4 38 46v100h-22V140q0-30-16-46z','#92350f',N)+P('M130 240q-2-78 70-78t70 78z','#1d8a72')+P('M232 170q40 14 38 70h-22q2-46-16-70z','#11665a',N)+P('M172 164l28 34 28-34-10-8h-36z','#fff4d9')+E(200,198,5,5,'#f8b62d')
 +E(200,46,25,20,'#e9e4e4')+P('M207 28q20 6 16 26-8 10-16 10 8-20 0-36z','#c3bcc0',N)+P('M176 44l52-9')+E(147,108,9,12,'#e8a878')+E(253,108,9,12,'#c98555')+E(147,122,4,4,'#f8b62d')+E(253,122,4,4,'#f8b62d')
 +E(200,104,52,49,'#f2b98a')+P('M226 62q50 34 18 72-14 18-40 18 44-28 22-90z','#dc9763',N)+P('M147 98q-3-50 53-50t53 50q-14-30-53-31-39 1-53 31z','#e9e4e4')+P('M226 54q26 10 27 44-7-16-20-23z','#c3bcc0',N)
 +E(170,125,9,6,'#e8705a',N+' opacity=".55"')+E(230,125,9,6,'#e8705a',N+' opacity=".55"')+(m==='panik'?P('M170 84l14-6M230 84l-14-6'):m==='sebal'?P('M168 82l18 7M232 82l-18 7'):P('M168 84q8-6 16-2M216 82q8-4 16 2'))
 +E(177,104,17,17,'#d9f1f3',O+' fill-opacity=".6"')+E(223,104,17,17,'#d9f1f3',O+' fill-opacity=".6"')+P('M194 102q6-5 12 0')+eye(177)+eye(223)+P('M197 114q3 6 7 0')+mouth
 +(m==='senang'?E(138,150,15,15,'#f2b98a')+E(262,150,15,15,'#e8a878'):m==='panik'?E(152,140,14,17,'#f2b98a')+E(248,140,14,17,'#e8a878'):E(166,216,17,13,'#f2b98a')+E(236,216,17,13,'#e8a878')+Q(180,186,42,52,K,7)+Q(185,192,32,38,'#8be0c8',2,N))}
return { gran };
})();

// ---------- Tabbit: bill splitting ----------
const tabbitKit = (() => {
// Pure bill-splitting logic (amounts in whole rupiah).
function allocate(total, weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (!sum) return weights.map(() => 0);
  const raw = weights.map(w => total * w / sum), out = raw.map(Math.floor);
  let rest = total - out.reduce((a, b) => a + b, 0);
  raw.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1])
    .forEach(([, i]) => { if (rest > 0 && weights[i] > 0) { out[i]++; rest--; } });
  return out;
}
// Three ways Indonesian receipts stack the service charge and the tax:
//   service-first: service on the price, tax on price + service
//   separate:      both on the price
//   tax-first:     tax on the price, service on price + tax
const METHODS = ['service-first', 'separate', 'tax-first'];
const ROUNDING_LIMIT = 1000;
function charges(subtotal, discount, servicePct, taxPct, method, serviceOnGross) {
  const net = subtotal - discount, base = serviceOnGross ? subtotal : net;
  const pc = (n, p) => Math.round(n * p / 100);
  let service, tax;
  if (method === 'tax-first') { tax = pc(net, taxPct); service = pc(base + tax, servicePct); }
  else { service = pc(base, servicePct); tax = pc(method === 'separate' ? net : net + service, taxPct); }
  return { service, tax, total: net + service + tax };
}
function splitBill({ people, items, servicePct = 0, taxPct = 0, discount = 0, method = 'service-first', serviceOnGross = false, billTotal = 0 }) {
  const share = people.map(() => 0);
  let unassigned = 0;
  for (const it of items) {
    const who = people.map((p, i) => it.who.includes(p.id) ? 1 : 0);
    if (!who.some(Boolean)) { unassigned += it.price; continue; }
    allocate(it.price, who).forEach((v, i) => share[i] += v);
  }
  const subtotal = share.reduce((a, b) => a + b, 0);
  const disc = Math.min(Math.max(0, discount), subtotal);
  const c = charges(subtotal, disc, servicePct, taxPct, method, serviceOnGross);
  // the receipt total only applies once every item has an owner
  const diff = billTotal > 0 && subtotal && !unassigned ? billTotal - c.total : 0;
  const rounding = Math.abs(diff) <= ROUNDING_LIMIT ? diff : 0;
  const total = c.total + rounding;
  return { share, subtotal, discount: disc, service: c.service, tax: c.tax, rounding, gap: diff - rounding, total, unassigned, pays: allocate(total, share) };
}

return { splitBill };
})();

// ---------- Nibble: daily allowance ----------
const nibbleKit = {};
(function () {
// Hitungan Jatah Hari Ini. Semua uang dalam rupiah bulat, tanggal 'YYYY-MM-DD'.
(function (root) {
  const DAY = 86400000;
  const ymd = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  const addDays = (s, n) => new Date(Date.parse(s) + n * DAY).toISOString().slice(0, 10);
  // Hari yang harus dicukupi: hari ini sampai sehari sebelum uang masuk, minimal 1.
  const daysLeft = (today, payday) => Math.max(1, Math.round((Date.parse(payday) - Date.parse(today)) / DAY));
  const sum = list => list.reduce((t, x) => t + x.amount, 0);

  function hitung(s, today) {
    const spent = sum(s.spend.filter(x => x.date === today));
    const reserved = sum(s.bills.filter(b => !b.paid)) + s.save;
    const days = daysLeft(today, s.payday);
    const pool = s.balance + spent - reserved; // uang bebas di awal hari
    const jatah = Math.max(0, Math.floor(pool / days));
    return {
      days, spent, reserved, jatah,
      left: jatah - spent,
      free: s.balance - reserved,
      short: Math.max(0, reserved - s.balance - spent),
      tomorrow: days > 1 ? Math.max(0, Math.floor((s.balance - reserved) / (days - 1))) : null,
      expired: today >= s.payday
    };
  }
  // Kalau beli barang seharga price sekarang, jadi gimana?
  function coba(s, today, price) {
    return hitung({ ...s, balance: s.balance - price, spend: s.spend.concat({ date: today, amount: price }) }, today);
  }
  // "25rb", "1,5jt", "20.000" -> angka rupiah
  function parseRp(text) {
    const t = String(text).toLowerCase().replace(/rp|\s/g, '');
    const m = t.match(/^([\d.,]+)(rb|ribu|k|jt|juta)?$/);
    if (!m) return 0;
    if (m[2]) return Math.round(parseFloat(m[1].replace(',', '.')) * (m[2][0] === 'j' ? 1e6 : 1e3)) || 0;
    return Number(m[1].replace(/[.,]/g, '')) || 0;
  }
  // Hari berturut-turut (sampai kemarin) yang jajannya tidak lewat jatah.
  function streak(s, today) {
    let n = 0;
    for (let d = addDays(today, -1); s.log[d] !== undefined && sum(s.spend.filter(x => x.date === d)) <= s.log[d]; d = addDays(d, -1)) n++;
    return n;
  }

  const api = { ymd, addDays, daysLeft, hitung, coba, parseRp, streak };
  if (typeof module !== 'undefined') module.exports = api; else root.Jatah = api;
})(this);

}).call(nibbleKit);
