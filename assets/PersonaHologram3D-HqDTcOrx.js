import{r as o,L as t}from"./vendor-C3vhN4Pf.js";import{C as U,S as E,D as j,B as F,a as H,G as D,A as L,b as C,V as A,u as Y,F as G}from"./vendor-three-DGoNo23p.js";import{w as z}from"./index-7ArL03yf.js";import"./vendor-antd-6eyhvrAF.js";const B=`
#include <common>
#include <skinning_pars_vertex>

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec2 vUv;

void main() {
  vUv = uv;
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>

  vec4 worldPosition = modelMatrix * vec4(transformed, 1.0);
  vWorldPos = worldPosition.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * objectNormal);

  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`,V=`
uniform float uTime;
uniform float uMinY;
uniform float uMaxY;
uniform float uHasMap;
uniform sampler2D uMap;

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec2 vUv;

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);

  // Fresnel 强青蓝边缘轮廓光（贴合参考图的高对比度全息边缘光感）
  float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
  float fresnel = pow(1.0 - ndotv, 2.2);
  float fresnelSoft = pow(1.0 - ndotv, 1.25);

  // 真实立体三点照明（突出衣服褶皱、头盔、靴子、装备立体感）
  vec3 L1 = normalize(vec3(0.55, 0.9, 0.75));
  vec3 L2 = normalize(vec3(-0.75, 0.35, 0.45));
  vec3 L3 = normalize(vec3(0.0, -0.8, 0.3));
  float diff1 = clamp(dot(N, L1) * 0.65 + 0.38, 0.0, 1.0);
  float diff2 = clamp(dot(N, L2) * 0.45 + 0.2, 0.0, 1.0);
  float underBounce = clamp(dot(N, L3), 0.0, 1.0) * 0.42;

  // 保留真实写实贴图纹理细节，微调为冷青战术全息色阶
  vec3 albedo = vec3(0.28, 0.38, 0.48);
  if (uHasMap > 0.5) {
    vec3 raw = texture2D(uMap, vUv).rgb;
    float lum = dot(raw, vec3(0.299, 0.587, 0.114));
    // 保留 52% 写实原色 + 48% 战术青灰高对比明暗
    vec3 coolTint = mix(vec3(0.10, 0.20, 0.30), vec3(0.58, 0.84, 0.96), pow(clamp(lum * 1.15, 0.0, 1.0), 0.92));
    albedo = mix(coolTint, raw * vec3(0.76, 0.95, 1.08), 0.52);
  }

  vec3 lit = albedo * (diff1 * 0.92 + diff2 * 0.32 + 0.22);

  // 脚底全息底座向上反光
  float normY = clamp((vWorldPos.y - uMinY) / max(0.001, uMaxY - uMinY), 0.0, 1.0);
  float footGlow = exp(-normY * 5.2) * 0.52;

  // 细微表面全息坐标网格 + 水平扫描纹
  float gridX = smoothstep(0.955, 0.995, abs(cos(vWorldPos.x * 46.0)));
  float gridY = smoothstep(0.955, 0.995, abs(cos(vWorldPos.y * 46.0)));
  float grid = max(gridX, gridY) * 0.16;
  float scanFine = 0.5 + 0.5 * sin(vWorldPos.y * 185.0 - uTime * 3.2);

  // 自上而下扫过的全息扫描光带
  float sweepPos = 1.0 - fract(uTime * 0.2);
  float sweep = exp(-pow((normY - sweepPos) * 22.0, 2.0));

  // 合成最终光学全息色彩
  vec3 cyanRim = vec3(0.32, 0.86, 1.0);
  vec3 electricBlue = vec3(0.18, 0.56, 0.98);
  vec3 col = lit * mix(0.95, 1.04, scanFine);
  col += cyanRim * (fresnel * 1.15 + fresnelSoft * 0.18 + underBounce * 0.38);
  col += electricBlue * (grid + footGlow * 0.75);
  col = mix(col, vec3(0.84, 0.98, 1.0), clamp(sweep * 0.65, 0.0, 0.85));

  // 实体感强、轮廓锐利，边缘微透呈现全息投影质感
  float alpha = clamp(0.86 + fresnel * 0.14 + sweep * 0.1, 0.82, 0.98);
  gl_FragColor = vec4(col, alpha);
}
`,X=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,k=`
uniform float uTime;
varying vec2 vUv;
void main() {
  float fade = pow(1.0 - vUv.y, 1.8);
  // 垂直光柱条纹（模拟参考图底座向上喷射的全息光束）
  float rays = 0.65 + 0.35 * sin(vUv.x * 62.8318 + uTime * 0.6) * sin(vUv.x * 125.6637 - uTime * 0.9);
  vec3 col = mix(vec3(0.16, 0.54, 0.98), vec3(0.45, 0.9, 1.0), vUv.y);
  gl_FragColor = vec4(col, fade * rays * 0.24);
}
`,O=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,I=`
uniform float uTime;
varying vec2 vUv;
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  if (r > 1.0) discard;
  float a = atan(p.y, p.x);

  // 多层精密同心光环 + 刻度虚线（还原参考图高科技投影圆盘）
  float ringOuter = smoothstep(0.018, 0.0, abs(r - 0.95));
  float ringMid   = smoothstep(0.024, 0.0, abs(r - 0.78));
  float ringInner = smoothstep(0.02, 0.0, abs(r - 0.56));
  float ringCore  = smoothstep(0.016, 0.0, abs(r - 0.34));

  float ticks = step(0.45, sin(a * 48.0 + uTime * 0.45)) * smoothstep(0.045, 0.0, abs(r - 0.86));
  float segs  = step(0.15, sin(a * 8.0 - uTime * 0.35)) * smoothstep(0.032, 0.0, abs(r - 0.67));
  float crossHair = (smoothstep(0.008, 0.0, abs(p.x)) + smoothstep(0.008, 0.0, abs(p.y))) * smoothstep(0.95, 0.2, r) * 0.22;
  float coreGlow = exp(-r * 2.6) * 0.55;

  float intensity = ringOuter * 0.75 + ringMid * 0.95 + ringInner * 0.8 + ringCore * 0.6 + ticks * 0.65 + segs * 0.7 + crossHair + coreGlow;
  vec3 col = mix(vec3(0.18, 0.48, 0.96), vec3(0.42, 0.9, 1.0), clamp(intensity, 0.0, 1.0));
  float alpha = clamp(intensity * 0.72, 0.0, 0.92);
  gl_FragColor = vec4(col, alpha);
}
`;function $(g,x){return new E({vertexShader:B,fragmentShader:V,transparent:!0,depthWrite:!0,side:G,uniforms:{uTime:x,uMinY:{value:-1.06},uMaxY:{value:1.06},uHasMap:{value:g?1:0},uMap:{value:g}}})}function q({speed:g,paused:x,dragOffsetRef:y,onReady:M}){const u=o.useRef(null),m=o.useRef(null),f=o.useRef(null),a=o.useRef([]),h=o.useRef({value:0}),[T,W]=o.useState(null),b=o.useMemo(()=>new E({vertexShader:X,fragmentShader:k,transparent:!0,depthWrite:!1,side:j,uniforms:{uTime:h.current}}),[]),R=o.useMemo(()=>new E({vertexShader:O,fragmentShader:I,transparent:!0,depthWrite:!1,side:j,uniforms:{uTime:h.current}}),[]),P=o.useMemo(()=>{const s=new Float32Array(168);for(let e=0;e<56;e++){const l=e/56*Math.PI*8+e*.6,n=.36+e%8*.085;s[e*3]=Math.cos(l)*n,s[e*3+1]=-1.08+e/56*2.15,s[e*3+2]=Math.sin(l)*n}const r=new F;return r.setAttribute("position",new H(s,3)),r},[]);return o.useEffect(()=>{let i=!0;return new D().load(z("/models/persona-3d.glb"),r=>{if(!i)return;const e=r.scene;if(e.rotation.y=0,e.updateMatrixWorld(!0),r.animations&&r.animations.length>0){const w=new L(e),d=r.animations.find(p=>/^idle$/i.test(p.name))??r.animations.find(p=>/idle/i.test(p.name))??r.animations[0];w.clipAction(d).play(),w.update(.02),f.current=w,e.updateMatrixWorld(!0)}const l=new C().setFromObject(e),n=new A,c=new A;l.getSize(n),l.getCenter(c);const v=n.y>.001?2.08/n.y:1;e.scale.setScalar(v),e.position.set(-c.x*v,-l.min.y*v-1.06,-c.z*v);const S=[];e.traverse(w=>{const d=w;if(d.isMesh){const p=Array.isArray(d.material)?d.material[0]:d.material,N=(p==null?void 0:p.map)??null,_=$(N,h.current);S.push(_),d.material=_,d.frustumCulled=!1}}),a.current=S,W(e),M()},void 0,()=>{i&&M()}),()=>{i=!1}},[M]),o.useEffect(()=>()=>{var i;(i=f.current)==null||i.stopAllAction(),f.current=null,a.current.forEach(s=>s.dispose()),a.current=[],b.dispose(),R.dispose(),P.dispose()},[b,R,P]),Y((i,s)=>{var l;const r=Math.min(s,.05),e=i.clock.getElapsedTime();if(h.current.value=e,(l=f.current)==null||l.update(r),u.current&&(x||(u.current.rotation.y+=r*g),Math.abs(y.current)>1e-4&&(u.current.rotation.y+=y.current,y.current=0)),m.current){const n=m.current.geometry.getAttribute("position");for(let c=0;c<n.count;c++){let v=n.getY(c)+r*(.26+c%5*.05);v>1.08&&(v=-1.08),n.setY(c,v)}n.needsUpdate=!0,x||(m.current.rotation.y+=r*.25)}}),t.jsxs(t.Fragment,{children:[t.jsx("ambientLight",{intensity:.95}),t.jsx("directionalLight",{position:[2,4,3],intensity:1.3}),t.jsx("group",{ref:u,children:T&&t.jsx("primitive",{object:T})}),t.jsxs("group",{position:[0,-1.07,0],children:[t.jsx("mesh",{rotation:[-Math.PI/2,0,0],material:R,children:t.jsx("planeGeometry",{args:[1.95,1.95]})}),t.jsx("mesh",{position:[0,.72,0],material:b,children:t.jsx("cylinderGeometry",{args:[.58,.88,1.44,64,1,!0]})})]}),t.jsx("points",{ref:m,geometry:P,children:t.jsx("pointsMaterial",{color:"#38bdf8",size:.03,transparent:!0,opacity:.8,sizeAttenuation:!0,depthWrite:!1})})]})}function ee({speed:g=.55,paused:x=!1}){const[y,M]=o.useState(!1),u=o.useRef(!1),m=o.useRef(0),f=o.useRef(0);return t.jsxs("div",{className:"holo-3d-canvas-wrap",onPointerDown:a=>{u.current=!0,m.current=a.clientX,a.currentTarget.setPointerCapture(a.pointerId)},onPointerMove:a=>{if(!u.current)return;const h=a.clientX-m.current;m.current=a.clientX,f.current+=h*.012},onPointerUp:a=>{u.current=!1;try{a.currentTarget.releasePointerCapture(a.pointerId)}catch{}},title:"可左右拖拽 360° 查看立体全息人物",children:[!y&&t.jsx("div",{className:"holo-3d-loading",children:"3D 全息建模加载中…"}),t.jsx(U,{dpr:[1,2],gl:{alpha:!0,antialias:!0,powerPreference:"high-performance"},camera:{position:[0,.06,3.28],fov:38},style:{background:"transparent"},children:t.jsx(q,{speed:g,paused:x,dragOffsetRef:f,onReady:()=>M(!0)})})]})}export{ee as default};
