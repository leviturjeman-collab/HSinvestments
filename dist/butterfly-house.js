import * as T from './vendor/three.module.js';
import {Reflector} from './vendor/Reflector.js';

// Spatial interpretation of the publicly illustrated Butterfly House, not a survey model.
export async function buildHouse(scene,renderer,onProgress){
  const loader=new T.TextureLoader();let completed=0;
  const textures={};
  async function load(id,map){const key=id+'-'+map;try{const t=await loader.loadAsync('assets/pbr/'+key+'.jpg');t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(map==='Diffuse')t.colorSpace=T.SRGBColorSpace;textures[key]=t;}catch{}finally{completed++;onProgress?.(completed/14)}}
  await Promise.all(['wood_floor_deck','marble_01','beige_wall_001','white_sandstone_bricks_03'].flatMap(id=>['Diffuse','nor_gl','rough'].map(map=>load(id,map))).concat(['nor_gl','rough'].map(map=>load('fabric_pattern_07',map))));
  function pbr(id,color,roughness=.6,tile=3){const m=new T.MeshPhysicalMaterial({color,map:textures[id+'-Diffuse']||null,normalMap:textures[id+'-nor_gl']||null,roughnessMap:textures[id+'-rough']||null,roughness,normalScale:new T.Vector2(.3,.3)});m.userData.tile=tile;return m}
  const plaster=pbr('beige_wall_001','#eee9de',.78,3),stone=pbr('white_sandstone_bricks_03','#aaaeb0',.85,3.6),wood=pbr('wood_floor_deck','#aa9274',.5,2.8),oak=pbr('wood_floor_deck','#d8b994',.55,3),marble=pbr('marble_01','#f0ece0',.32,3),fabric=pbr('fabric_pattern_07','#d7cbbb',.94,1);
  marble.clearcoat=.25;const graphite=new T.MeshStandardMaterial({color:'#262b2d',metalness:.5,roughness:.35}),aluminum=new T.MeshStandardMaterial({color:'#b5babb',metalness:.75,roughness:.3}),darkWood=wood.clone();darkWood.color.set('#685548');
  const glass=new T.MeshPhysicalMaterial({color:'#d3e7e6',transmission:.92,opacity:1,transparent:true,roughness:.04,metalness:0,ior:1.46,thickness:.08,envMapIntensity:.85,side:T.DoubleSide,depthWrite:false});
  const warm=new T.MeshStandardMaterial({color:'#fff4df',emissive:'#ffd7a0',emissiveIntensity:2}),rug=new T.MeshStandardMaterial({color:'#6e6b62',roughness:1}),leafMat=new T.MeshStandardMaterial({color:'#ffffff',roughness:.88,side:T.DoubleSide}),bark=new T.MeshStandardMaterial({color:'#74634e',roughness:1});
  const group=new T.Group();scene.add(group);const pickable=[];
  function materialUV(geo,mat,w,h,d){const uv=geo.attributes.uv,n=geo.attributes.normal,tile=mat.userData.tile;if(!tile)return;for(let i=0;i<uv.count;i++){const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i));uv.setXY(i,uv.getX(i)*(nx>.5?d:w)/tile,uv.getY(i)*(ny>.5?d:h)/tile)}}
  function box(x,y,z,w,h,d,mat,parent=group){const geo=new T.BoxGeometry(w,h,d);materialUV(geo,mat,w,h,d);const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);mesh.castShadow=mat!==glass;mesh.receiveShadow=true;parent.add(mesh);pickable.push(mesh);return mesh}
  function rounded(x,y,z,w,h,d,mat,r=.15,parent=group){const shape=new T.Shape(),a=-w/2,b=-d/2;shape.moveTo(a+r,b);shape.lineTo(a+w-r,b);shape.quadraticCurveTo(a+w,b,a+w,b+r);shape.lineTo(a+w,b+d-r);shape.quadraticCurveTo(a+w,b+d,a+w-r,b+d);shape.lineTo(a+r,b+d);shape.quadraticCurveTo(a,b+d,a,b+d-r);shape.lineTo(a,b+r);shape.quadraticCurveTo(a,b,a+r,b);const geo=new T.ExtrudeGeometry(shape,{depth:h,steps:1,bevelEnabled:true,bevelSize:Math.min(.05,h/4),bevelThickness:Math.min(.05,h/4),bevelSegments:3,curveSegments:10});geo.rotateX(-Math.PI/2);const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/2,uv.getY(i)/2);const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y-h/2,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);pickable.push(mesh);return mesh}
  function cylinder(x,y,z,r,h,mat,parent=group){const mesh=new T.Mesh(new T.CylinderGeometry(r,r,h,24),mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);pickable.push(mesh);return mesh}
  let seed=483;const random=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646};
  // A continuous bluff terrain removes the floating display-plinth appearance.
  const terrainGeo=new T.PlaneGeometry(340,240,100,75);terrainGeo.rotateX(-Math.PI/2);const pos=terrainGeo.attributes.position;
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);let y=-.16;if(z>43)y-=Math.min(17,(z-43)*.46)+Math.sin(x*.25)*1.4;else if(Math.abs(x)>65||z< -60)y+=Math.sin(x*.04)*Math.cos(z*.05)*4+Math.max(0,-z-65)*.12;pos.setY(i,y)}terrainGeo.computeVertexNormals();
  const terrain=new T.Mesh(terrainGeo,new T.MeshStandardMaterial({color:'#777e59',roughness:1}));terrain.receiveShadow=true;scene.add(terrain);pickable.push(terrain);
  const seaMat=new T.MeshPhysicalMaterial({color:'#3b7988',metalness:.25,roughness:.2,clearcoat:.8});const ocean=new T.Mesh(new T.PlaneGeometry(2500,2500),seaMat);ocean.rotation.x=-Math.PI/2;ocean.position.set(0,-8,800);scene.add(ocean);
  box(0,-.09,1,65,.3,40,plaster);box(0,.08,0,56,.2,27,oak);box(0,-.03,20,67,.22,13,wood);
  // Single low dwelling, two wings, clerestories and folded butterfly roofline.
  const wings=[[-20,17,5.15],[0,25,5.85],[20,17,5.15]];
  for(const [x,w,h] of wings){const roof=box(x,h+.4,-.4,w+.9,.23,28.7,aluminum);roof.rotation.z=x<0?-.055:x>0?.055:0;const soffit=box(x,h+.24,-.4,w+.4,.15,28.3,plaster);soffit.rotation.z=roof.rotation.z;
    for(const z of [-13,13]){box(x,4.4,z,w,.2,.25,wood);box(x,h-.3,z,w,.12,.23,wood);box(x,(h+4.4)/2-.15,z,w,Math.max(.5,h-4.8),.045,glass)}
  }
  box(-28,2.35,-1,.4,4.7,27,plaster);box(28,2.35,-1,.4,4.7,27,plaster);
  box(-19,2.3,-13.3,17,4.6,.35,stone);box(19,2.3,-13.3,17,4.6,.35,stone);
  // Teak-framed sliding glass. Central passage is open at front and rear.
  for(const z of [-13.1,13.1]){for(let x=-27;x<=27;x+=4.5){if(Math.abs(x)>.2)box(x,2.23,z,.15,4.45,.19,wood);if(Math.abs(x+2.15)>4.5)box(x+2.15,2.2,z,4.12,4.3,.055,glass)}box(0,.22,z,55,.08,.17,wood);box(0,4.43,z,55,.12,.21,wood)}
  for(const x of [-11.7,11.7]){box(x,2.7,13,1.4,5.4,1.5,stone);box(x,2.3,-9,.25,4.6,7.4,plaster)}
  // Side pavilions frame the arrival court, with a central walking axis.
  box(-17,.06,-23,18,.22,20,marble);box(17,.06,-23,18,.22,20,marble);
  for(const x of [-25.5,25.5])box(x,2.25,-22.5,.4,4.5,20,stone);
  for(const x of [-10,10])box(x,2.25,-25,.35,4.5,14,stone);
  box(-18,4.65,-23,19,.3,20,aluminum);box(18,4.65,-23,19,.3,20,aluminum);
  for(const x of [-18,18]){box(x,2.2,-32,16,4.3,.05,glass);for(let a=-24;a<=24;a+=48)box(a,2.2,-32,.14,4.4,.18,wood)}
  // Entry roof, canopy beams and heavy pivot doors shown open.
  box(0,5.8,-16,11.7,.22,7,aluminum);for(let x=-5;x<=5;x+=2)box(x,5.4,-16,.17,.36,7,wood);
  const doorL=box(-2.6,2.2,-13,2.45,4.1,.16,wood),doorR=box(2.6,2.2,-13,2.45,4.1,.16,wood);doorL.rotation.y=-1.25;doorR.rotation.y=1.25;
  for(let i=0;i<10;i++)box(0,.1,-16-i*2.5,4.7,.16,2.35,marble);
  // Infinity edge and entry reflection ponds. Only the main pool uses a mirror pass.
  const normalCanvas=document.createElement('canvas');normalCanvas.width=normalCanvas.height=256;const nx=normalCanvas.getContext('2d'),data=nx.createImageData(256,256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4;data.data.set([128+Math.sin(x*.12+y*.17)*14,128+Math.cos(y*.14+x*.11)*14,253,255],i)}nx.putImageData(data,0,0);const wave=new T.CanvasTexture(normalCanvas);wave.wrapS=wave.wrapT=T.RepeatWrapping;wave.repeat.set(7,3);
  const waterMaterial=new T.MeshPhysicalMaterial({color:'#80bcc0',normalMap:wave,normalScale:new T.Vector2(.1,.1),metalness:.08,roughness:.12,clearcoat:1,transparent:true,opacity:.28,depthWrite:false});
  function pool(x,z,w,d,mirror=false){box(x,-.36,z,w+1.1,.7,d+1.1,marble);box(x,.002,z,w,.035,d,new T.MeshStandardMaterial({color:'#628d8c',roughness:.4}));const water=new T.Mesh(new T.PlaneGeometry(w,d),waterMaterial);water.rotation.x=-Math.PI/2;water.position.set(x,.12,z);scene.add(water);if(mirror){const reflection=new Reflector(new T.PlaneGeometry(w,d),{color:0x9abdc1,textureWidth:innerWidth<700?512:1024,textureHeight:innerWidth<700?512:1024,clipBias:.003});reflection.rotation.x=-Math.PI/2;reflection.position.set(x,.1,z);scene.add(reflection)}return water}
  pool(0,31,41,9.5,true);pool(-5.6,-22.5,5.6,12);pool(5.6,-22.5,5.6,12);box(0,-1.65,36.3,43,3.4,.38,stone);
  // Glass spa divisions and the long horizon-facing edge.
  box(-16,.3,31,.04,.6,9.4,glass);box(16,.3,31,.04,.6,9.4,glass);
  // Great room: opposing sofas, layered wool rug, low bookshelf and a long table.
  rounded(-5,.245,3,14,.035,11,rug,.1);
  function sofa(x,z,rotation=0){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rotation;group.add(g);rounded(0,.63,0,6.3,.8,1.75,fabric,.27,g);rounded(0,1.18,-.65,6.3,.8,.35,fabric,.14,g);for(const a of [-3,3])rounded(a,.95,0,.34,.62,1.8,fabric,.12,g);for(let a=-2.2;a<=2.3;a+=1.5){rounded(a,1.04,.05,1.4,.24,1.38,fabric,.15,g);const pillow=rounded(a,1.47,-.5,1,.62,.23,fabric,.1,g);pillow.rotation.x=-.15}for(const a of [-2.7,2.7])box(a,.28,0,.09,.28,1.1,darkWood,g)}
  sofa(-5,-.5);sofa(-5,6.5,Math.PI);rounded(-5,.58,3,3.8,.3,1.9,marble,.17);box(-5,.4,3,2.9,.25,1.1,darkWood);
  // Books and small objects produce recognizable human scale.
  const bookColors=['#ede0c5','#576066','#a17b61','#c0b6a1','#444641'];box(-5,.72,-1.8,7.2,1.15,.58,darkWood);for(let j=0;j<2;j++)for(let i=0;i<15;i++){const mat=new T.MeshStandardMaterial({color:bookColors[i%bookColors.length],roughness:.8});box(-8.3+i*.46,.36+j*.5,-1.8,.32,.12+random()*.15,.4,mat)}
  for(let i=0;i<4;i++){const m=new T.MeshStandardMaterial({color:bookColors[i],roughness:.7});const b=box(-6+i*.35,.83+i*.035,3,.65,.06,.45,m);b.rotation.y=.2*i}
  const vase=new T.Mesh(new T.LatheGeometry([new T.Vector2(.16,0),new T.Vector2(.34,.12),new T.Vector2(.3,.5),new T.Vector2(.12,.65)],24),marble);vase.position.set(-4,.77,3.1);scene.add(vase);
  // Comedor, kitchen island and an open kitchen positioned along the right wing.
  rounded(16,1,4,8,.18,2.5,oak,.13);for(const x of [13,19])box(x,.53,4,.28,.85,1.8,wood);
  for(let i=0;i<4;i++)for(const z of [1.8,6.2]){const x=13+i*2;rounded(x,.62,z,1.15,.18,1.15,fabric,.14);rounded(x,1.03,z+(z<4?-.4:.4),1.15,.7,.17,fabric,.1);for(const dx of [-.4,.4])for(const dz of [-.4,.4])box(x+dx,.3,z+dz,.06,.6,.06,wood)}
  box(19,.65,-6,11,1.1,2.7,plaster);box(19,1.26,-6,11.3,.14,3,marble);box(24,1.5,-11,6,3,.65,wood);box(16,.6,-11,9,1.2,.65,plaster);box(16,1.25,-11,9,.1,.75,marble);
  for(let i=0;i<4;i++){cylinder(15+i*2.5,4.35,4,.02,2,graphite);const pendant=new T.Mesh(new T.SphereGeometry(.25,24,16),glass);pendant.position.set(15+i*2.5,3.35,4);scene.add(pendant);cylinder(15+i*2.5,3.35,4,.08,.16,warm)}
  // Library and seating in the left wing.
  box(-25,2,-5,.8,3.8,9,darkWood);for(let i=0;i<4;i++)box(-24.5,.6+i*.85,-5,.4,.07,9,wood);for(let i=0;i<38;i++)box(-24.4,.9+(i%4)*.85,-9+(i%10)*.8,.25,.3,.5,new T.MeshStandardMaterial({color:bookColors[i%5]}));sofa(-20,2,Math.PI/2);cylinder(-17,.6,2,.8,.15,marble);
  // Terrace furniture and sunken fire lounge, all at human scale.
  for(let i=0;i<6;i++){const x=-24+i*9;rounded(x,.38,20,2,.3,3.4,wood,.1);rounded(x,.66,20,1.85,.3,3.2,fabric,.18);const back=rounded(x,.97,19,1.85,.18,1.15,fabric,.1);back.rotation.x=-.2}
  box(-24,-.1,30,5,.3,6,stone);sofa(-26,30,Math.PI/2);box(-24,.35,30,1.1,.5,3.2,graphite);box(-24,.64,30,.2,.04,2.7,warm);
  // Soft contact shading below furniture complements the directional shadow map.
  const aoCanvas=document.createElement('canvas');aoCanvas.width=aoCanvas.height=128;const ax=aoCanvas.getContext('2d'),ag=ax.createRadialGradient(64,64,12,64,64,64);ag.addColorStop(0,'#00000045');ag.addColorStop(1,'#00000000');ax.fillStyle=ag;ax.fillRect(0,0,128,128);const ao=new T.CanvasTexture(aoCanvas);for(const [x,z,w,d] of [[-5,0,8,4],[-5,6,8,4],[16,4,12,6],[-20,2,5,8]]){const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:ao,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.2,z);scene.add(m)}
  // Small downlights instead of an unrealistically bright ambient wash.
  for(let x=-25;x<=25;x+=5)for(const z of [-8,5]){cylinder(x,5.15,z,.075,.025,warm)}
  const interior=new T.PointLight('#ffe5ba',45,28,2);interior.position.set(-4,4,0);scene.add(interior);const kitchenLight=new T.PointLight('#fff0d8',30,20,2);kitchenLight.position.set(18,3.7,-3);scene.add(kitchenLight);
  // Detailed leafy canopies with varied color and branch silhouettes.
  const leaves=new T.InstancedMesh(new T.PlaneGeometry(.28,.095),leafMat,10000);leaves.castShadow=true;scene.add(leaves);const dummy=new T.Object3D();let count=0;
  function tree(x,z,s=1){const trunk=new T.Mesh(new T.CylinderGeometry(.1*s,.28*s,3.5*s,12),bark);trunk.position.set(x,1.65*s,z);trunk.rotation.z=.06;trunk.castShadow=true;scene.add(trunk);for(let j=0;j<6;j++){const branch=new T.Mesh(new T.CylinderGeometry(.025*s,.09*s,2.7*s,8),bark);const a=j*Math.PI/3;branch.position.set(x+Math.cos(a)*.65*s,3.2*s,z+Math.sin(a)*.65*s);branch.rotation.set(Math.sin(a)*.7,0,Math.cos(a)*.7);scene.add(branch)}for(let i=0;i<420&&count<10000;i++){const a=random()*Math.PI*2,r=Math.sqrt(random())*2.45*s;dummy.position.set(x+Math.cos(a)*r,4.6*s+(random()-.5)*2.4*s,z+Math.sin(a)*r);dummy.rotation.set(random()*Math.PI,random()*Math.PI,random()*Math.PI);dummy.scale.setScalar(s*(.8+random()*.8));dummy.updateMatrix();leaves.setMatrixAt(count,dummy.matrix);leaves.setColorAt(count,new T.Color().setHSL(.2+random()*.035,.17+random()*.16,.21+random()*.22));count++}}
  for(const [x,z,s] of [[-38,-28,1.3],[37,-30,1.25],[-39,-8,1.4],[39,-8,1.5],[-37,16,1.3],[38,15,1.3],[-48,-43,1.7],[47,-45,1.6],[-64,-52,1.5],[65,-50,1.5],[-16,-47,1],[17,-48,1.1],[-52,25,1.2],[52,24,1.3],[-70,2,1.3],[68,1,1.4]])tree(x,z,s);leaves.count=count;leaves.instanceMatrix.needsUpdate=true;
  const shrubs=new T.InstancedMesh(new T.SphereGeometry(.45,8,6),new T.MeshStandardMaterial({color:'#5d694c',roughness:1}),160);for(let i=0;i<160;i++){const side=i%2?-1:1;dummy.position.set(side*(30+random()*5),.25+random()*.3,-35+random()*66);dummy.rotation.set(random(),random(),random());dummy.scale.set(1+random(),.7+random(),1+random());dummy.updateMatrix();shrubs.setMatrixAt(i,dummy.matrix)}shrubs.castShadow=true;scene.add(shrubs);
  // Sightline stops correspond to accessible camera locations, not floor-plan claims.
  const stops=[
    {name:'El Pacífico',text:'La casa sobre el acantilado.',eye:[57,16,65],look:[0,2,3],point:[0,6.8,4]},
    {name:'Piscina infinita',text:'El agua se prolonga hacia el horizonte.',eye:[14,3.6,45],look:[0,1,27],point:[0,.7,31]},
    {name:'Terraza',text:'Teca, sombra y vida al aire libre.',eye:[-26,2.8,23],look:[0,2,13],point:[-16,1.3,20]},
    {name:'Cubierta mariposa',text:'La silueta que da nombre a la residencia.',eye:[-42,12,-1],look:[0,5,0],point:[-11,6,-1]},
    {name:'Jardín',text:'El paisaje acompaña la arquitectura.',eye:[-39,3.4,-28],look:[-16,2,-24],point:[-33,2,-25]},
    {name:'Patio de llegada',text:'Dos láminas de agua enmarcan el acceso.',eye:[0,2.6,-43],look:[0,2.4,-14],point:[-5.5,.7,-23]},
    {name:'La entrada',text:'La cámara atraviesa las puertas abiertas.',eye:[0,2.4,-21],look:[0,2.2,2],point:[0,2,-13]},
    {name:'Gran salón',text:'Madera, textiles y una escala para vivir.',eye:[0,2.3,-5],look:[-6,1.5,3],point:[-5,1.5,3]},
    {name:'Comedor',text:'Un espacio abierto conectado con el exterior.',eye:[6,2.3,-2],look:[16,1.4,4],point:[16,1.5,4]},
    {name:'Frente al mar',text:'El recorrido termina con el océano delante.',eye:[2,2.3,9],look:[0,1,44],point:[1,1.5,14]}
  ];
  return {stops,pickable,animate:time=>{wave.offset.set(time*.000006,time*.000003)},group};
}
