const creansoAnimations = (() => {
// Fixed seed keeps the composition stable while switching between backgrounds.
let seed = 924517;
function random() {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 4294967296;
}
const tau = Math.PI * 2;
const dust = Array.from({length: 135}, () => [random(), random(), random()]);
const stars = Array.from({length: 3400}, (_, i) => {
  const radius = .025 + random() ** .78;
  return {
    radius,
    angle: i % 4 * tau / 4 + 3.9 * Math.log(radius + .16) + (random() - .5) * (.8 + radius),
    lift: (random() - .5) * (1.12 - radius) * .17,
    size: .4 + random() ** 3 * 1.65,
    shade: random()
  };
});
function glow(c,x,y,r,center,edge) {
  const gradient = c.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,center);
  gradient.addColorStop(.28,edge);
  gradient.addColorStop(1,'transparent');
  c.fillStyle = gradient;
  c.fillRect(x-r,y-r,2*r,2*r);
}
function sky(c,w,h,t) {
  for (const [x,y,k] of dust) {
    c.fillStyle = 'rgba(177,208,255,' + (.16 + k * .37) + ')';
    c.fillRect(x*w,((y + t*.0006*(1+k))%1)*h,1+k,1+k);
  }
}
function galaxy(c,w,h,t,progress = 0) {
  // Retain the selected composition at the top, then reveal more of the disk.
  const startTilt = Math.acos(.63 * .78);
  const endTilt = Math.PI / 8;
  const eased = 1 - (1 - progress) ** 3;
  const tilt = startTilt + (endTilt - startTilt) * eased;
  const diskScale = Math.cos(tilt) / .78;
  const heightScale = .63 * Math.sin(tilt) / Math.sin(startTilt);
  sky(c,w,h,t);
  const cx = w*.52, cy = h*.54, r = Math.min(w*.62,h*.76);
  c.save();
  c.translate(cx,cy);
  c.rotate(-.30 + .045*Math.sin(t*.12));
  c.globalCompositeOperation = 'lighter';
  c.scale(1,diskScale);
  glow(c,0,0,r*.91,'#542c7d80','#302c7030');
  for (const s of stars) {
    const a = s.angle + t * (.065 + .028/(s.radius+.22));
    const x = r * s.radius * Math.cos(a);
    const y = r * (s.radius*Math.sin(a)*.78 + s.lift*heightScale/diskScale);
    const warm = s.radius < .31 || (s.shade > .83 && s.radius < .73);
    c.fillStyle = warm ? (s.shade>.6?'#ffb076ce':'#ff61117a') : (s.shade>.44?'#65bbffb8':'#9870ff94');
    const size = s.size * Math.max(.67,r/530);
    c.fillRect(x,y,size,size*1.35*.63/diskScale);
  }
  glow(c,0,0,r*.22,'#fff6dfff','#ff721b9c');
  c.restore();
}
function terrain(c,w,h,t) {
  const horizon = h*.24;
  glow(c,w*.65,horizon,w*.52,'#41296675','#26375c55');
  sky(c,w,h,t);
  const rows = 54, cols = 80;
  const scroll = t*.6;
  let previous;
  for(let j=rows;j>=0;j--) {
    const depth = j + 1 - scroll%1;
    const scale = 1/(1+depth*.081);
    const row = [];
    for(let i=0;i<=cols;i++) {
      const x = (i-cols/2)/cols*6;
      const z = (j+Math.floor(scroll))*.11;
      const ridge = .5*Math.sin(x*2.7 + z*.61) + .27*Math.cos(x*4.8-z*.9) + .14*Math.sin(x*7.7+z);
      const valley = .2 + Math.min(1,Math.abs(x-.23*Math.sin(z))*.7);
      row.push([w*.5+x*w*.65*scale,horizon+h*scale*(.95-ridge*valley*.59)]);
    }
    const hot = (j+Math.floor(scroll))%16===0;
    c.beginPath();
    row.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y));
    if(previous) for(let i=0;i<=cols;i+=2) {
      c.moveTo(...row[i]); c.lineTo(...previous[i]);
    }
    c.strokeStyle = hot ? 'rgba(255,123,48,.94)' : 'hsla('+(195+j*1.3)+',90%,68%,'+(.18+scale*.65)+')';
    c.lineWidth = hot ? 1.65 : .8;
    c.stroke();
    previous=row;
  }
}
const gems = Array.from({length:25},(_,i)=>({
  x:i===0?.48:random(), y:i===0?.53:random(),
  size:i===0?.34:.022+random()**2*.11, tilt:random()*tau,
  speed:.09+random()*.2, warm:i%4===0
})).sort((a,b)=>a.size-b.size);
function crystal(c,w,h,t) {
  glow(c,w*.48,h*.50,Math.min(w,h)*.82,'#343c7966','#2c175544');
  sky(c,w,h,t);
  for(const g of gems) {
    const size = Math.min(w,h)*g.size;
    const angle = t*g.speed+g.tilt;
    const point = (i,y,r) => {
      const a=i*tau/6+angle;
      const x=Math.cos(a)*r, z=Math.sin(a)*r;
      const lean=-.38 + .15*Math.sin(angle*.63);
      const v=y*.91-z*.40;
      return [w*g.x+size*(x*Math.cos(lean)-v*Math.sin(lean)),h*g.y+size*(x*Math.sin(lean)+v*Math.cos(lean)) + Math.sin(angle)*size*.06,z*.91+y*.40];
    };
    const faces=[];
    const upper=point(0,-1.23,0),lower=point(0,1.26,0);
    for(let i=0;i<6;i++) {
      const a=point(i,-.49,.62), b=point(i+1,-.49,.62);
      const d=point(i,.48,.56), e=point(i+1,.48,.56);
      faces.push([upper,a,b],[a,d,e,b],[lower,e,d]);
    }
    const depth=f=>f.reduce((sum,p)=>sum+p[2],0)/f.length;
    faces.sort((a,b)=>depth(a)-depth(b));
    for(const f of faces) {
      const light=.5+.5*Math.sin((f[0][0]+f[1][0]-2*w*g.x)/size*2.6+depth(f)*4);
      const hue=g.warm ? 14+27*light : 194+64*(1-light);
      c.fillStyle='hsla('+hue+',90%,'+(18+light*51)+'%,.84)';
      c.strokeStyle='hsla('+hue+',98%,85%,.44)';
      c.lineWidth=.75;
      c.beginPath(); c.moveTo(f[0][0],f[0][1]);
      for(const p of f.slice(1)) c.lineTo(p[0],p[1]);
      c.closePath(); c.fill(); c.stroke();
    }
  }
}
function helix(c,w,h,t) {
  sky(c,w,h,t);
  const r=Math.min(w*.27,h*.235), middle=h*.51;
  glow(c,w*.45,middle,r*2.4,'#42376a77','#102e5233');
  const strands=[];
  const point=(u,side,offset=0)=>{
    const a=u*9.5-t*.42+side*Math.PI+offset;
    const z=Math.cos(a);
    return [w*u + Math.sin(a)*r*.23,middle+(u-.5)*h*.38+Math.sin(a)*r+Math.sin(u*4-t*.15)*r*.24,z];
  };
  for(let j=0;j<=104;j++) {
    const u=j/88-.09;
    for(let side=0;side<2;side++) {
      const a=point(u,side);
      for(let k=-2;k<=2;k++) {
        const p=point(u,side,k*.054),q=point(u+1/88,side,k*.054);
        strands.push({p,q,z:p[2],color:side?'190,137,255':'255,117,43',width:k===0?2.8:1.05});
      }
      if(side===0 && j%3===0) {
        const b=point(u,1),mid=a.map((v,i)=>(v+b[i])/2);
        strands.push({p:a,q:mid,z:a[2]*.49,color:'255,157,86',width:1.6},{p:mid,q:b,z:b[2]*.49,color:'107,199,255',width:1.6});
      }
    }
  }
  strands.sort((a,b)=>a.z-b.z);
  for(const s of strands) {
    c.strokeStyle='rgba('+s.color+','+(.31+.66*(s.z+1)/2)+')';
    c.lineWidth=s.width*(1+s.z*.28);
    c.beginPath();c.moveTo(s.p[0],s.p[1]);c.lineTo(s.q[0],s.q[1]);c.stroke();
  }
  for(let k=0;k<8;k++) {
    const u=(k/8+t*.035)%1;
    const p=point(u,k%2);
    glow(c,p[0],p[1],9+3*p[2],'#fff4dbee',k%2?'#845bff88':'#ff682e88');
  }
}
return {galaktyka:galaxy, krajobraz:terrain, krysztaly:crystal, helisa:helix};
})();
