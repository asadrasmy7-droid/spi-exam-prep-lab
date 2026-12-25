(function(){
const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const M='style="fill:var(--mute)"',A='var(--acc)',S='var(--sec)',INK='var(--ink)';
const T=(x,y,t,st,sz)=>`<text x="${x}" y="${y}" font-size="${sz||11.5}" ${st||M}>${t}</text>`;
const fx=(d,u)=>v=>v.toFixed(d)+u;
// ---------- widgets ----------
const foci=s=>(s.fz==1?[s.fd]:s.fz==2?[s.fd-1.5,s.fd+1.5]:[s.fd-3,s.fd,s.fd+3]).map(x=>clamp(x,1,12));
const lat=(z,f)=>1.2+0.9*Math.min(...f.map(x=>Math.abs(z-x)));
const gnet=(s,i)=>45-5*(2+2*i)+s['t'+i]+s.g;
const W={
focus:{ctl:[['fd','Transmit focal depth',2,12,0.5,6,fx(1,' cm')],['fz','Number of focal zones',1,3,1,1,v=>v+(v>1?' zones':' zone')]],
 draw(s){const f=foci(s),Y=z=>14+z*10.3;let L=[],R=[];
  for(let z=0;z<=12;z+=0.5){const h=lat(z,f)*5;L.push(`${(210-h).toFixed(1)} ${Y(z).toFixed(1)}`);R.unshift(`${(210+h).toFixed(1)} ${Y(z).toFixed(1)}`)}
  let o=`<path d="M${L.join(' L')} L${R.join(' L')} Z" style="fill:var(--accbg);stroke:${A};stroke-width:1.6"/>`;
  [0,4,8,12].forEach(z=>o+=T(6,Y(z)+3,z+' cm'));
  o+=`<circle cx="210" cy="${Y(4)}" r="5" style="fill:var(--bad);stroke:var(--card)"/>`+T(296,Y(4)+3,'● lesion (4 cm)','style="fill:var(--bad)"');
  f.forEach(x=>o+=`<line x1="150" x2="270" y1="${Y(x)}" y2="${Y(x)}" style="stroke:${S};stroke-dasharray:4 3"/>`+T(296,Y(x)+(Math.abs(x-4)<1?14:3),'◄ focus '+x.toFixed(1)+' cm','style="fill:var(--sec)"'));
  return o},
 ro(s){const f=foci(s);return[['Beam width at lesion (4 cm)',lat(4,f).toFixed(1)+' mm','Lateral resolution = beam width'],['Frame rate (12 cm, 128 lines)',(77000/(12*128*s.fz)).toFixed(0)+' Hz',s.fz+' transmit focus pulse(s) per line'],['Beam width at 1 cm',lat(1,f).toFixed(1)+' mm','near field'],['Beam width at 11 cm',lat(11,f).toFixed(1)+' mm','far field']]}},
gain:{ctl:[0,1,2,3,4].map(i=>['t'+i,'TGC at '+(2+2*i)+' cm',0,40,1,0,fx(0,' dB')]).concat([['g','Overall gain',-20,25,1,0,v=>(v>0?'+':'')+v+' dB']]),
 draw(s){let o=`<line x1="30" x2="410" y1="128" y2="128" style="stroke:var(--mute)"/>`;const nz=clamp((8+s.g)/45,0,1);
  for(let i=0;i<5;i++){const n=gnet(s,i),p=clamp(n/45,0,1),x=48+i*76;
   o+=`<rect x="${x}" y="${(128-100*p).toFixed(1)}" width="46" height="${(100*p).toFixed(1)}" rx="4" style="fill:${A};fill-opacity:${(0.25+0.75*p).toFixed(2)}"/>`+T(x+4,122-100*p-4>10?122-100*p-4:12,Math.round(n)+' dB')+T(x+8,141,(2+2*i)+' cm')}
  return o+`<line x1="30" x2="410" y1="${(128-100*nz).toFixed(1)}" y2="${(128-100*nz).toFixed(1)}" style="stroke:var(--bad);stroke-dasharray:4 3"/>`+T(332,(128-100*nz-3).toFixed(1),'noise floor','style="fill:var(--bad)"')},
 ro(s){const n=[0,1,2,3,4].map(i=>gnet(s,i)),sp=Math.max(...n)-Math.min(...n);return[['Brightness spread (dB)',sp.toFixed(0)+' dB',sp<=6?'Uniform with depth':'Uneven with depth'],['Noise floor shown',Math.round(100*clamp((8+s.g)/45,0,1))+'%','Overall gain lifts noise too'],['Round-trip attenuation','≈5 dB/cm','0.5 dB/cm/MHz × 5 MHz × 2'],['Acoustic output','Unchanged','Gain/TGC are receiver controls']]}},
dop:{ctl:[['prf','PRF (velocity scale)',2,15,0.5,6,fx(1,' kHz')],['bs','Baseline shift',-80,80,10,0,v=>(v>0?'+':'')+v+'%'],['pk','Peak Doppler shift',-8,8,0.5,4,v=>(v>0?'+':'')+v.toFixed(1)+' kHz'],['dp','Sample volume depth',4,20,1,8,fx(0,' cm')]],
 rg(s){const n=s.prf/2;return[n*(1-s.bs/100),n*(1+s.bs/100)]},
 draw(s){const[P,N]=this.rg(s),H=120,by=14+H*P/s.prf;let o=`<line x1="40" x2="410" y1="${by}" y2="${by}" style="stroke:${INK};stroke-width:1.6"/>`+T(2,by+3,'0')+T(2,22,'+'+P.toFixed(1))+T(2,138,'−'+N.toFixed(1))+T(2,148,'kHz');
  o+=`<rect x="40" y="14" width="370" height="${H}" style="fill:none;stroke:var(--line-strong)"/>`;
  let d='',py=null;for(let i=0;i<=120;i++){const t=i/40;let u=s.pk*(0.15+0.85*Math.pow(Math.max(0,Math.sin(2*Math.PI*t)),2));while(u>P+1e-9)u-=s.prf;while(u<-N-1e-9)u+=s.prf;const y=by-u/s.prf*H,x=40+i*3.08;d+=(py===null||Math.abs(y-py)>70?'M':'L')+x.toFixed(1)+' '+y.toFixed(1)+' ';py=y}
  return o+`<path d="${d}" style="fill:none;stroke:${A};stroke-width:2"/>`},
 ro(s){const[P,N]=this.rg(s),al=s.pk>P+1e-9||s.pk<-N-1e-9,mx=77/s.dp;return[['Nyquist limit (PRF/2)',(s.prf/2).toFixed(1)+' kHz','Scale: +'+P.toFixed(1)+' / −'+N.toFixed(1)+' kHz'],['Peak shift',s.pk.toFixed(1)+' kHz',al?'ALIASED: wraps to opposite side':'Fits on the scale'],['Max PRF at this depth',mx.toFixed(1)+' kHz',s.prf>mx?'PRF too high: range ambiguity':'PRF within depth limit'],['Total scale span',s.prf.toFixed(1)+' kHz','Always equals PRF']]}},
shd:{ctl:[['ma','Mass attenuation (tissue = 0.5)',0,2,0.1,0.5,fx(1,' dB/cm/MHz')],['mt','Mass thickness',1,4,0.5,2,fx(1,' cm')]],
 dl(s){return-(s.ma-0.5)*5*2*s.mt},
 draw(s){const d=this.dl(s),ry=s.mt*7,cy=26+ry,op=clamp(0.35+d*0.012,0.03,0.9),b=cy+ry;
  let o=`<rect x="40" y="22" width="120" height="120" style="fill:${A};fill-opacity:0.35"/><rect x="260" y="22" width="120" height="120" style="fill:${A};fill-opacity:0.35"/><rect x="160" y="${b.toFixed(1)}" width="100" height="${(142-b).toFixed(1)}" style="fill:${A};fill-opacity:${op.toFixed(2)}"/>`;
  o+=`<ellipse cx="210" cy="${cy}" rx="50" ry="${ry}" style="fill:var(--card);stroke:${S};stroke-width:1.6;stroke-dasharray:4 3"/>`+T(198,cy+3,'mass')+`<line x1="210" x2="210" y1="6" y2="${(cy-ry).toFixed(1)}" style="stroke:${INK};stroke-dasharray:3 3"/>`+T(222,14,'beam from transducer');
  return o+T(52,136,'normal tissue')+T(272,136,'normal tissue')+T(176,138,d>1?'brighter':d<-1?'darker':'same','style="fill:var(--ink)"')},
 ro(s){const d=this.dl(s);return[['Mass vs. normal tissue',s.ma>0.55?'More attenuating':s.ma<0.45?'Less attenuating':'Same','Tissue ≈ 0.5 dB/cm/MHz'],['Echo change deep to mass',(d>0?'+':'')+d.toFixed(0)+' dB','5 MHz, round trip through the mass'],['Artifact',d<-1?'Acoustic shadowing':d>1?'Posterior enhancement':'None','Compared with tissue beside it'],['Mass thickness',s.mt.toFixed(1)+' cm','Longer path, bigger effect']]}},
rev:{ctl:[['sp','Reflector spacing',1,4,0.5,2,fx(1,' cm')],['rf','Reflectivity',30,90,10,70,v=>v+'%']],
 ar(s){const r=s.rf/100,o=[];for(let k=1;k*s.sp<=12.001;k++){const a=100*Math.pow(r,2*(k-1));if(a>=5)o.push([k*s.sp,a,k>1]);else break}return o},
 draw(s){let o=`<line x1="30" x2="410" y1="128" y2="128" style="stroke:var(--mute)"/>`;
  for(let z=0;z<=12;z+=2)o+=T(30+z*31.5-4,142,z+'');
  this.ar(s).forEach(e=>{const x=30+e[0]*31.5,h=e[1]*0.95;o+=`<rect x="${(x-5).toFixed(1)}" y="${(128-h).toFixed(1)}" width="10" height="${h.toFixed(1)}" rx="2" style="fill:${e[2]?'var(--bad)':A}"/>`});
  return o+T(34,14,'Real echo (accent) and artifact echoes (red) vs. depth in cm')},
 ro(s){const a=this.ar(s),n=a.length-1;return[['Real echo at',s.sp.toFixed(1)+' cm','Reflector depth'],['Artifact echoes shown',String(n),n?'Weaker with each repeat':'Too weak to display'],['Artifact spacing',n?s.sp.toFixed(1)+' cm':'—','Equals reflector spacing'],['First artifact at',n?(2*s.sp).toFixed(1)+' cm':'—','Twice the real depth']]}},
mir:{ctl:[['dm','Strong reflector (diaphragm) depth',4,8,0.5,6,fx(1,' cm')],['ds','True structure depth',1,7,0.5,3,fx(1,' cm')]],
 draw(s){const X=z=>30+z*23,mid=75,art=2*s.dm-s.ds,has=s.ds<s.dm;
  let o=`<line x1="30" x2="410" y1="${mid}" y2="${mid}" style="stroke:var(--mute);stroke-dasharray:2 3"/><rect x="24" y="${mid-14}" width="8" height="28" style="fill:${INK}"/>`+T(6,mid-20,'probe');
  o+=`<line x1="${X(s.dm)}" x2="${X(s.dm)}" y1="${mid-45}" y2="${mid+45}" style="stroke:${S};stroke-width:4"/>`+T(X(s.dm)-34,mid-50,'strong reflector','style="fill:var(--sec)"');
  o+=`<circle cx="${X(s.ds)}" cy="${mid}" r="9" style="fill:${A}"/>`+T(X(s.ds)-10,mid+26,'real','style="fill:var(--ink)"');
  if(has)o+=`<circle cx="${X(art)}" cy="${mid}" r="9" style="fill:none;stroke:var(--bad);stroke-width:2;stroke-dasharray:3 2"/>`+T(X(art)-26,mid+26,'mirror image','style="fill:var(--bad)"');
  for(let z=0;z<=16;z+=4)o+=T(X(z)-4,142,z+'');
  return o},
 ro(s){const h=s.ds<s.dm;return[['Real structure',s.ds.toFixed(1)+' cm',h?'Between probe and reflector':'Beyond the reflector'],['Mirror image at',h?(2*s.dm-s.ds).toFixed(1)+' cm':'None',h?'2 × reflector depth − real depth':'Needs structure in front of reflector'],['Distance to reflector',h?(s.dm-s.ds).toFixed(1)+' cm':'—',h?'Same on each side':'—'],['Artifact position',h?'Deeper than reflector':'None','Display assumes a straight path']]}},
spd:{ctl:[['c','Actual speed in tissue',1400,1700,20,1540,fx(0,' m/s')],['d','True reflector depth',2,10,1,6,fx(0,' cm')]],
 dd(s){return s.d*1540/s.c},
 draw(s){const X=z=>30+z*31.5,dp=this.dd(s),mid=62,xs=X(Math.min(dp,12));
  let o=`<line x1="30" x2="410" y1="${mid}" y2="${mid}" style="stroke:var(--mute)"/><line x1="30" x2="410" y1="${mid+40}" y2="${mid+40}" style="stroke:var(--mute);stroke-dasharray:2 3"/>`;
  for(let z=0;z<=12;z+=2)o+=T(X(z)-4,142,z+'');
  o+=`<circle cx="${X(s.d)}" cy="${mid}" r="8" style="fill:${A}"/>`+T(X(s.d)-26,mid-14,'true '+s.d+' cm','style="fill:var(--ink)"');
  return o+`<circle cx="${xs}" cy="${mid+40}" r="8" style="fill:none;stroke:var(--bad);stroke-width:2;stroke-dasharray:3 2"/>`+T(xs-34,mid+66,'displayed '+dp.toFixed(1)+' cm','style="fill:var(--bad)"')},
 ro(s){const dp=this.dd(s),e=dp-s.d;return[['Displayed depth',dp.toFixed(1)+' cm','System assumes 1540 m/s'],['Depth error',(e>0?'+':'')+e.toFixed(1)+' cm',Math.abs(e)<0.05?'Correct':e>0?'Shown too deep':'Shown too shallow'],['Speed vs. assumed',s.c===1540?'Equal':s.c>1540?'Faster':'Slower',s.c>1540?'Echoes return sooner':s.c<1540?'Echoes return later':'No error'],['Go-return time',(20000*s.d/s.c).toFixed(1)+' µs','≈13 µs per cm at 1540 m/s']]}}
};
// ---------- questions ----------
const U={t0:0,t1:10,t2:20,t3:30,t4:40,g:0};
const TP=[
{k:'focus',w:'focus',n:'Focus',qs:[
{q:'A suspicious lesion sits at 4 cm (red dot). Slide the focal depth and watch the beam width at the lesion. Where should the transmit focus go for the best lateral resolution there?',set:{fd:9,fz:1},o:['Well deeper than the lesion, near 10–12 cm','At or just below the lesion depth (about 4–5 cm)','Near the skin surface, about 1–2 cm','Focus position does not affect lateral resolution'],a:1,e:'The beam is narrowest in the focal zone and lateral resolution equals beam width, so place the focus at or just deep to the structure of interest. Focusing affects lateral resolution, not axial resolution.'},
{q:'Set the focal depth to 6 cm, then raise the number of focal zones from 1 to 3. Compare the beam shape and the frame-rate readout. What is the trade-off?',set:{fd:6,fz:1},o:['Higher frame rate with no change in beam shape','Better axial resolution and a higher frame rate','Narrow beam over a wider depth range, but a lower frame rate','Wider beam everywhere, but a brighter image'],a:2,e:'Each added transmit focus requires another pulse per scan line, so frame rate falls (here 50 → 17 Hz). In return the beam stays narrow over a longer span of depth.'}]},
{k:'tgc',w:'gain',n:'Time gain compensation',qs:[
{q:'Five identical reflectors at 2–10 cm look dimmer with depth because of attenuation (TGC and gain are flat). Adjust the TGC sliders until all five bars are equally bright. What curve does this take?',set:{t0:0,t1:0,t2:0,t3:0,t4:0,g:0},o:['Equal gain at all depths','Progressively more gain at greater depth (upsloping)','More gain in the near field than the far field','Extra gain at the single deepest level only'],a:1,e:'Deeper echoes travel farther and return weaker. TGC amplifies later-arriving echoes more so that identical reflectors display equally. At about 5 dB/cm round trip, each 2 cm step needs roughly 10 dB more (0, 10, 20, 30, 40 dB).'},
{q:'Start from the evenly bright image, then raise only the 2 cm TGC slider by 15 dB. What happens?',set:{...U},o:['Only echoes at that depth get brighter; other depths are unchanged','All echoes at every depth brighten equally','Acoustic output rises, so deeper echoes strengthen','Far-field echoes get dimmer'],a:0,e:'Each TGC slider acts only on echoes arriving from its own depth range. A single slider cannot brighten the whole image; that is what overall gain does.'}]},
{k:'gain',w:'gain',n:'Overall gain',qs:[
{q:'With TGC set for an even image, raise overall gain by 15 dB. Which statement about overall gain is correct?',set:{...U},o:['It increases the transmitted acoustic power','It amplifies only the deep echoes','It amplifies echoes from all depths by the same dB, and the noise as well','It improves signal-to-noise by suppressing noise'],a:2,e:'Overall (receiver) gain applies the same amplification at every depth. It does not change the transmitted pulse, and it amplifies noise along with signal (watch the noise floor rise), so it does not improve SNR.'},
{q:'The image is too dark (gain is −15 dB). Both overall gain and output power could brighten it. Which should you try first, and why?',set:{...U,g:-15},o:['Output power first, because it does not amplify noise','Neither; only TGC can brighten an image','Lower the transmit frequency, which always brightens','Overall gain first, because it adds no acoustic exposure (ALARA)'],a:3,e:'Receiver gain changes only how the returning signal is processed, so it adds no patient exposure. Raise gain first; increase output power only when gain is exhausted, following ALARA.'}]},
{k:'base',w:'dop',n:'Doppler baseline shift',qs:[
{q:'Flow toward the probe peaks at +4 kHz, but the scale only reaches ±3 kHz (PRF 6 kHz), so peaks wrap below the baseline. Without changing PRF, which adjustment removes the aliasing?',set:{prf:6,bs:0,pk:4,dp:8},o:['Raise the baseline (move it up)','Lower the baseline (move it down) to put more of the scale above it','Increase Doppler gain','Increase the sample volume depth'],a:1,e:'Lowering the baseline puts more of the fixed PRF-wide scale on the positive side (at −50% it reaches +4.5 kHz), so the 4 kHz peak fits. Gain and depth do not change the scale.'},
{q:'Flow away from the probe peaks at −4 kHz. Slide the baseline until the whole waveform fits. Which statement about baseline shift is true?',set:{prf:6,bs:0,pk:-4,dp:8},o:['It raises the Nyquist limit and doubles the measurable velocity','It increases the PRF','It corrects aliasing by sampling the flow faster','It only repositions zero; total scale span (PRF) and the Nyquist limit stay the same'],a:3,e:'Baseline shift redistributes the same PRF-wide scale between forward and reverse flow (readout: total span stays 6 kHz). It can un-wrap a one-direction waveform, but it does not change PRF or the true Nyquist limit.'}]},
{k:'prf',w:'dop',n:'PRF / velocity scale limit',qs:[
{q:'At 8 cm depth, flow peaks at +4 kHz with a PRF of 6 kHz, so it aliases (baseline centered). Keeping the baseline fixed, what is the best first adjustment?',set:{prf:6,bs:0,pk:4,dp:8},o:['Increase the PRF (velocity scale), staying under the depth limit','Increase the sample volume depth','Increase Doppler gain','Shift the baseline up'],a:0,e:'Nyquist (PRF/2) must exceed the peak shift, so PRF must be above 8 kHz. Maximum PRF at 8 cm is about 9.6 kHz (77/depth), so 8.5–9.5 kHz works. A lower transmit frequency or larger Doppler angle would also reduce the shift.'},
{q:'Set depth to 14 cm and PRF to 8 kHz with a small 2 kHz shift. Read the max PRF for this depth. What is the problem?',set:{prf:8,bs:0,pk:2,dp:14},o:['Spectral aliasing, because Nyquist is below 2 kHz','No problem; a higher PRF always improves accuracy','Attenuation increases as PRF rises','Range ambiguity: PRF exceeds the depth limit (≈5.5 kHz), so echoes from different pulses overlap'],a:3,e:'Each pulse needs time to travel to depth and back before the next is sent, so max PRF ≈ 77 kHz·cm / depth (5.5 kHz at 14 cm). Beyond that, echoes from the previous pulse arrive late and are misplaced. Here Nyquist (4 kHz) is fine, so it is not aliasing.'}]}
];
const X={
focus:[
{q:'Focus at 4 cm and note the beam width at 1 cm. Now move the focus to 10 cm. How does the near-field (1 cm) beam width change?',set:{fd:4,fz:1},o:['Narrower, because a deeper focus strengthens the beam','Unchanged; focus only changes brightness','Unchanged laterally, but axial resolution improves','Wider, because the near field is now far from the focus'],a:3,e:'The beam narrows toward the focus and diverges on both sides of it. Moving the focus deep leaves the shallow region far from the focal zone, so beam width (lateral resolution) gets worse there (about 3.9 → 9.3 mm in the readout).'},
{q:'Move the focal depth and add focal zones. Which resolution does focusing change, and which does it leave alone?',set:{fd:6,fz:1},o:['Focusing improves lateral resolution; axial resolution is set by spatial pulse length and is unaffected','Focusing improves axial resolution only','Focusing improves both equally','Focusing changes neither; only frequency does'],a:0,e:'Focusing narrows the beam, which is lateral (also called azimuthal) resolution. Axial resolution depends on spatial pulse length (SPL/2), so it does not change with focal depth or number of zones.'}],
tgc:[
{q:'Set all TGC sliders to 0 and overall gain to +25 dB. Does enough overall gain make the image uniform with depth?',set:{t0:0,t1:0,t2:0,t3:0,t4:0,g:25},o:['Yes; enough overall gain equalizes all depths','No; near echoes saturate while far echoes stay dimmer, because attenuation varies with depth','Yes; it lowers attenuation in the far field','No; overall gain only changes noise'],a:1,e:'Overall gain adds the same dB everywhere, so the depth difference (~40 dB between 2 and 10 cm) remains. Only depth-dependent gain (TGC) can compensate for depth-dependent attenuation.'},
{q:'TGC sliders are tied to depth, yet the machine only measures time. Why does gain by time work?',set:{...U},o:['Echo amplitude depends only on transmit frequency','Gain must be constant over time to preserve brightness','Later-arriving echoes (longer go-return time, about 13 μs/cm) come from deeper reflectors, so gain can rise with time','TGC changes how fast the pulse travels'],a:2,e:'Go-return time maps to depth (13 μs per cm in soft tissue). Because echoes arriving later have traveled farther and been attenuated more, the system increases receiver gain progressively with arrival time.'}],
gain:[
{q:'With TGC even, push overall gain to +25 dB and look at the bars and noise floor. What is the main consequence of excessive overall gain?',set:{...U,g:25},o:['Improved contrast resolution','Better axial resolution','Reduced patient exposure','Saturated echoes and noise filling anechoic regions, losing contrast'],a:3,e:'Too much gain saturates bright echoes and raises the noise floor so cysts and other echo-free areas fill in with false echoes. Gain is a receiver setting and does not improve resolution.'},
{q:'Which of these controls changes the acoustic exposure to the patient?',set:{...U,g:10},o:['Output power only; overall gain and TGC act on returning echoes','Overall gain and output power','TGC and output power','All three equally'],a:0,e:'Output (transmit) power changes the energy delivered. Overall gain and TGC amplify echoes after they return, so they change brightness but not exposure.'}],
base:[
{q:'PRF is 6 kHz and the forward flow peak is only +1 kHz, but the baseline is moved far up (+70%) and the waveform wraps. Why?',set:{prf:6,bs:70,pk:1,dp:8},o:['Raising the baseline shrinks the positive range (about +0.9 kHz), so +1 kHz exceeds it','The PRF dropped','The Nyquist limit fell to 0.9 kHz','Doppler gain is too high'],a:0,e:'Moving the baseline up gives most of the PRF-wide scale to reverse flow and leaves little for forward flow. The Nyquist limit (3 kHz) did not change; the forward side simply ran out of room.'},
{q:'Flow away from the probe peaks at −4 kHz with PRF 6 kHz. How should the baseline be moved so it no longer wraps?',set:{prf:6,bs:0,pk:-4,dp:8},o:['Down by 40% or more','Leave it centered and lower the PRF','Up by 40% or more','Increase the sample volume depth'],a:2,e:'Reverse flow is plotted below the baseline, so raising the baseline gives the lower side more room (at +40% it extends to −4.2 kHz). Moving it down would make the problem worse.'}],
prf:[
{q:'At 8 cm, flow peaks at +3 kHz with PRF 4 kHz (aliased). Raise PRF to 8 kHz. What happens?',set:{prf:4,bs:0,pk:3,dp:8},o:['Nyquist rises from 2 to 4 kHz, so the 3 kHz peak no longer aliases','Nyquist falls, so aliasing improves','Aliasing gets worse','The depth limit rises'],a:0,e:'Nyquist = PRF/2, so doubling PRF doubles it. At 8 cm the max PRF is about 9.6 kHz, so 8 kHz is allowed. The waveform now occupies a smaller part of the scale.'},
{q:'Set the depth to 15 cm. What is the highest usable PRF without range ambiguity, and what does that imply for Nyquist?',set:{prf:6,bs:0,pk:2,dp:15},o:['About 15 kHz PRF, so Nyquist is 7.5 kHz','About 77 kHz PRF, so aliasing is impossible','About 5.1 kHz PRF, with Nyquist the same 5.1 kHz','About 5.1 kHz PRF, so Nyquist is only about 2.6 kHz and deep vessels alias at lower velocities'],a:3,e:'Max PRF ≈ 77/depth(cm) = 5.1 kHz at 15 cm, so Nyquist is half of that (about 2.6 kHz). Deeper sample volumes therefore alias at lower velocities.'}]
};
TP.forEach(t=>t.qs.push(...X[t.k]));
TP.push(
{k:'shd',w:'shd',n:'Shadowing & enhancement',qs:[
{q:'The mass is a fluid-filled cyst (attenuation near zero). Compare the region deep to the cyst with the tissue beside it. What artifact appears, and why?',set:{ma:0,mt:2},o:['Acoustic shadowing, because a cyst reflects most of the beam','Posterior acoustic enhancement, because the cyst attenuates less than adjacent tissue','Reverberation, because fluid traps the sound','Mirror image, because the cyst is a strong reflector'],a:1,e:'Fluid attenuates sound far less than soft tissue, so echoes deep to the cyst are stronger than echoes at the same depth beside it. TGC is applied across the whole row, so the extra signal shows as a bright column (enhancement).'},
{q:'Set the mass to a stone-like attenuation of 2.0. What appears deep to it?',set:{ma:2,mt:2},o:['Posterior enhancement, because the stone attenuates less','No artifact, because TGC corrects for attenuation','Acoustic shadowing, because the stone attenuates far more than tissue','A mirror image, because the stone is deeper than the probe'],a:2,e:'Stones, bone and calcifications absorb and reflect most of the sound, so little reaches deeper tissue (about −30 dB here). A dark band, called acoustic shadowing, results. TGC is set for normal tissue and cannot compensate for this extra loss.'},
{q:'Set the mass attenuation equal to tissue (0.5). What do you see deep to the mass?',set:{ma:0.5,mt:2},o:['Enhancement, because the mass is thick','Shadowing, because every mass attenuates','A mirror image of the mass','Neither: deep echoes match the tissue beside them'],a:3,e:'Shadowing and enhancement both come from the mass attenuating differently from neighboring tissue. If attenuation is the same, deep echoes match their neighbors and no artifact appears.'},
{q:'The mass attenuates more than tissue (1.5 dB/cm/MHz). Increase its thickness from 1 cm to 4 cm. What happens to the shadow?',set:{ma:1.5,mt:1},o:['It gets darker, because the beam crosses more attenuating material','It gets brighter','It disappears','It turns into enhancement'],a:0,e:'Extra attenuation grows with the path length through the mass. At 5 MHz the loss is about −10 dB at 1 cm and −40 dB at 4 cm, so the shadow deepens.'}]},
{k:'rev',w:'rev',n:'Reverberation',qs:[
{q:'A strong reflector at 2 cm produces echoes at 2, 4, 6, 8 and 10 cm, each weaker than the last. Which artifact is this, and which echo is real?',set:{sp:2,rf:70},o:['Mirror image; the deepest echo is real','Reverberation; only the first (shallowest) echo is real','Enhancement; the brightest echo is artifact','Range ambiguity; every echo is real'],a:1,e:'Reverberation appears as equally spaced, progressively weaker echoes deep to a real strong reflector. Only the first echo is real; the rest come from sound bouncing back and forth.'},
{q:'The real reflector is at 3 cm and reflectivity is high. Where do the first artifact echo and the spacing fall?',set:{sp:3,rf:80},o:['First at 4.5 cm, spacing 1.5 cm','First at 3 cm, spacing 6 cm','First at 9 cm, spacing 9 cm','First at 6 cm, spacing 3 cm'],a:3,e:'Each extra round trip adds the same delay, so the artifacts sit at multiples of the real depth: 6, 9, 12 cm. The spacing equals the distance between the reflectors.'},
{q:'Lower the reflectivity from 90% to 30%. What happens to the reverberation lines?',set:{sp:2,rf:90},o:['Fewer and fainter artifact echoes, with the same spacing','More artifact echoes, spaced farther apart','They move shallower','They stay the same; spacing depends on reflectivity'],a:0,e:'Each bounce loses energy, so a weaker reflector leaves fewer echoes above the display threshold. The spacing only depends on how far apart the reflectors are.'},
{q:'Which statement explains how reverberation forms?',set:{sp:2,rf:70},o:['The beam refracts at a fat–muscle interface','Echoes arrive from a side lobe','Sound bounces back and forth between two strong parallel reflectors, and each round trip adds a later echo','Sound travels faster than 1540 m/s in the tissue'],a:2,e:'Sound trapped between two strong, parallel reflectors (or the transducer and a reflector) makes repeated round trips. The machine places each late echo deeper at equal spacing. Reducing gain or changing the angle of insonation helps.'}]},
{k:'mir',w:'mir',n:'Mirror image',qs:[
{q:'A structure lies at 3 cm, in front of a strong reflector (diaphragm) at 8 cm. Where does the mirror image appear?',set:{dm:8,ds:3},o:['5 cm','8 cm','11 cm','13 cm'],a:3,e:'The artifact lies as far beyond the reflector as the real structure is in front of it: 5 cm beyond 8 cm = 13 cm (2 × 8 − 3).'},
{q:'Which statement about the mirror image is correct?',set:{dm:6,ds:2},o:['It appears shallower than the strong reflector','It appears at the same depth as the real structure','It appears deeper than the reflector, as far beyond it as the real structure is in front','It appears only when the structure is deeper than the reflector'],a:2,e:'The artifact is a duplicate located deeper than the strong reflector, symmetric about it. It needs a real structure between the transducer and the reflector.'},
{q:'The real structure stays at 4 cm. Move the reflector from 6 cm to 8 cm. How does the mirror image move?',set:{dm:6,ds:4},o:['Deeper by 2 cm','Deeper by 4 cm','It does not move','Shallower by 4 cm'],a:1,e:'The artifact depth is 2 × (reflector depth) − (real depth): 8 cm at first, then 12 cm. Moving the reflector 2 cm deeper moves the artifact 4 cm deeper.'},
{q:'Why does the system display a mirror image?',set:{dm:8,ds:3},o:['Sound reflects off the strong reflector to the structure and back along a longer path, but the machine assumes a straight path','Sound travels slower in the reflector, delaying the echoes','Weak side lobes strike the structure','The beam refracts around the reflector'],a:0,e:'Some echoes reach the structure by a detour off the strong reflector. The longer round trip is interpreted as extra depth, so the structure is drawn deeper than the reflector.'}]},
{k:'spd',w:'spd',n:'Speed error',qs:[
{q:'Sound travels at 1450 m/s in this fat-like tissue, but the machine assumes 1540 m/s. Where is a reflector at 6 cm displayed?',set:{c:1450,d:6},o:['Shallower than 6 cm','At 6 cm; depth is always correct','Deeper than 6 cm (about 6.4 cm)','At 6 cm but dimmer'],a:2,e:'Slower sound makes the echo return later. The machine assumes 1540 m/s, so it interprets the longer time as extra depth (6 × 1540/1450 ≈ 6.4 cm).'},
{q:'Sound travels at 1700 m/s and the true depth is 8 cm. How is the reflector displayed?',set:{c:1700,d:8},o:['Too deep (about 8.8 cm)','Too shallow (about 7.2 cm)','Correct (8 cm)','Too deep and brighter'],a:1,e:'Faster sound returns sooner than the machine expects, so the reflector is placed too close to the transducer (8 × 1540/1700 ≈ 7.2 cm).'},
{q:'What does the system measure to assign depth, and what does it assume?',set:{c:1540,d:6},o:['Go-return time, assuming 1540 m/s (about 13 μs per cm)','Echo amplitude, assuming 0.5 dB/cm/MHz','Frequency shift, assuming a 0° angle','Pulse duration, assuming one cycle'],a:0,e:'Pulse-echo depth = (speed × go-return time) / 2, using an assumed 1540 m/s (13 μs per cm). Whenever the real speed differs, the depth is misplaced.'},
{q:'Sound travels at 1400 m/s and the true depth is 10 cm. Which statement describes the display?',set:{c:1400,d:10},o:['About 9 cm, too shallow','10 cm, correct','About 11 cm, too deep, because slower sound takes longer than the machine expects','About 14 cm, too deep'],a:2,e:'The echo takes about 14.3 μs per cm instead of 13 μs, so the machine draws the reflector about 11 cm deep (10 × 1540/1400 = 11.0 cm).'}]}
);

// ---------- console-style simulators (PW Doppler & color Doppler) ----------
const cosd=a=>Math.cos(Math.min(a,89)*Math.PI/180);
const SPF='<defs><filter id="sqn" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9 0.5" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .62 0 0 0 0 .62 0 0 0 0 .62 1.9 0 0 0 -.45"/></filter><linearGradient id="sqg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6c6c6c"/><stop offset=".4" stop-color="#4a4a4a"/><stop offset="1" stop-color="#1c1c1c"/></linearGradient></defs>';
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const RED=['#5a0000','#a30800','#ff3b00','#ff8a00','#ffd400'],BLU=['#00005a','#0a2ed6','#1e5bff','#00b4ff','#00f0ff'];
const hx=c=>[1,3,5].map(j=>parseInt(c.substr(j,2),16));
const rmp=(pal,m)=>{m=clamp(m,0,1);const i=Math.min(pal.length-2,Math.floor(m*(pal.length-1))),f=m*(pal.length-1)-i,A=hx(pal[i]),B=hx(pal[i+1]);return'rgb('+[0,1,2].map(k=>Math.round(A[k]+(B[k]-A[k])*f)).join(',')+')'};
const wave=t=>{const p=t%1;return 0.05+Math.exp(-Math.pow((p-0.16)/0.07,2))+0.22*Math.exp(-Math.pow((p-0.48)/0.14,2))};
W.pwc={vb:'0 0 420 250',
 ctl:[['scale','Velocity scale (± cm/s)',20,160,10,60,fx(0,' cm/s')],['bs','Baseline shift',-80,80,10,0,v=>(v>0?'+':'')+v+'%'],['gain','Spectral gain',0,100,5,50,fx(0,' %')],['wf','Wall filter',50,1000,50,100,fx(0,' Hz')],['ang','Angle correct',0,80,5,60,fx(0,'°')],['inv','Invert (0 = off, 1 = on)',0,1,1,0,v=>v?'On':'Off']],
 m(s){const c=cosd(s.act)/cosd(s.ang),sg=(s.dirn>0?1:-1)*(s.inv?-1:1),P=s.scale*(1+s.bs/100),N=s.scale*(1-s.bs/100),vs=s.vp*c,vd=s.vd*c,vw=s.wf*0.0154/cosd(s.ang),lim=sg>0?P:N;
  return{c,sg,P,N,vs,vd,vw,lim,alias:vs>lim+1e-9,thump:vw<s.wm,gap:vw>0.7*vd,hi:s.gain>80,lo:s.gain<25,ae:Math.abs(c-1)>0.15,wd:sg<0}},
 iss(s){const m=this.m(s),o=[];if(m.alias)o.push('Aliasing: the peak is wrapping around the scale');if(m.thump)o.push('Wall thump: wall filter is too low, so low-frequency wall motion shows near the baseline');if(m.gap)o.push('Gap near the baseline: wall filter is too high and removes slow diastolic flow');if(m.hi)o.push('Gain is too high: noise and spectral broadening fill the window');if(m.lo)o.push('Gain is too low: the trace is faint');if(m.ae)o.push('Angle-correct does not match the true Doppler angle, so the velocity is wrong');if(m.wd)o.push('Flow toward the transducer is plotted below the baseline (invert is on)');return o},
 draw(s){const m=this.m(s),X0=40,X1=410,Y0=10,Y1=238,H=Y1-Y0,k=H/(m.P+m.N),by=Y0+H*m.P/(m.P+m.N);
  let o=SPF+`<rect width="420" height="250" fill="#000"/><rect x="${X0}" y="${Y0}" width="${X1-X0}" height="${H}" fill="#050505" stroke="#444"/><line x1="${X0}" x2="${X1}" y1="${by}" y2="${by}" stroke="#e5e0a8"/>`;
  o+=`<g font-size="10" fill="#ddd"><text x="2" y="${Y0+10}">+${m.P.toFixed(0)}</text><text x="2" y="${by+3}">0</text><text x="2" y="${Y1}">−${m.N.toFixed(0)}</text><text x="2" y="248">cm/s</text></g>`;
  const col=1,n=120,op=(m.lo?0.28:0.3+0.7*s.gain/100).toFixed(2),Yv=u=>by-u*k;let r='';
  for(let i=0;i<n;i++){const x=X0+3+i*(X1-X0-6)/n,v=s.vp*m.c*wave(i/n*3.5)/1.0*1,sgn=m.sg;let lo=v>0.2*s.vp?v*0.72:v*0.3;if(m.hi)lo=0;
   if(v<m.vw)continue;lo=Math.max(lo,m.vw);const lim=m.lim,top=Math.min(v,lim);
   if(lo<top)r+=`<rect x="${x.toFixed(1)}" y="${Math.min(Yv(sgn*lo),Yv(sgn*top)).toFixed(1)}" width="3" height="${(Math.abs(top-lo)*k+1).toFixed(1)}" fill="#f0f0f0" opacity="${op}"/>`;
   if(v>lim){const opl=sgn>0?m.N:m.P,w=Math.min(v-lim,opl);r+=`<rect x="${x.toFixed(1)}" y="${Math.min(Yv(-sgn*opl),Yv(-sgn*(opl-w))).toFixed(1)}" width="3" height="${(w*k+1).toFixed(1)}" fill="#f0f0f0" opacity="${op}"/>`}
   if(m.thump&&wave(i/n*3.5)>0.3){const h=Math.max(6,s.wm*k*1.6);r+=`<rect x="${x.toFixed(1)}" y="${(by-h).toFixed(1)}" width="3" height="${(2*h).toFixed(1)}" fill="#ddd" opacity=".5"/>`}}
  o+=r;if(m.hi){for(let i=0;i<260;i++)o+=`<rect x="${(X0+3+rnd(i)*(X1-X0-8)).toFixed(0)}" y="${(Y0+3+rnd(i+999)*(H-6)).toFixed(0)}" width="2" height="2" fill="#bbb" opacity=".8"/>`}
  return o},
 ro(s){const m=this.m(s);return[['Velocity range','+'+m.P.toFixed(0)+' / −'+m.N.toFixed(0),'cm/s about the baseline'],['Peak velocity shown',(m.vs).toFixed(0)+' cm/s',m.ae?'Angle error: '+(m.c>1?'over':'under')+'-estimates':'Accurate for this angle'],['Wall filter cutoff',m.vw.toFixed(0)+' cm/s',m.thump?'Too low: wall thump':m.gap?'Too high: gap near baseline':'Appropriate'],['Display',m.alias?'ALIASING':m.wd?'INVERTED':this.iss(s).length?'Needs adjusting':'Clean','Open the problem statement below']]}};
W.cfc={vb:'0 0 420 250',
 ctl:[['scale','Color scale (± cm/s)',10,80,5,30,fx(0,' cm/s')],['inv','Invert (0 = off, 1 = on)',0,1,1,0,v=>v?'On':'Off'],['gain','Color gain',0,100,5,50,fx(0,' %')],['wf','Wall filter',0,100,10,30,fx(0,' %')],['st','Box steer',-30,30,5,0,v=>(v>0?'+':'')+v+'°']],
 m(s){const a=s.a0-s.st,cs=Math.cos(a*Math.PI/180),vc=s.vp*cs*s.dirn,alias=Math.abs(vc)>s.scale,drop=Math.abs(cs)<0.17;return{a,cs,vc,alias,drop,tw:vc>=0,cut:s.scale*s.wf/250,hi:s.gain>80,lo:s.gain<25}},
 iss(s){const m=this.m(s),o=[];if(m.drop)o.push('Dropout: the beam is almost perpendicular to the vessel (steer the box or tilt the probe)');if(!m.drop&&m.alias)o.push('Aliasing: velocity exceeds the color scale');if(!m.drop&&m.tw===(!!s.inv))o.push('Color encoding is the reverse of the convention (red = toward the transducer)');if(m.hi)o.push('Color gain is too high: color noise appears in the tissue');if(m.lo)o.push('Color gain is too low: the vessel does not fill');if(!m.drop&&!m.alias&&!m.lo&&Math.abs(m.vc)*0.25<m.cut)o.push('Poor fill-in: the scale or wall filter is too high for this slow flow');return o},
 draw(s){const m=this.m(s),sk=(s.st*1.6);let o=SPF+`<rect width="420" height="250" fill="#000"/><g><rect x="40" y="10" width="370" height="230" fill="url(#sqg)"/><rect x="40" y="10" width="370" height="230" filter="url(#sqn)" opacity=".75"/></g>`;
  o+=`<rect x="60" y="97" width="330" height="46" fill="#8a8a8a" opacity=".6"/><rect x="60" y="102" width="330" height="36" fill="#020202"/>`;
  const x0=80,x1=370,ya=30,yb=215,box=[[x0+sk,ya],[x1+sk,ya],[x1-sk,yb],[x0-sk,yb]];o+=`<polygon points="${box.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#c9c24a"/>`;
  const pal=(m.tw!==!!s.inv)?RED:BLU,opp=(m.tw!==!!s.inv)?BLU:RED,prof=[.25,.65,1,.65,.25],segs=18,cl='<clipPath id="sqbx"><polygon points="'+box.map(p=>p.join(',')).join(' ')+'"/></clipPath>';
  o+=cl+'<g clip-path="url(#sqbx)">';
  for(let l=0;l<5;l++)for(let j=0;j<segs;j++){const v=Math.abs(m.vc)*prof[l]*(0.88+0.24*rnd(l*31+j)),mm=v/s.scale;
   if(m.drop&&l>=1&&l<=3&&j>3&&j<14)continue;if(m.lo&&rnd(l*17+j)<0.6)continue;if(v<m.cut||(mm<0.03))continue;
   const xa=64+j*(326/segs),ya2=104+l*7.2;o+=`<rect x="${xa.toFixed(1)}" y="${ya2.toFixed(1)}" width="${(326/segs+.6).toFixed(1)}" height="7.4" fill="${mm>1?rmp(opp,.85):rmp(pal,mm)}"/>`}
  if(m.hi)for(let i=0;i<220;i++)o+=`<rect x="${(60+rnd(i)*340).toFixed(0)}" y="${(30+rnd(i+500)*185).toFixed(0)}" width="2" height="2" fill="${rnd(i+9)<.5?'#ff3b00':'#1e5bff'}"/>`;
  o+='</g>';
  const top=(!s.inv)?RED:BLU,bot=(!s.inv)?BLU:RED;for(let i=0;i<30;i++){const mm=Math.abs(1-(i+.5)/15);o+=`<rect x="12" y="${(30+i*6).toFixed(1)}" width="12" height="6.4" fill="${rmp(i<15?top:bot,mm)}"/>`}
  o+=`<g font-size="10" fill="#ddd"><text x="6" y="24">+${s.scale}</text><text x="6" y="224">−${s.scale}</text><text x="4" y="240">cm/s</text></g>`;return o},
 ro(s){const m=this.m(s);return[['Doppler angle',m.a.toFixed(0)+'°',m.drop?'Near 90°: dropout':'Usable (≤ 60° is ideal)'],['Velocity component',Math.abs(m.vc).toFixed(0)+' cm/s',m.tw?'Toward the probe':'Away from the probe'],['Color scale','±'+s.scale+' cm/s',m.alias?'Exceeded: aliasing':'Within the scale'],['Display',this.iss(s).length?'Needs adjusting':'Clean','Read the problem statement']]}};
// ---------- console-style screens (layout modelled on a training simulator) ----------
const wrapTxt=(t,n)=>{const w=t.split(' '),L=[];let c='';w.forEach(x=>{if((c+' '+x).trim().length>n){L.push(c.trim());c=x}else c+=' '+x});if(c.trim())L.push(c.trim());return L};
const consBottom=(title,rows,hiKey,ctl,s,mode,stmt)=>{
 const x=10,y=244;let o=`<rect x="${x}" y="${y}" width="272" height="20" fill="none" stroke="#ebe13c"/><text x="${x+136}" y="${y+14}" font-size="11" font-weight="700" fill="#f0e63c" text-anchor="middle">${title}</text>`;
 rows.forEach((r,i)=>{const yy=y+36+i*10.4,on=(r[2]===hiKey)||(hiKey==='scale'&&r[2]==='scale2');if(on)o+=`<rect x="${x}" y="${yy-9}" width="252" height="12" fill="none" stroke="#ebe13c"/>`;
  o+=`<circle cx="${x+9}" cy="${yy-3}" r="3.3" fill="none" stroke="#8fc3e6"/><text x="${x+20}" y="${yy}" font-size="9.5" font-weight="700" fill="#eee">${r[0]}</text><text x="${x+248}" y="${yy}" font-size="9.5" font-weight="700" fill="#eee" text-anchor="end">${r[1]}</text>`});
 const c=ctl.find(c=>c[0]===hiKey),bx=294,by=244;
 o+=`<rect x="${bx}" y="${by}" width="180" height="112" rx="4" fill="#0b0b0b" stroke="${c?'#f2b705':'#444'}" stroke-width="${c?3:1}"/>`;
 if(c){const f=clamp((s[c[0]]-c[2])/(c[3]-c[2]),0,1),tx=bx+14+f*(152);
  o+=`<rect x="${bx+14}" y="${by+10}" width="152" height="18" fill="none" stroke="#ebe13c"/><text x="${bx+90}" y="${by+23}" font-size="10.5" font-weight="700" fill="#f0e63c" text-anchor="middle">${c[1].replace(/ \(.*\)/,'')}</text>`;
  [0,.25,.5,.75,1].forEach(q=>{const v=c[2]+q*(c[3]-c[2]);o+=`<text x="${bx+14+q*152}" y="${by+46}" font-size="8.5" fill="#ddd" text-anchor="middle">${Math.round(v)}</text>`});
  o+=`<rect x="${bx+10}" y="${by+54}" width="160" height="38" fill="#d9d6cd"/><line x1="${bx+14}" x2="${bx+166}" y1="${by+73}" y2="${by+73}" stroke="#777"/><rect x="${tx-4}" y="${by+62}" width="8" height="22" fill="#8a8a8a" stroke="#444"/><text x="${bx+90}" y="${by+106}" font-size="9" fill="#f0e63c" text-anchor="middle">${c[6](s[c[0]])}</text>`}
 else o+=`<text x="${bx+90}" y="${by+60}" font-size="10" fill="#888" text-anchor="middle">Move a slider above</text><text x="${bx+90}" y="${by+74}" font-size="10" fill="#888" text-anchor="middle">to adjust that setting</text>`;
 const tx0=486;o+=`<rect x="${tx0}" y="${by}" width="148" height="20" fill="none" stroke="#ddd"/><text x="${tx0+74}" y="${by+14}" font-size="10" font-weight="700" fill="#eee" text-anchor="middle">Time Gain Compensation</text>`;
 [5,25,50,75,100].forEach((v,i)=>{const yy=by+36+i*16;o+=`<line x1="${tx0+8}" x2="${tx0+110}" y1="${yy}" y2="${yy}" stroke="#777" stroke-width="2"/><rect x="${tx0+8+[10,25,45,70,95][i]}" y="${yy-6}" width="6" height="12" fill="#9a9a9a"/><text x="${tx0+130}" y="${yy+3}" font-size="9" fill="#ddd" text-anchor="middle">${v}</text>`});
 ['PW','CW','Color','2D','M-Mode','Freeze','Tools'].forEach((n,i)=>{const x2=294+i*49,on=n===mode;o+=`<rect x="${x2}" y="364" width="46" height="26" fill="none" stroke="${on?'#ebe13c':'#ddd'}"/><text x="${x2+23}" y="381" font-size="9.5" font-weight="700" fill="${on?'#f0e63c':'#ddd'}" text-anchor="middle">${n}</text>`});
 const L=wrapTxt(stmt.replace(/^PROBLEM:\s*/,''),112).slice(0,3);o+=`<rect x="10" y="396" width="624" height="40" fill="#fff"/><text x="16" y="408" font-size="8.8" fill="#111"><tspan font-weight="700">Problem Statement:</tspan> ${esc(L[0]||'')}</text>`+L.slice(1).map((t,i)=>`<text x="16" y="${419+i*10}" font-size="8.8" fill="#111">${esc(t)}</text>`).join('');
 return o};
W.pwc.vb='0 0 640 440';
W.pwc.draw=function(s){const m=this.m(s),X0=332,X1=592,Y0=10,Y1=236,H=Y1-Y0,k=H/(m.P+m.N),by=Y0+H*m.P/(m.P+m.N);
 let o=SPF+`<rect width="640" height="440" fill="#000"/>`;
 // 2D strip
 o+=`<rect x="10" y="10" width="304" height="226" fill="url(#sqg)"/><rect x="10" y="10" width="304" height="226" filter="url(#sqn)" opacity=".7"/><polygon points="10,84 314,100 314,142 10,128" fill="#8a8a8a" opacity=".6"/><polygon points="10,92 314,108 314,134 10,120" fill="#020202"/>`;
 const gy=114,ar=(s.ang)*Math.PI/180,dx=Math.sin(ar)*50,dy=Math.cos(ar)*50;
 o+=`<line x1="162" x2="162" y1="10" y2="${gy-4}" stroke="#ebe13c" stroke-dasharray="3 3"/><line x1="${162-dx}" y1="${gy-dy}" x2="${162+dx}" y2="${gy+dy}" stroke="#ebe13c"/><rect x="156" y="${gy-4}" width="12" height="8" fill="none" stroke="#ebe13c"/>`;
 // spectral
 o+=`<rect x="${X0}" y="${Y0}" width="${X1-X0}" height="${H}" fill="#050505" stroke="#444"/><line x1="${X0}" x2="${X1}" y1="${by}" y2="${by}" stroke="#e5e0a8"/>`;
 const step=m.P+m.N>220?50:m.P+m.N>120?20:10;for(let v=Math.floor(m.P/step)*step;v>=-m.N;v-=step){const yy=by-v*k;if(yy>=Y0&&yy<=Y1)o+=`<line x1="${X1+2}" x2="${X1+8}" y1="${yy}" y2="${yy}" stroke="#ccc"/><text x="${X1+11}" y="${yy+3}" font-size="9.5" fill="#ddd">${Math.abs(v)}</text>`}
 o+=`<rect x="${X1+34}" y="${Y0+40}" width="12" height="80" fill="#f4f4f4"/><text x="${X1+40}" y="${Y0+80}" font-size="8" fill="#111" text-anchor="middle" transform="rotate(90 ${X1+40} ${Y0+80})">cm/s</text>`;
 const op=(m.lo?0.28:0.3+0.7*s.gain/100).toFixed(2),Yv=u=>by-u*k,n=130;let r='';
 for(let i=0;i<n;i++){const x=X0+3+i*(X1-X0-6)/n,e=wave(i/n*4.2),v=s.vp*m.c*e;if(e<0.07)continue;let lo=v>0.2*s.vp*m.c?v*0.72:v*0.3;if(m.hi)lo=0;
  if(v<m.vw)continue;lo=Math.max(lo,m.vw);const lim=m.lim,top=Math.min(v,lim),sg=m.sg;
  if(lo<top)r+=`<rect x="${x.toFixed(1)}" y="${Math.min(Yv(sg*lo),Yv(sg*top)).toFixed(1)}" width="2.2" height="${(Math.abs(top-lo)*k+1).toFixed(1)}" fill="#f2f2f2" opacity="${op}"/>`;
  if(v>lim){const opl=sg>0?m.N:m.P,w2=Math.min(v-lim,opl);r+=`<rect x="${x.toFixed(1)}" y="${Math.min(Yv(-sg*opl),Yv(-sg*(opl-w2))).toFixed(1)}" width="2.2" height="${(w2*k+1).toFixed(1)}" fill="#f2f2f2" opacity="${op}"/>`}
  if(m.thump&&e>0.3){const h2=Math.max(6,s.wm*k*1.6);r+=`<rect x="${x.toFixed(1)}" y="${(by-h2).toFixed(1)}" width="2.2" height="${(2*h2).toFixed(1)}" fill="#ddd" opacity=".5"/>`}}
 o+=r;if(m.hi)for(let i=0;i<300;i++)o+=`<rect x="${(X0+3+rnd(i)*(X1-X0-8)).toFixed(0)}" y="${(Y0+3+rnd(i+999)*(H-6)).toFixed(0)}" width="2" height="2" fill="#bbb" opacity=".8"/>`;
 const P=m.P,N=m.N,rows=[['Output Power','50 %','op'],['Sample Size','2 mm','ss'],['Velocity Scale (upper)',P.toFixed(0)+' cm/s','scale'],['Velocity Scale (lower)','-'+N.toFixed(0)+' cm/s','scale2'],['Baseline',s.bs===0?'Center':(s.bs>0?'+':'')+s.bs+' %','bs'],['Gain',s.gain+' %','gain'],['Invert',s.inv?'On':'Off','inv'],['Wall Filter',s.wf+' Hz','wf'],['Angle Correct',s.ang+' degrees','ang'],['Gate Depth','3 cm','gd']];
 return o+consBottom('Pulsed Wave Doppler Settings',rows,s._last,this.ctl,s,'PW',s._stmt||'')};
W.cfc.vb='0 0 640 440';
W.cfc.draw=function(s){const m=this.m(s),sk=s.st*1.8;
 let o=SPF+`<rect width="640" height="440" fill="#000"/><rect x="60" y="10" width="400" height="226" fill="url(#sqg)"/><rect x="60" y="10" width="400" height="226" filter="url(#sqn)" opacity=".7"/>`;
 o+=`<rect x="70" y="97" width="380" height="50" fill="#8a8a8a" opacity=".6"/><rect x="70" y="103" width="380" height="38" fill="#020202"/>`;
 const x0=110,x1=410,ya=30,yb=218,box=[[x0+sk,ya],[x1+sk,ya],[x1-sk,yb],[x0-sk,yb]],bp=box.map(p=>p.join(',')).join(' ');o+=`<polygon points="${bp}" fill="none" stroke="#c9c24a"/><clipPath id="sqbx"><polygon points="${bp}"/></clipPath><g clip-path="url(#sqbx)">`;
 const tw=m.tw!==!!s.inv,pal=tw?RED:BLU,opp=tw?BLU:RED,prof=[.25,.65,1,.65,.25],segs=22;
 for(let l=0;l<5;l++)for(let j=0;j<segs;j++){const v=Math.abs(m.vc)*prof[l]*(0.88+0.24*rnd(l*31+j)),mm=v/s.scale;
  if(m.drop&&l>=1&&l<=3&&j>4&&j<17)continue;if(m.lo&&rnd(l*17+j)<0.6)continue;if(v<m.cut||mm<0.03)continue;
  o+=`<rect x="${(74+j*(372/segs)).toFixed(1)}" y="${(105+l*7.6).toFixed(1)}" width="${(372/segs+.6).toFixed(1)}" height="7.8" fill="${mm>1?rmp(opp,.85):rmp(pal,mm)}"/>`}
 if(m.hi)for(let i=0;i<260;i++)o+=`<rect x="${(70+rnd(i)*380).toFixed(0)}" y="${(30+rnd(i+500)*188).toFixed(0)}" width="2" height="2" fill="${rnd(i+9)<.5?'#ff3b00':'#1e5bff'}"/>`;
 o+='</g>';const top=!s.inv?RED:BLU,bot=!s.inv?BLU:RED;for(let i=0;i<40;i++){const mm=Math.abs(1-(i+.5)/20);o+=`<rect x="22" y="${(30+i*5).toFixed(1)}" width="14" height="5.4" fill="${rmp(i<20?top:bot,mm)}"/>`}
 o+=`<g font-size="10" fill="#ddd"><text x="20" y="24">${s.scale}</text><text x="18" y="238">-${s.scale}</text><text x="16" y="250">cm/s</text></g>`;
 const pr=[['FR','13'],['Frq','5.0'],['Gn',s.gain],['Scale',s.scale],['WF',s.wf+'%'],['Steer',(s.st>0?'+':'')+s.st+'°'],['Angle',m.a.toFixed(0)+'°']];
 o+=`<g font-family="Courier New,monospace" font-size="11" fill="#e5e0a8"><text x="478" y="26" fill="#fff" font-weight="700">CF</text>${pr.map((p,i)=>`<text x="478" y="${46+i*16}">${p[0]}</text><text x="626" y="${46+i*16}" text-anchor="end">${p[1]}</text>`).join('')}</g>`;
 const rows=[['Output Power','50 %','op'],['Color Scale','±'+s.scale+' cm/s','scale'],['Baseline','Center','bl'],['Color Gain',s.gain+' %','gain'],['Wall Filter',s.wf+' %','wf'],['Invert',s.inv?'On':'Off','inv'],['Box Steer',(s.st>0?'+':'')+s.st+' degrees','st']];
 return o+consBottom('Color Doppler Settings',rows,s._last,this.ctl,s,'Color',s._stmt||'')};

const PB={vp:80,vd:25,act:60,dirn:1,wm:10},CB={vp:70,a0:60,dirn:1};
TP.push(
{k:'pwc',w:'pwc',n:'PW Doppler console',qs:[
{q:'PROBLEM: Adjust the console settings to eliminate the artifact and allow accurate measurement of peak velocity toward the transducer. (Peak flow is about 80 cm/s.) Press Check my setup when done.',set:{...PB,scale:40,bs:0,gain:55,wf:400,ang:60,inv:0},chk:1,e:'Aliasing occurs when the Doppler shift exceeds the Nyquist limit (PRF/2). Raise the velocity scale (PRF), or shift the baseline to give the forward direction more of the scale, so the whole peak is displayed. Lowering the scale or changing gain does not help.'},
{q:'PROBLEM: A band of low-frequency signal bursts around the baseline with each beat. Adjust the console to remove it without losing slow diastolic flow. Press Check my setup when done.',set:{...PB,scale:100,bs:0,gain:55,wf:50,ang:60,inv:0},chk:1,e:'Wall thump is low-frequency, high-amplitude signal from vessel wall motion. A higher wall filter rejects it. Raise the filter enough to clear the thump, but not so high that the slow diastolic flow is cut.'},
{q:'PROBLEM: A clear gap appears above and below the baseline and the slow diastolic flow is missing. Adjust the console to restore it. Press Check my setup when done.',set:{...PB,scale:100,bs:0,gain:55,wf:900,ang:60,inv:0},chk:1,e:'A wall filter set too high removes low-frequency Doppler shifts, which creates a gap at the baseline and cuts slow flow. Lower the wall filter (but keep it above the wall-thump level).'},
{q:'PROBLEM: The spectral window is filled with noise and the waveform looks broad. Adjust the console to clean up the trace. Press Check my setup when done.',set:{...PB,scale:100,bs:0,gain:95,wf:400,ang:60,inv:0},chk:1,e:'Excessive spectral gain amplifies noise and fills the clear window (spectral broadening look-alike). Lowering the spectral gain restores the clear window and reduces spectral crosstalk.'},
{q:'PROBLEM: Flow is toward the transducer, but it is plotted below the baseline. Correct the display. Press Check my setup when done.',set:{...PB,scale:100,bs:0,gain:55,wf:400,ang:60,inv:1},chk:1,e:'Flow toward the transducer is plotted above the baseline unless the display is inverted. Turning Invert off puts forward flow back above the baseline.'},
{q:'PROBLEM: The measured peak velocity is about half of the true value. The true Doppler angle is 60°. Correct the setting that causes this error. Press Check my setup when done.',set:{...PB,wm:5,scale:100,bs:0,gain:55,wf:400,ang:0,inv:0},chk:1,e:'The machine computes velocity as shift ÷ cos(θ). Angle correct must match the real beam-to-flow angle (about 60° here). With it set to 0°, cos θ = 1 is used instead of 0.5, so the velocity is underestimated by half.'},
{q:'PROBLEM: Adjust the console setting(s) to eliminate the artifacts and allow the accurate measurement of peak velocity toward the transducer. Peak flow is about 110 cm/s. Press Check my setup when done.',set:{...PB,vp:110,scale:60,bs:0,gain:55,wf:50,ang:60,inv:0},chk:1,e:'Two problems are present: aliasing (peak 110 cm/s exceeds the ±60 cm/s scale; raise the scale or shift the baseline) and wall thump (wall filter 50 Hz is too low; raise it). Fix both without cutting diastolic flow or changing gain.'}
]},
{k:'cfc',w:'cfc',n:'Color Doppler console',qs:[
{q:'PROBLEM: Flow is toward the transducer, but the lumen shows blue with a red-yellow mosaic in the center. The color bar shows blue above the baseline. Make the display follow the convention (red = toward) and remove the artifact. Press Check my setup when done.',set:{...CB,vp:70,scale:20,inv:1,gain:50,wf:30,st:0},chk:1,e:'Two fixes: the mosaic in the high-velocity center is aliasing, so raise the color scale (PRF); and the color map is inverted relative to the convention, so toggle Invert so that flow toward the transducer is red.'},
{q:'PROBLEM: Normal laminar flow in an artery shows a mixed color mosaic in the center of the vessel. Adjust the console to clear it. Press Check my setup when done.',set:{...CB,vp:80,a0:50,scale:15,inv:0,gain:50,wf:30,st:0},chk:1,e:'A mosaic of reversed colors in the highest-velocity center of normal flow is color aliasing. Raising the color scale (PRF) increases the Nyquist limit and removes it.'},
{q:'PROBLEM: Colored speckles appear in the tissue around the vessel. Adjust the console to remove them. Press Check my setup when done.',set:{...CB,vp:40,scale:30,inv:0,gain:95,wf:30,st:0},chk:1,e:'Color gain that is too high amplifies noise so color pixels appear outside the vessel (color bleeding/noise). Lower the color gain until the speckle disappears but the vessel still fills.'},
{q:'PROBLEM: The vessel runs parallel to the skin, the color box is perpendicular to it, and color is missing from the center of the lumen. Adjust the console to restore color. Press Check my setup when done.',set:{...CB,vp:50,a0:90,scale:30,inv:0,gain:50,wf:30,st:0},chk:1,e:'At 90° the Doppler shift is zero (cos 90° = 0), so color drops out. Steer the color box (or tilt the probe) to a Doppler angle of 60° or less; the box is steered so the beam is not perpendicular to the flow.'},
{q:'PROBLEM: Slow venous flow does not fill the vessel completely. Adjust the console to improve fill-in. Press Check my setup when done.',set:{...CB,vp:12,a0:30,scale:70,inv:0,gain:50,wf:30,st:0},chk:1,e:'A high scale (PRF) is insensitive to slow flow, and the wall filter then removes what remains. Lower the color scale (and keep the wall filter low) so slow flow is displayed across the lumen.'}
]});

// ---------- state & render ----------
let sv={};try{sv=JSON.parse(localStorage.getItem('spi-semi-v1')||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem('spi-semi-v1',JSON.stringify(sv))}catch(e){}};
let ti=0,qi=0,st={},wk=null;
const L='ABCDE',key=()=>TP[ti].k+':'+qi;
function tabs(){$('sq-tabs').innerHTML=TP.map((t,i)=>{const d=t.qs.filter((_,j)=>sv[t.k+':'+j]).length;return`<button class="chip sm" data-t="${i}" aria-pressed="${i===ti}">${esc(t.n)} (${d}/${t.qs.length})</button>`}).join('')}
function buildWidget(reset){const t=TP[ti],w=W[t.w],q=t.qs[qi];
  if(wk!==t.w||reset){w.ctl.forEach(c=>st[c[0]]=c[5])}
  Object.assign(st,q.set||{});st._stmt=q.chk?q.q:'';st._last=null;wk=t.w;
  $('sq-body').innerHTML=`<div class="lab-grid sq-wid"><div class="lab-controls">${w.ctl.map(c=>`<div class="ctrl-box"><div class="ctrl-hdr"><span>${c[1]}</span><span class="ctrl-val" id="sv-${c[0]}"></span></div><input type="range" id="sc-${c[0]}" min="${c[2]}" max="${c[3]}" step="${c[4]}" value="${st[c[0]]}"></div>`).join('')}</div>
  <div><div class="lab-readouts" id="sq-ro"></div><div class="viz-box"><svg class="viz-svg" id="sq-svg" viewBox="${w.vb||'0 0 420 150'}"${w.vb?' style="height:auto;aspect-ratio:'+w.vb.split(' ')[2]+'/'+w.vb.split(' ')[3]+';background:#000"':''} role="img" aria-label="Interactive diagram"></svg></div></div></div><div class="sq-qcard" id="sq-q"></div>`;
  w.ctl.forEach(c=>$('sc-'+c[0]).addEventListener('input',e=>{st[c[0]]=parseFloat(e.target.value);st._last=c[0];draw()}));
  draw();question()}
function draw(){const w=W[TP[ti].w];w.ctl.forEach(c=>$('sv-'+c[0]).textContent=c[6](st[c[0]]));
  $('sq-svg').innerHTML=w.draw(st);
  $('sq-ro').innerHTML=w.ro(st).map(r=>`<div class="ro-card"><span class="ro-lbl">${r[0]}</span><span class="ro-num">${r[1]}</span><span class="ro-sub">${r[2]}</span></div>`).join('')}
function question(){const t=TP[ti],q=t.qs[qi],r=sv[key()];
  let h=`<div class="meta">${esc(t.n)} · Question ${qi+1} of ${t.qs.length}${r?`<span class="sq-tag ${r.ok?'ok':'bad'}">${r.ok?'Correct':'Missed'}</span>`:''}</div><p class="q">${esc(q.q)}</p>`;
  h+=(q.chk?[]:q.o).map((o,i)=>{let c='';if(r){if(i===q.a)c=' ok';else if(i===r.p)c=' bad'}return`<button class="opt${c}" data-i="${i}" ${r?'disabled':''}><span class="l">${L[i]}</span><span>${esc(o)}</span></button>`}).join('');
  if(q.chk)h+=`<div class="nav" style="margin-top:8px"><button class="btn p" id="sq-ck">Check my setup</button></div>`;
  if(r&&q.chk)h+=`<div class="fb ${r.ok?'ok':'bad'}"><strong>${r.ok?'Correct setup':'Not yet'}</strong>${r.ok?'':'Still wrong: '+esc((r.iss||[]).join('; '))+'. '}${esc(q.e)}</div>`;
  else if(r)h+=`<div class="fb ${r.ok?'ok':'bad'}"><strong>${r.ok?'Correct':'Incorrect'}</strong>${r.ok?'':'Correct answer: '+L[q.a]+'. '}${esc(q.e)}</div>`;
  h+=`<div class="nav"><button class="btn" id="sq-pv" ${qi?'':'disabled'}>Back</button><button class="btn" id="sq-rs">Reset setup</button><span class="sp">${qi+1} / ${t.qs.length}</span><button class="btn p" id="sq-nx" ${qi<t.qs.length-1?'':'disabled'}>Next</button></div>`;
  $('sq-q').innerHTML=h}
$('sq-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;ti=+b.dataset.t;qi=0;tabs();buildWidget(true)});
$('sq-body').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const q=TP[ti].qs[qi];
  if(b.dataset.i!==undefined&&!sv[key()]){const p=+b.dataset.i;sv[key()]={p,ok:p===q.a};save();tabs();question()}
  else if(b.id==='sq-ck'){const w=W[TP[ti].w],iss=w.iss(st),ok=iss.length===0;sv[key()]={p:-1,ok,iss};save();tabs();question()}
  else if(b.id==='sq-pv'&&qi>0){qi--;buildWidget(true)}
  else if(b.id==='sq-nx'&&qi<TP[ti].qs.length-1){qi++;buildWidget(true)}
  else if(b.id==='sq-rs')buildWidget(true)});

// ---------- reset progress (interactive questions) ----------
const sqBar=document.createElement('div');sqBar.className='nav';sqBar.style.margin='6px 0 10px';
sqBar.innerHTML='<button class="btn" id="sq-rt">Reset this topic</button><button class="btn" id="sq-ra">Reset all interactive progress</button>';
$('sq-tabs').after(sqBar);
function resetSemi(all){
  const keys=Object.keys(sv).filter(k=>all||k.startsWith(TP[ti].k+':'));
  if(!keys.length){alert('Nothing to reset yet.');return false}
  const what=all?'ALL interactive question progress':'your progress for "'+TP[ti].n+'"';
  if(!confirm('Reset '+what+'?\n\nThis clears '+keys.length+' answered question'+(keys.length===1?'':'s')+(all?'':' in this topic only')+'. Mock exams and other progress are not affected.'))return false;
  keys.forEach(k=>delete sv[k]);save();return true}
$('sq-rt').onclick=()=>{if(resetSemi(false)){tabs();buildWidget(true)}};
$('sq-ra').onclick=()=>{if(resetSemi(true)){tabs();buildWidget(true)}};
window.resetSemiAll=()=>{sv={};save()};
// ---------- interactive questions inside mock exams ----------
const TMAP={focus:2,tgc:2,gain:2,base:3,prf:3,shd:0,rev:0,mir:0,spd:0};
const ixAll=(k,j)=>{const ti2=TP.findIndex(t=>t.k===k),t=TP[ti2],q=t.qs[j];return{n:QMAX+TP.slice(0,ti2).reduce((a,x)=>a+x.qs.length,0)+j+1,t:TMAP[k],q:q.q,o:q.o.slice(),a:[q.a],e:q.e,ix:1,w:t.w,k:k,set:q.set||{}}};
const CT=['focus','tgc','gain','base','prf'],AR=['shd','rev','mir','spd'];
const ixPick=i=>{const GA=['tgc','gain'];return[ixAll('focus',i%4),ixAll(GA[i%2],(i+1)%4),ixAll(AR[i%4],(i+2)%4),ixAll('base',(i+3)%4),ixAll('prf',i%4)]};
const ixst={};
function ixMount(host,q){const w=W[q.w];let s=ixst[q.n];if(!s){s=ixst[q.n]={};w.ctl.forEach(c=>s[c[0]]=c[5]);Object.assign(s,q.set||{})}
  host.innerHTML=`<div class="lab-grid sq-wid"><div class="lab-controls">${w.ctl.map(c=>`<div class="ctrl-box"><div class="ctrl-hdr"><span>${c[1]}</span><span class="ctrl-val" data-v="${c[0]}"></span></div><input type="range" data-c="${c[0]}" min="${c[2]}" max="${c[3]}" step="${c[4]}" value="${s[c[0]]}"></div>`).join('')}</div><div><div class="lab-readouts"></div><div class="viz-box"><svg class="viz-svg" viewBox="${w.vb||'0 0 420 150'}"${w.vb?' style="height:auto;aspect-ratio:'+w.vb.split(' ')[2]+'/'+w.vb.split(' ')[3]+';background:#000"':''} role="img" aria-label="Interactive diagram"></svg></div></div></div>`;
  const paint=()=>{w.ctl.forEach(c=>{host.querySelector('[data-v="'+c[0]+'"]').textContent=c[6](s[c[0]])});host.querySelector('svg').innerHTML=w.draw(s);host.querySelector('.lab-readouts').innerHTML=w.ro(s).map(r=>`<div class="ro-card"><span class="ro-lbl">${r[0]}</span><span class="ro-num">${r[1]}</span><span class="ro-sub">${r[2]}</span></div>`).join('')};
  host.querySelectorAll('input[data-c]').forEach(inp=>inp.addEventListener('input',e=>{s[inp.dataset.c]=parseFloat(e.target.value);paint()}));paint()}
window.IXQ={pick:ixPick,mount:ixMount,count:TP.reduce((a,t)=>a+t.qs.length,0)};
// ---------- navigation ----------
const hide=()=>['hm','qz','mk','lb'].forEach(i=>{const x=$(i);if(x)x.style.display='none'});
function open(){hide();$('sq').style.display='block';tabs();buildWidget(true);window.scrollTo(0,0)}
function close(){$('sq').style.display='none';window.home()}
$('sq-bk').onclick=close;
const hb=document.createElement('button');hb.className='icon-btn';hb.id='sq-open';hb.type='button';hb.textContent='Interactive Qs';hb.title='Semi-interactive questions';hb.onclick=open;
document.querySelector('.hdr-actions').insertBefore(hb,document.querySelector('.hdr-actions').firstChild);
const lo=$('lb-open');if(lo)lo.addEventListener('click',()=>{$('sq').style.display='none'});
['th','wd'].forEach(()=>{});
const oh=window.home;
window.home=function(){$('sq').style.display='none';oh.apply(this,arguments);const hm=$('hm'),w=document.createElement('div');
  w.innerHTML=`<div class="sec-lbl">Semi-interactive questions</div><div class="hm" style="margin-bottom:16px"><button class="tc" style="border-left:4px solid var(--acc);grid-column:1 / -1"><div><h2><span class="nm">⚙</span>Focus · TGC · Overall gain · Doppler baseline · PRF scale limit · Shadowing/enhancement · Reverberation · Mirror image · Speed error · PW Doppler console · Color Doppler console</h2><small>${TP.reduce((a,t)=>a+t.qs.length,0)} questions (overall #${Q.length+1}–#${Q.length+TP.reduce((a,t)=>a+t.qs.length,0)}) · move the controls, watch the diagram, then answer</small></div></button></div>`;
  w.firstElementChild.nextElementSibling.firstElementChild.addEventListener('click',e=>{e.stopPropagation();open()});
  const ref=hm.children[1]||null;while(w.firstChild)hm.insertBefore(w.firstChild,ref)};
$('bk').onclick=window.home;
window.home();
})();
