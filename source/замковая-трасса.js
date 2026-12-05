/* 3D-мультик «Гонки пылесосов. Замковая трасса» из заставки «Технобунта».
   Те же модели, трибуны, камеры и обгон. Отдельная сцена на экране телевизора. */
const CastleRaceOnly=(()=>{
 const plastic=c=>new THREE.MeshStandardMaterial({color:c,metalness:.35,roughness:.28});
 const metalM=c=>new THREE.MeshStandardMaterial({color:c,metalness:.95,roughness:.18});
 const glassM=c=>new THREE.MeshStandardMaterial({color:c,metalness:.1,roughness:.05,transparent:true,opacity:.55});
 const emissiveM=(c,i=1.4)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i,roughness:.3});
 function mulberry(a){return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
const ГОН = { сцена:null, кам:null, цель:null, синий:null, красный:null, зрители:[], флаги:[], верх:null, низ:null, низТекст:'' };
const ГОН_R = { к:22.5, с:25.5 };                       // дорожки: красный — внутренняя, синий — внешняя
function гонкаХолст(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const т = new THREE.CanvasTexture(c); т.colorSpace = THREE.SRGBColorSpace; return { c, g:c.getContext('2d'), т }; }
// Кольцо трассы разворачивается вдоль дистанции: швы асфальта и штрихи следуют повороту.
function дорожноеПолотно(){
  const texture=гонкаХолст(512,256), g=texture.g, rng=mulberry(294);
  g.fillStyle='#414856';g.fillRect(0,0,512,256);
  for(let i=0;i<14000;i++){
    const shade=rng()>.5?'255,242,220':'6,13,22';
    g.fillStyle='rgba('+shade+','+(.035+rng()*.12)+')';g.fillRect(rng()*512,rng()*256,1+rng()*2,1);
  }
  for(const y of [65,175]){
    for(let i=0;i<12;i++){g.fillStyle='rgba(25,27,32,.09)';g.fillRect(0,y+i,512,1);}
  }
  g.fillStyle='#e1daca';g.fillRect(0,7,512,3);g.fillRect(0,246,512,3);
  g.fillRect(76,126,235,4);texture.т.wrapS=THREE.RepeatWrapping;texture.т.repeat.x=28;
  const pos=[],uv=[],indices=[];
  for(let i=0;i<=128;i++){
    const a=i/128*Math.PI*2;
    for(const [v,r] of [[0,20.5],[1,27.5]]){pos.push(Math.cos(a)*r,.025,Math.sin(a)*r);uv.push(i/128,v);}
    if(i<128){const j=i*2;indices.push(j,j+2,j+1,j+1,j+2,j+3);}
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();return new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:texture.т,roughness:.94}));
}
function гоночныеМашины(){
  const dark=plastic(0x202936),blue=plastic(0x1678d3),red=plastic(0xd92d39),steel=metalM(0xc0ced9);
  function part(parent,geo,mat,x,y,z){
    const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;
  }
  function box(parent,mat,x,y,z,w,h,d){return part(parent,new THREE.BoxGeometry(w,h,d),mat,x,y,z);}
  function rod(parent,mat,a,b,r){
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),dir=end.clone().sub(start);
    const m=part(parent,new THREE.CylinderGeometry(r,r,dir.length(),16),mat,0,0,0);
    m.position.copy(start).lerp(end,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());return m;
  }
  function shell(parent,w,d,r,y,h,mat){
    const s=new THREE.Shape(),x=w/2,z=d/2;
    s.moveTo(-x+r,-z);s.lineTo(x-r,-z);s.quadraticCurveTo(x,-z,x,-z+r);s.lineTo(x,z-r);s.quadraticCurveTo(x,z,x-r,z);
    s.lineTo(-x+r,z);s.quadraticCurveTo(-x,z,-x,z-r);s.lineTo(-x,-z+r);s.quadraticCurveTo(-x,-z,-x+r,-z);
    const m=part(parent,new THREE.ExtrudeGeometry(s,{depth:h,bevelThickness:.04,bevelSize:.04,bevelSegments:2,curveSegments:6}),mat,0,y,0);
    m.rotation.x=-Math.PI/2;return m;
  }
  function badge(parent,number,x,y,z){
    const tag=гонкаХолст(96,64);tag.g.fillStyle='#f5edcf';tag.g.fillRect(0,0,96,64);
    tag.g.fillStyle='#203247';tag.g.textAlign='center';tag.g.font='900 54px system-ui';tag.g.fillText(number,48,51);
    const m=part(parent,new THREE.PlaneGeometry(.62,.42),new THREE.MeshBasicMaterial({map:tag.т}),x,y,z);
    m.rotation.x=-Math.PI/2;return m;
  }
  function flag(parent,mat,x,y,z){
    rod(parent,steel,[x,y,z],[x,y+.88,z],.028);
    const mesh=part(parent,new THREE.PlaneGeometry(.44,.24),mat,x,y+.72,z+.21);mesh.rotation.y=Math.PI/2;
    mat.side=THREE.DoubleSide;
  }
  const washer=new THREE.Group(),bot=new THREE.Group();
  const head=shell(washer,1.62,.90,.15,.10,.22,dark);head.position.z=-.53;
  box(washer,emissiveM(0x71edff),0,.27,-.997,.93,.06,.03);
  rod(washer,steel,[0,.34,-.52],[0,2.12,.45],.13);
  rod(washer,blue,[0,.3,-.55],[0,.57,-.40],.21);
  const tank=rod(washer,glassM(0xffd86c),[0,.87,-.23],[0,1.53,.13],.34);
  rod(washer,blue,[0,.85,-.24],[0,1.52,.12],.20);
  for(const k of [-1,1]){
    const cap=part(tank,new THREE.CylinderGeometry(.36,.36,.065,24),blue,0,k*.37,0);
    cap.castShadow=true;
  }
  part(washer,new THREE.SphereGeometry(.32,20,14),blue,0,2.05,.40);
  const grip=part(washer,new THREE.TorusGeometry(.285,.068,10,30),blue,0,2.43,.57);grip.rotation.y=Math.PI/2;
  for(const k of [-1,1]){
    rod(washer,dark,[k*.66,.19,-.36],[k*.81,.19,-.36],.20);
    rod(washer,steel,[k*.80,.19,-.36],[k*.82,.19,-.36],.12);
  }
  badge(washer,'07',.52,.37,-.52);flag(washer,blue,-.55,.33,-.23);washer.scale.setScalar(1.5);
  shell(bot,2.42,2.35,.42,.24,.26,dark);shell(bot,2.37,2.29,.4,.50,.28,red);
  shell(bot,1.99,1.87,.35,.79,.085,plastic(0xf25450));
  for(let i=0;i<6;i++)box(bot,dark,-.63+i*.105,.89,.43,.045,.018,.33);
  for(const x of [-.34,.34])rod(bot,dark,[x,.82,-.30],[x,1.06,-.30],.085);
  rod(bot,dark,[-.34,1.06,-.30],[.34,1.06,-.30],.095);badge(bot,'12',.54,.91,.34);
  for(const k of [-1,1])box(bot,emissiveM(0xb2fbff),k*.64,.56,-1.157,.39,.085,.025);
  ГОН.тряпки=[];
  for(const z of [-.59,.59]){
    const pad=part(bot,new THREE.CylinderGeometry(.72,.78,.13,32),plastic(0xdfdcc8),0,.14,z);
    for(let i=0;i<12;i++){const a=i*Math.PI/6;const stitch=box(pad,dark,.68*Math.cos(a),0,.68*Math.sin(a),.13,.04,.036);stitch.rotation.y=-a;}
    ГОН.тряпки.push(pad);
  }
  flag(bot,red,.80,.82,.66);return {washer,bot};
}

function гонкаСобрать() {
  if (ГОН.сцена) return;
  const с = new THREE.Scene(); ГОН.сцена = с; с.environment = scene.environment || null; с.background = new THREE.Color(0x8ec5ff); с.fog = new THREE.Fog(0xcfe6ff, 70, 190);
  с.add(new THREE.HemisphereLight(0xeaf6ff, 0x4d7c2a, 1.2)); const солн = new THREE.DirectionalLight(0xfff1d6, 1.6); солн.position.set(30, 50, 20); с.add(солн);
  const мат = (c, r) => new THREE.MeshStandardMaterial({ color:c, roughness:r ?? 0.8 });
  const трава = new THREE.Mesh(new THREE.CircleGeometry(160, 48), мат(0x4d9a2e, 1)); трава.rotation.x = -Math.PI/2; с.add(трава);
  с.add(дорожноеПолотно());
  const полосыТ = гонкаХолст(256, 16); for (let i = 0; i < 16; i++) { полосыТ.g.fillStyle = i % 2 ? '#dc2626' : '#ffffff'; полосыТ.g.fillRect(i*16, 0, 16, 16); } полосыТ.т.wrapS = THREE.RepeatWrapping; полосыТ.т.repeat.set(12, 1);
  for (const r of [20.5, 27.5]) { const б = new THREE.Mesh(new THREE.TorusGeometry(r, 0.35, 6, 120), new THREE.MeshStandardMaterial({ map:полосыТ.т, roughness:0.6 })); б.rotation.x = Math.PI/2; б.position.y = 0.15; с.add(б); }   // бордюры
  // 🏁 финиш: шахматка поперёк трассы + арка
  const шахТ = гонкаХолст(256, 64); for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { шахТ.g.fillStyle = (i + j) % 2 ? '#111' : '#fff'; шахТ.g.fillRect(i*32, j*32, 32, 32); }
  const фин = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.6), new THREE.MeshBasicMaterial({ map:шахТ.т })); фин.rotation.x = -Math.PI/2; фин.position.set(24, 0.04, 0); с.add(фин);
  for (const x of [20, 28]) { const ст = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 6, 10), мат(0xe5e7eb, 0.4)); ст.position.set(x, 3, 0); с.add(ст); }
  const ленТ = гонкаХолст(512, 64); ленТ.g.fillStyle = '#111'; ленТ.g.fillRect(0, 0, 512, 64); for (let i = 0; i < 32; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) { ленТ.g.fillStyle = '#fff'; ленТ.g.fillRect(i*16, j*32, 16, 32); }
  ленТ.g.fillStyle = '#dc2626'; ленТ.g.fillRect(150, 8, 212, 48); ленТ.g.fillStyle = '#fff'; ленТ.g.font = '900 38px system-ui'; ленТ.g.textAlign = 'center'; ленТ.g.fillText('ФИНИШ', 256, 46);
  const лента = new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.1, 0.2), [мат(0x111111), мат(0x111111), мат(0x111111), мат(0x111111), new THREE.MeshStandardMaterial({ map:ленТ.т }), new THREE.MeshStandardMaterial({ map:ленТ.т })]);
  лента.position.set(24, 6, 0); с.add(лента);
  // 🏰 замок на холме за трассой
  const камень = мат(0xb8b2a8, 0.95), крыша = мат(0xb91c1c, 0.7), холм = new THREE.Mesh(new THREE.SphereGeometry(46, 32, 16, 0, Math.PI*2, 0, Math.PI/2), мат(0x5b8f2e, 1));
  холм.scale.y = 0.17; холм.position.set(-8, 0, -64); с.add(холм);
  const замок = new THREE.Group(); замок.position.set(-8, 5.6, -64); замок.scale.setScalar(1.4); с.add(замок);   // ближе к трассе — видно в кадре
  const стена = new THREE.Mesh(new THREE.BoxGeometry(40, 9, 4), камень); стена.position.y = 4.5; замок.add(стена);
  for (let x = -19; x <= 19; x += 3) { const з = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.4, 4.2), камень); з.position.set(x, 9.6, 0); замок.add(з); }
  const ворота = new THREE.Mesh(new THREE.BoxGeometry(5, 6, 0.4), мат(0x3f2a1a, 0.9)); ворота.position.set(0, 3, 2.1); замок.add(ворота);
  for (const [x, h, r] of [[-20, 16, 3.2], [20, 16, 3.2], [-7, 20, 3.6], [7, 20, 3.6]]) { const б = new THREE.Mesh(new THREE.CylinderGeometry(r, r*1.05, h, 18), камень); б.position.set(x, h/2, 0); замок.add(б);
    const к = new THREE.Mesh(new THREE.ConeGeometry(r*1.3, 7, 18), крыша); к.position.set(x, h + 3.5, 0); замок.add(к);
    const ф = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.8), new THREE.MeshStandardMaterial({ color:[0x2563eb, 0xfacc15, 0x16a34a, 0xa855f7][ГОН.флаги.length % 4], side:THREE.DoubleSide })); ф.position.set(x + 1.5, h + 9, 0); замок.add(ф); ГОН.флаги.push(ф);
    const д = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 4, 6), мат(0x44403c)); д.position.set(x, h + 8.5, 0); замок.add(д); }
  // 🏟 трибуна у финиша: на ступенях болеют пылесосы
  const стержень=мат(0xe6d8ba),ткани=[мат(0x2871cf),мат(0xe0443d)];ткани.forEach(m=>m.side=THREE.DoubleSide);
  for (let ряд = 0; ряд < 4; ряд++) { const ст = new THREE.Mesh(new THREE.BoxGeometry(3, 1, 26), мат(0x7c2d12, 0.85)); ст.position.set(33 + ряд*3, 0.5 + ряд, 0); ст.scale.y = 1 + ряд*2; ст.position.y = (1 + ряд*2)/2; с.add(ст);
    for (let i = 0; i < 9; i++) { const цв = [0xef4444, 0x3b82f6, 0xfacc15, 0x22c55e, 0xf472b6, 0xa855f7, 0xf97316][(i + ряд*3) % 7], z = -11 + i*2.75, y = 1 + ряд*2;
      const з = new THREE.Group(); з.position.set(33 + ряд*3, y, z); з.rotation.y = -Math.PI/2; с.add(з);
      if ((i + ряд) % 2) { const к = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.35, 18), мат(цв, 0.4)); к.position.y = 0.2; з.add(к);                       // робот-пылесос
        const кн = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 12), мат(0x111111, 0.4)); кн.position.y = 0.42; з.add(кн); }
      else { const к = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.6, 6, 12), мат(цв, 0.4)); к.position.y = 0.75; з.add(к);                                           // обычный пылесос
        const шл = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.07, 6, 16, Math.PI*1.3), мат(0x1f2937, 0.6)); шл.position.set(0, 1.3, 0); з.add(шл); }
      for (const s of [-1, 1]) { const гл = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color:0xffffff })); гл.position.set(s*0.18, (i + ряд) % 2 ? 0.5 : 1.0, 0.42); з.add(гл);
        const зр = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), new THREE.MeshBasicMaterial({ color:0x111111 })); зр.position.set(s*0.18, (i + ряд) % 2 ? 0.5 : 1.0, 0.52); з.add(зр); }
      const робот=(i+ряд)%2, h=робот ? 0.49 : 1.02;
      const шарф=new THREE.Mesh(new THREE.TorusGeometry(робот ? 0.65 : 0.42,.085,7,20),мат((i+ряд)%3?0x3673bf:0xfd6556));
      шарф.rotation.x=Math.PI/2;шарф.position.y=h-.13;з.add(шарф);
      let флажок=null;
      if(i%3===ряд%3){
        флажок=new THREE.Group();флажок.position.set(.51,h*.68,.12);з.add(флажок);
        const шест=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1.2,6),стержень);шест.position.y=.60;флажок.add(шест);
        const ф=new THREE.Mesh(new THREE.PlaneGeometry(.61,.34),ткани[(i+ряд)%2]);ф.position.set(.29,1,0);флажок.add(ф);
      }else{
        const козырёк=new THREE.Mesh(new THREE.SphereGeometry(.28,12,8,0,Math.PI*2,0,Math.PI/2),ткани[i%2]);
        козырёк.position.set(0,h+.2,.06);з.add(козырёк);
      }
      ГОН.зрители.push({з,y,ф:Math.random()*6,флажок}); } }
  const {washer,bot}=гоночныеМашины();с.add(washer,bot);ГОН.синий=washer;ГОН.красный=bot;
  // Передний поручень трибуны и секции сетки за зрителями.
  const сталь=мат(0x98a6b2,.48);
  for(const y of [.6,1.25]){
    const rail=new THREE.Mesh(new THREE.BoxGeometry(.08,.09,26.4),сталь);rail.position.set(31.4,y,0);с.add(rail);
  }
  for(let z=-13;z<=13;z+=2.6){
    const post=new THREE.Mesh(new THREE.CylinderGeometry(.066,.08,1.38,8),сталь);post.position.set(31.4,.69,z);с.add(post);
  }
  // 🎥 камера трансляции и плашки поверх картинки
  ГОН.кам = new THREE.PerspectiveCamera(50, 16/9, 0.3, 400); с.add(ГОН.кам);
  ГОН.верх = гонкаХолст(1024, 64); ГОН.низ = гонкаХолст(1024, 80);
  const плашка = (х, h, y) => { const м = new THREE.Mesh(new THREE.PlaneGeometry(1.658, h), new THREE.MeshBasicMaterial({ map:х.т, transparent:true, depthTest:false, fog:false })); м.position.set(0, y, -1); м.renderOrder = 10; ГОН.кам.add(м); };
  плашка(ГОН.верх, 0.1, 0.4165); плашка(ГОН.низ, 0.13, -0.4015);
  ГОН.цель = new THREE.WebGLRenderTarget(640, 360);
}
function гонкаПлашки(t, текст) {
  const в = ГОН.верх.g; в.clearRect(0, 0, 1024, 64); в.fillStyle = 'rgba(15,23,42,.85)'; в.fillRect(0, 0, 1024, 64);
  в.fillStyle = '#fff'; в.font = 'bold 34px system-ui'; в.fillText('🏁 ГОНКИ ПЫЛЕСОСОВ · ЗАМКОВАЯ ТРАССА', 18, 44); в.fillStyle = '#fde047'; в.fillText('КРУГ 3/3', 840, 44);
  if (Math.floor(t*2) % 2) { в.fillStyle = '#ef4444'; в.beginPath(); в.arc(815, 32, 10, 0, 7); в.fill(); } ГОН.верх.т.needsUpdate = true;
  if (текст !== ГОН.низТекст) { ГОН.низТекст = текст; const н = ГОН.низ.g; н.clearRect(0, 0, 1024, 80); н.fillStyle = 'rgba(15,23,42,.85)'; н.fillRect(0, 0, 1024, 80);
    н.fillStyle = '#fff'; н.font = 'bold 30px system-ui'; н.fillText(текст, 20, 52); ГОН.низ.т.needsUpdate = true; }
}
function гонкаКадр(t, dt) {                            // t — секунды гонки; рисуем в текстуру
  гонкаСобрать();
  const θк = -2.4 + t*0.1194, θс = -2.791 + t*0.1484;     // синий быстрее: обгоняет на 13-й секунде, к 18-й — у самой финишной черты
  const ставь = (о, θ, R) => { о.position.set(Math.cos(θ)*R, 0, Math.sin(θ)*R); о.rotation.y = -θ; };   // едут против часовой: мордой по касательной
  ставь(ГОН.красный, θк, ГОН_R.к); ставь(ГОН.синий, θс, ГОН_R.с); ГОН.синий.rotation.y += Math.PI; ГОН.красный.rotation.y += Math.PI;
   ГОН.красный.position.y = Math.abs(Math.sin(t*14))*0.05;
  ГОН.тряпки.forEach(т => т.rotation.y += dt*20);
  ГОН.зрители.forEach(з => { з.з.position.y = з.y + Math.max(0,Math.sin(t*4 + з.ф))*.24; if(з.флажок)з.флажок.rotation.z=.25+.44*Math.sin(t*5+з.ф); });
  ГОН.флаги.forEach((ф, i) => ф.rotation.y = Math.sin(t*3 + i)*0.3);
  const К = ГОН.кам, θм = (θк + θс)/2;
  if (t < 8) { К.position.set(Math.cos(θм - 0.32)*13, 4.5, Math.sin(θм - 0.32)*13); К.lookAt(Math.cos(θм)*24, 4.2, Math.sin(θм)*24); }                     // с поля: панорама, сзади замок
  else if (t < 14) { const p = ГОН.синий.position, θ = θс; К.position.set(Math.cos(θ - 0.18)*27.5, 3.2, Math.sin(θ - 0.18)*27.5); К.lookAt(Math.cos(θ + 0.12)*24, 1.2, Math.sin(θ + 0.12)*24); }   // сзади-сбоку: погоня
  else { К.position.set(13,3.1,Math.sin(θм)*19+2.2);К.lookAt(Math.cos(θм)*24,1.6,Math.sin(θм)*24); }  // обгон на фоне трибун
  гонкаПлашки(t, t<3 ? 'САМЫЙ ПОПУЛЯРНЫЙ МУЛЬТИК: ГОНКИ ПЫЛЕСОСОВ' : t>19 ? 'СИНИЙ МОЮЩИЙ ПОБЕЖДАЕТ НА ЗАМКОВОЙ ТРАССЕ!' : θс > θк ? '🎙 СИНИЙ МОЮЩИЙ ОБГОНЯЕТ РОБОТА-МОЙЩИКА ОКОН!' : '🎙 КРАСНЫЙ РОБОТ ЛИДИРУЕТ… СИНИЙ ДОГОНЯЕТ!');
  const было = renderer.getRenderTarget(); renderer.setRenderTarget(ГОН.цель); renderer.render(ГОН.сцена, К); renderer.setRenderTarget(было);
}

 let elapsed=0,renderWait=0;
 function render(t,dt){const target=renderer.getRenderTarget(),viewport=new THREE.Vector4(),scissor=new THREE.Vector4(),scissorTest=renderer.getScissorTest();renderer.getViewport(viewport);renderer.getScissor(scissor);renderer.setScissorTest(false);try{гонкаКадр(t,dt);}finally{renderer.setRenderTarget(target);renderer.setViewport(viewport);renderer.setScissor(scissor);renderer.setScissorTest(scissorTest);}}
 return {start(){elapsed=0;renderWait=0;render(0,0);return ГОН.цель.texture;},tick(dt){elapsed=(elapsed+dt)%21;renderWait+=dt;if(renderWait>=.06){render(elapsed,renderWait);renderWait=0;}},get info(){return {title:'Гонки пылесосов. Замковая трасса',elapsed,scene:!!ГОН.сцена,blue:ГОН.синий?.position.toArray(),red:ГОН.красный?.position.toArray(),spectators:ГОН.зрители.length,texture:ГОН.цель?.texture.uuid};}};
})();

const CastleRaceCartoon=NightTV.wrap(CastleRaceOnly,THREE);
