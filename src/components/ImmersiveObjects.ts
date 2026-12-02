import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const TAU = Math.PI * 2
type Surface = (u: number, v: number) => [number, number, number]

/** Parametric food skins have true silhouettes, varying thickness and UVs
 * in the local surface plane, including at the open ends of the rolled dosa. */
function skin(columns: number, rows: number, sample: Surface) {
  const positions: number[] = [], coords: number[] = [], triangles: number[] = []
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const u = column / columns, v = row / rows
      positions.push(...sample(u, v))
      coords.push(u, v)
      if (row < rows && column < columns) {
        const a = row * (columns + 1) + column, b = a + columns + 1
        triangles.push(a, b, a + 1, a + 1, b, b + 1)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(coords, 2))
  geometry.setIndex(triangles)
  geometry.computeVertexNormals()
  return geometry
}

function planarUV(geometry: THREE.BufferGeometry, diameter: number) {
  const { position, uv } = geometry.attributes
  for (let i = 0; i < position.count; i++) uv.setXY(i, .5 + position.getX(i) / diameter, .5 + position.getZ(i) / diameter)
  return geometry
}

function lathe(points: number[][], segments: number) {
  return new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), segments)
}

function seededRandom() {
  let seed = 25649
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function texturePixels(width: number, height: number, sample: (x: number, y: number) => number[]) {
  const pixels = new Uint8Array(width * height * 4)
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4
    pixels.set([...sample(x, y), 255], i)
  }
  const texture = new THREE.DataTexture(pixels, width, height)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.magFilter = THREE.LinearFilter
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

function steamPlume() {
  const count = 24, seeds = new Float32Array(count)
  for (let i = 0; i < count; i++) seeds[i] = i / count
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3))
  geometry.setAttribute('seed', new THREE.BufferAttribute(seeds, 1))
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { clock: { value: 0 } },
    vertexShader: `
      attribute float seed; uniform float clock; varying float life; varying float phase;
      void main() {
        phase = seed * 44.0; life = fract(seed + clock * .19);
        float drift = sin(phase + life * 4.5) * (.018 + life * .092);
        vec3 p = vec3(drift + cos(phase * 2.) * .09, life * .68, sin(phase) * .068 + life * life * .08);
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp((42. + life * 64.) / max(1., -mv.z), 5., 60.);
      }`,
    fragmentShader: `
      varying float life; varying float phase;
      void main() {
        vec2 p = gl_PointCoord * 2. - 1.;
        p.x += sin(p.y * 4. + phase + life * 2.) * .22;
        float density = exp(-4.6 * dot(p, p)) * sin(life * 3.14159) * .16;
        gl_FragColor = vec4(.95, .87, .73, density);
        #include <colorspace_fragment>
      }`,
  })
  const points = new THREE.Points(geometry, material)
  points.frustumCulled = false
  points.renderOrder = 5
  return { points, material }
}

export function createImmersiveObjects(maxAnisotropy: number, invalidate: () => void) {
  const group = new THREE.Group()
  const platter = new THREE.Group(), dining = new THREE.Group()
  group.add(platter, dining)
  const random = seededRandom()
  const compact = window.matchMedia('(pointer: coarse), (max-width: 900px)').matches
  const segments = compact ? 48 : 80
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
  const loader = new THREE.TextureLoader()
  const textures: THREE.Texture[] = []
  function foodMap(name: string) {
    const texture = loader.load('/images/v4/table-' + name + '.webp', invalidate)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = Math.min(compact ? 1 : 4, maxAnisotropy)
    textures.push(texture)
    return texture
  }
  const food = { paneer: foodMap('paneer'), dal: foodMap('dal'), rice: foodMap('rice'), bread: foodMap('naan') }
  const hammered = texturePixels(96, 96, (x, y) => {
    const n = 128 + 37 * Math.sin(x * .61 + 1.4 * Math.sin(y * .43)) * Math.cos(y * .72) + 15 * random()
    return [n, n, n]
  })
  const wood = texturePixels(192, 128, (x, y) => {
    const grain = Math.sin(y * .49 + 2.4 * Math.sin(x / 37 + y / 21)) + .44 * Math.sin(y * 2 + Math.sin(x / 20))
    const stripe = .81 + grain * .11 + random() * .10
    return [97 * stripe, 65 * stripe, 45 * stripe]
  })
  wood.colorSpace = THREE.SRGBColorSpace
  wood.repeat.set(2, 4)
  textures.push(hammered, wood)
  const metal = (color: string, roughness: number) => new THREE.MeshStandardMaterial({ color, metalness: .88, roughness, bumpMap: hammered, bumpScale: .003, envMapIntensity: 1.28 })
  const brass = metal('#d4a35b', .28), polish = metal('#edcc88', .18), copper = metal('#bc7752', .33)
  const ceramic = new THREE.MeshStandardMaterial({ color: '#f3e1b9', roughness: .41 })
  const cream = new THREE.MeshStandardMaterial({ color: '#fae1a2', roughness: .43 })
  const leafMaterial = new THREE.MeshStandardMaterial({ color: '#447432', roughness: .52, side: THREE.DoubleSide })
  const spiceMaterial = new THREE.MeshStandardMaterial({ roughness: .62 })
  const vegetableMaterial = new THREE.MeshStandardMaterial({ roughness: .47 })
  const riceMaterial = new THREE.MeshStandardMaterial({ map: food.rice, roughness: .81, bumpMap: food.rice, bumpScale: .011 })
  const breadMaterial = new THREE.MeshStandardMaterial({ map: food.bread, roughness: .78, side: THREE.DoubleSide, bumpMap: food.bread, bumpScale: .023 })
  const grainMaterial = new THREE.MeshStandardMaterial({ roughness: .77 })
  const breadSurface = planarUV(skin(48, 12, (u, v) => {
    const a = u * TAU, r = Math.max(.001, v), edge = 1 + .034 * Math.sin(7*a) + .018 * Math.cos(11*a)
    const x = Math.cos(a) * r * edge * (.52 + .085 * Math.sin(a))
    const z = Math.sin(a) * r * edge * .65
    const blister = .012 * Math.sin(x * 29) * Math.cos(z * 32) + .009 * Math.cos(z * 43 + x * 15)
    return [x, .025 + .035 * Math.sin(Math.PI * r) + .026 * x + blister + .037 * Math.pow(r, 5) * Math.sin(a * 3.3), z]
  }), 1.16)
  const riceShape = planarUV(lathe([[.002,.011],[.41,.008],[.455,.035],[.45,.089],[.422,.17],[.38,.24],[.31,.31],[.19,.37],[.002,.396]], segments), .91)
  const grain = new THREE.SphereGeometry(1, 5, 3)
  const paneerChunk = new RoundedBoxGeometry(.14,.115,.125,2,.015)
  const spice = new THREE.IcosahedronGeometry(1, 0)
  const bowlHull = lathe([[.001,0],[.205,0],[.224,.018],[.22,.04],[.27,.077],[.341,.156],[.385,.239],[.401,.319],[.402,.338],[.412,.345],[.406,.358],[.391,.359],[.385,.342],[.371,.252],[.323,.166],[.224,.08],[.144,.055],[.002,.05]], segments)
  const sauceSurface = planarUV(lathe([[.001,.296],[.166,.305],[.29,.301],[.362,.302],[.379,.308],[.38,.3]], segments),.76)
  const leaf = skin(6, 5, (u, v) => {
    const t = u * 2 - 1
    return [t * .10, .019 * (1 - Math.abs(v * 2 - 1)) * Math.sin(Math.PI*u) + .024*t*t,
      (v * 2 - 1) * .041 * Math.sin(Math.PI*u)]
  })
  function mesh(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, x=0, y=0, z=0) {
    const object = new THREE.Mesh(geometry, material)
    object.position.set(x,y,z)
    object.castShadow = true
    object.receiveShadow = true
    parent.add(object)
    return object
  }
  const transform = new THREE.Object3D(), tint = new THREE.Color()
  function instances(parent: THREE.Group, geom: THREE.BufferGeometry, material: THREE.Material, count: number,
    place: (index: number, t: THREE.Object3D) => string) {
    const batch = new THREE.InstancedMesh(geom, material, count)
    for (let i = 0; i < count; i++) {
      transform.position.set(0,0,0); transform.rotation.set(0,0,0); transform.scale.set(1,1,1)
      const color = place(i, transform)
      transform.updateMatrix()
      batch.setMatrixAt(i, transform.matrix)
      batch.setColorAt(i, tint.set(color))
    }
    batch.computeBoundingSphere()
    batch.receiveShadow = true
    parent.add(batch)
    return batch
  }
  function herbs(parent: THREE.Group, count: number, x: number, y: number, z: number, size=1) {
    instances(parent, leaf, leafMaterial, count, (i, t) => {
      const angle = i * 2.4
      t.position.set(x + Math.cos(angle) * .058 * size, y + i * .0014, z + Math.sin(angle) * .041 * size)
      t.rotation.set(.12 * Math.sin(angle), angle, .2 * Math.cos(angle))
      t.scale.setScalar(size * (.75 + random() * .32))
      return ['#a0ac76','#a6bf7b','#e0dda0'][i%3]
    })
  }
  const tray = mesh(platter, lathe([[.001,.028],[1.18,.028],[1.38,.05],[1.51,.091],[1.59,.134],[1.638,.202],[1.646,.223],[1.64,.24],[1.623,.246],[1.607,.235],[1.606,.22],[1.58,.202],[1.57,.189],[1.555,.197],[1.52,.162],[1.4,.115],[1.25,.083],[.001,.083]],segments), brass)
  tray.name = 'Turned brass thali'
  mesh(platter, lathe([[1.225,.026],[1.23,.008],[1.22,0],[1.18,0],[1.17,.023]],segments),polish)
  const components: { object: THREE.Group; rest: THREE.Vector3; chapter: number; key: string }[] = []
  function component(key: string, x: number, y: number, z: number, chapter: number) {
    const object = new THREE.Group()
    object.name = key; object.position.set(x,y,z); platter.add(object)
    components.push({object,rest:object.position.clone(),chapter,key})
    return object
  }
  function curry(key:string, x:number,z:number,chapter:number,map:THREE.Texture,color:string,scale=1) {
    const portion=component(key,x,.085,z,chapter)
    const ware = new THREE.Group()
    ware.scale.setScalar(scale); portion.add(ware)
    mesh(ware,bowlHull,chapter===2?copper:brass)
    const surface = new THREE.MeshStandardMaterial({map,color,side:THREE.DoubleSide,roughness:.40,bumpMap:map,bumpScale:.013})
    mesh(ware,sauceSurface,surface)
    return ware
  }
  const dal = curry('dal',-.82,-.65,1,food.dal,'#ffdd7c',.98)
  const paneer = curry('paneer',.03,-1.08,2,food.paneer,'#f0ab75',1.05)
  const vegetables = curry('vegetables',.87,-.61,2,food.paneer,'#dc9a59',.99)
  const curd = curry('raita',1.15,.22,3,food.rice,'#faf1cf',.74)
  const chutney = curry('chutney',.66,.98,3,food.dal,'#67954c',.68)
  const pickle = curry('pickle',-.99,.30,3,food.paneer,'#b75c33',.70)
  const rice = component('rice',-.04,.089,0,0)
  mesh(rice,riceShape,riceMaterial)
  const grains = compact ? 620 : 1150
  instances(rice,grain,grainMaterial,grains,(_,t) => {
    const angle=random()*TAU,r=Math.sqrt(random()), dome=Math.sqrt(1-r*r)
    t.position.set(.446*r*Math.cos(angle),.042+.35*dome,.446*r*Math.sin(angle))
    t.rotation.set(.42*(random()-.5),random()*Math.PI,.4*(random()-.5))
    t.scale.set(.009+random()*.005,.007+random()*.005,.025+random()*.019)
    return ['#f1dfb6','#f8e9c9','#ecd3a0','#fff1cb','#d9b66e'][Math.floor(random()*5)]
  })
  herbs(rice,6,0,.419,.012,1)
  const breads = component('bread',-.42,.103,.88,0)
  for(let i=0;i<3;i++){
    const piece=mesh(breads,breadSurface,breadMaterial,-i*.053,i*.035,i*.006)
    piece.scale.set(.88-i*.035,1,.85+i*.02); piece.rotation.y=-.7+i*.46
  }
  instances(paneer,paneerChunk,vegetableMaterial,8,(i,t)=>{
    const a=i*2.399,r=.085+Math.sqrt(i/8)*.17
    t.position.set(Math.cos(a)*r,.306+.02*random(),Math.sin(a)*r);t.rotation.set(.20*random(),a,.26*random())
    t.scale.setScalar(.85+random()*.25);return ['#f0b267','#f6c78b','#e99a56'][i%3]
  })
  herbs(paneer,5,.025,.386,-.01,.7)
  const creamLine = new THREE.CatmullRomCurve3(Array.from({length:32},(_,i)=>{
    const angle=i/31*4.9, r=.15+.018*Math.cos(angle)
    return new THREE.Vector3(Math.cos(angle)*r,.341+Math.sin(angle*2)*.008,Math.sin(angle)*r*.64)
  }))
  mesh(paneer,new THREE.TubeGeometry(creamLine,32,.008,5,false),cream)
  instances(vegetables,paneerChunk,vegetableMaterial,17,(i,t)=>{
    const a=i*2.4,r=.05+Math.sqrt(i/17)*.225
    t.position.set(Math.cos(a)*r,.306+.018*random(),Math.sin(a)*r);t.rotation.set(.45*random(),a,.54*random())
    t.scale.set(.65+random()*.23,.6+random()*.25,.72+random()*.2)
    return ['#d79536','#c95723','#82a241','#e1b15a'][i%4]
  })
  function sprinkle(parent:THREE.Group,total:number,colors:string[],radius=.31){
    instances(parent,spice,spiceMaterial,total,(i,t)=>{
      const a=random()*TAU,r=Math.sqrt(random())*radius
      t.position.set(r*Math.cos(a),.315,r*Math.sin(a));t.rotation.y=random()*TAU
      t.scale.set(.009,.004,.009+i%3*.002)
      return colors[i%colors.length]
    })
  }
  sprinkle(dal,42,['#572813','#77401b','#67812c'])
  sprinkle(curd,23,['#422319','#638743'])
  herbs(chutney,5,.02,.319,.01,.7); herbs(pickle,4,-.01,.326,.01,.6)
  const chilliPath=new THREE.CatmullRomCurve3([new THREE.Vector3(-.16,.321,.018),new THREE.Vector3(-.082,.334,.04),new THREE.Vector3(.016,.348,.064),new THREE.Vector3(.12,.351,.037),new THREE.Vector3(.173,.36,.008)])
  mesh(dal,new THREE.TubeGeometry(chilliPath,16,.018,6,false),new THREE.MeshStandardMaterial({color:'#702819',roughness:.53}))
  herbs(dal,3,.13,.318,-.09,.65)

  // Variant dishes share all ware, food atlases and garnish with the thali.
  const idli=component('idli',0,.09,0,0)
  const idliSkin=planarUV(lathe([[.001,0],[.25,.004],[.32,.046],[.335,.09],[.31,.13],[.25,.17],[.13,.197],[.001,.207]],48),.65)
  const idliMaterial=new THREE.MeshStandardMaterial({color:'#fff1ce',bumpMap:food.rice,bumpScale:.016,roughness:.87})
  for(const [x,z,angle] of [[-.37,.22,-.1],[.12,.37,.08],[.26,-.14,-.09]]){
    const cake=mesh(idli,idliSkin,idliMaterial,x,0,z);cake.rotation.z=angle
  }
  const dosa=component('dosa',0,.1,0,0)
  const dosaSkin=skin(50,30,(u,v)=>{
    const a=-.3+u*TAU*1.13, r=(.19+.085*v)*(1+.031*Math.sin(11*a+v*16))*(1-.14*u)
    return [(v-.5)*2.0+.021*Math.sin(a*9+v*12),.258+r*Math.cos(a),r*Math.sin(a)]
  })
  const crepe=mesh(dosa,dosaSkin,breadMaterial);crepe.rotation.y=-.41
  const biryani=component('biryani',0,.087,0,0)
  mesh(biryani,bowlHull,copper).scale.set(2,1.45,2)
  const pilaumesh=mesh(biryani,riceShape,new THREE.MeshStandardMaterial({map:food.rice,color:'#ecc57e',roughness:.77,bumpMap:food.rice,bumpScale:.018}),0,.37,0)
  pilaumesh.scale.set(1.65,.65,1.65)
  instances(biryani,grain,grainMaterial,compact?390:590,(i,t)=>{
    const r=Math.sqrt(random()),a=random()*TAU
    t.position.set(.73*r*Math.cos(a),.394+.235*Math.sqrt(1-r*r),.73*r*Math.sin(a));t.rotation.y=random()*TAU
    t.scale.set(.013,.012,.04)
    return ['#f2d38f','#c17f2c','#f7eac5','#dc9b4a'][i%4]
  })
  herbs(biryani,8,.03,.644,.015,1.25)

  // A dark wood table, folded woven napkin and hand-turned brass tumbler
  // enter only during the dining scene. No architectural likeness is implied.
  const timber = new THREE.MeshStandardMaterial({map:wood,bumpMap:wood,bumpScale:.012,roughness:.68})
  mesh(dining,new THREE.BoxGeometry(8.8,.16,6.4),timber,0,-.10,0)
  const clothShape=skin(24,24,(u,v)=>[(u-.5)*1.06,.022*Math.sin(u*15+.7*v)+.045*Math.pow(v,3),(v-.5)*2.1])
  const linen=new THREE.MeshStandardMaterial({color:'#753e35',roughness:1,side:THREE.DoubleSide,bumpMap:hammered,bumpScale:.008})
  const cloth=mesh(dining,clothShape,linen,-1.71,.013,.34);cloth.rotation.y=.35
  function addSpoon(parent: THREE.Group, x: number, y: number, z: number, angle: number) {
    const spoon=new THREE.Group()
    spoon.position.set(x,y,z);spoon.rotation.y=angle;parent.add(spoon)
    const bowl=mesh(spoon,lathe([[.002,0],[.17,.016],[.27,.046],[.28,.057],[.26,.064],[.17,.036],[.002,.013]],40),polish)
    bowl.scale.set(.6,.9,.87)
    mesh(spoon,new THREE.SphereGeometry(1,16,8),polish,0,.056,-.46).scale.set(.036,.018,.35)
    return spoon
  }
  addSpoon(dining,-1.71,.04,.28,.26)
  const serviceSpoon=addSpoon(platter,1.29,.16,.4,2.8)
  const cup=mesh(dining,lathe([[.001,0],[.155,.008],[.174,.04],[.201,.45],[.217,.53],[.215,.542],[.201,.54],[.198,.511],[.177,.075],[.002,.044]],48),copper,1.67,-.008,-1.03)
  const water=mesh(cup,new THREE.CircleGeometry(.2,48),new THREE.MeshPhysicalMaterial({color:'#625546',metalness:.47,roughness:.12,clearcoat:1}),0,.49,0)
  water.rotation.x=-Math.PI/2
  const napkinHem=mesh(cloth,new THREE.BoxGeometry(.016,.004,2.08),cream,.473,.019,0)
  napkinHem.castShadow=false

  const plume=steamPlume();platter.add(plume.points)
  const soloKeys: Record<string,string[]> = {
    'paneer-curry':['paneer','bread'], 'vegetable-biryani':['biryani','raita'],
    'idli-sambar':['idli','dal','chutney'], 'masala-dosa':['dosa','dal','chutney'],
  }
  const specials=new Set(['dosa','idli','biryani'])
  // contact penumbra grounds the object even when adaptive quality disables shadow maps
  const shadowTex=texturePixels(64,64,(x,y)=>{
    const r=Math.hypot((x-31.5)/31.5,(y-31.5)/31.5)
    const v=Math.round(255*Math.pow(Math.max(0,1-r*r),1.8));return [v,v,v]
  })
  textures.push(shadowTex)
  const shadow=mesh(group,new THREE.PlaneGeometry(4.05,4.05),new THREE.MeshBasicMaterial({color:'#170d07',alphaMap:shadowTex,transparent:true,opacity:.66,depthWrite:false}),0,-.012,0)
  shadow.rotation.x=-Math.PI/2;shadow.castShadow=false
  // Grounded spoon and porcelain saucer in the extended table composition.
  const saucer=mesh(dining,lathe([[.002,.012],[.26,.011],[.39,.034],[.414,.06],[.40,.067],[.28,.038],[.001,.037]],48),ceramic,1.65,.005,-1.04)
  saucer.position.y=-.014
  function update(scene:string,progress:number,time:number,dish:string){
    const p=THREE.MathUtils.clamp(progress || 0,0,1)
    const selection=scene==='menu'?soloKeys[dish]:undefined
    dining.visible=scene==='dining'
    const assembly=scene==='plate'
    serviceSpoon.visible=scene==='hero'||scene==='dining'
    for(const {object,rest,chapter,key} of components){
      object.visible=selection ? selection.includes(key) : !specials.has(key)
      if(!object.visible)continue
      object.position.copy(rest);object.rotation.set(0,0,0);object.scale.setScalar(1)
      if(selection){
        const featured=key===selection[0]
        if(featured){
          object.position.set(key==='paneer'?-.25:0,.09,.13)
          object.scale.setScalar(key==='paneer'?2.2:key==='idli'?1.37:1.12)
        }else if(key==='bread'){
          object.position.set(.84,.10,.41);object.scale.setScalar(.84)
        }else{
          object.position.set(key==='chutney'?.62:-.65,.09,-.79);object.scale.setScalar(.82)
        }
      }else if(assembly){
        const settle=1-THREE.MathUtils.smoothstep(p,Math.max(0,(chapter-1)/3),Math.max(.2,chapter/3))
        object.position.x+=rest.x*.21*settle
        object.position.z+=rest.z*.23*settle
        object.position.y+=settle*(.23+.09*chapter)
        object.rotation.y=.29*settle*(rest.x<0?-1:1)
        object.rotation.z=.055*settle*rest.x
      }
    }
    platter.rotation.y=assembly?-.18+p*.25:scene==='hero'?-.11+p*.17:0
    plume.points.visible = !motionPreference.matches
    const steamHeight = selection?.includes('biryani') || selection?.includes('paneer') ? .85 : .51
    plume.points.position.set(selection ? (dish === 'paneer-curry' ? -.24 : 0) : -.8, steamHeight, selection ? .04 : -.6)
    plume.material.uniforms.clock.value=time
  }
  update('hero',0,0,'royal-thali')
  return { group, update, dispose(){
    const geometries=new Set<THREE.BufferGeometry>(), materials=new Set<THREE.Material>()
    group.traverse(object=>{
      if(object instanceof THREE.Mesh || object instanceof THREE.Points){
        geometries.add(object.geometry)
        for(const material of Array.isArray(object.material)?object.material:[object.material])materials.add(material)
        if(object instanceof THREE.InstancedMesh)object.dispose()
      }
    })
    geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose())
    group.removeFromParent()
    group.clear()
  } }
}
