import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'

// ---- VHS en post-processing ----
// Le shader reçoit l'image de la scène (tDiffuse) et recalcule chaque pixel.
export const VHS_FRAG = /* glsl */ `
uniform sampler2D tDiffuse;
uniform float uTime, uGlitch, uLines;
uniform float uK[8]; // force de chaque effet : courbure, tracking, aberration, bavure, scanlines, grain, vignette, usure
uniform vec2 uRes;
varying vec2 vUv;
uniform float uInk;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
// Rendu à l'encre : noir, papier, et une trame de points pour les gris. La couleur d'accent est conservée.
vec3 S(vec2 uv){
  vec3 c = texture2D(tDiffuse, uv).rgb;
  float l = sqrt(clamp(dot(c, vec3(0.299, 0.587, 0.114)), 0.0, 1.0));
  float sat = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
  vec2 p = mat2(0.7071, -0.7071, 0.7071, 0.7071) * (uv * uRes) / (uRes.y / uLines * 1.7);
  float tone = step(length(fract(p) - 0.5), 0.74 * l);        // plus c'est clair, plus le point est gros
  tone = mix(tone, 1.0, smoothstep(0.78, 0.9, l));            // blancs pleins
  tone *= smoothstep(0.1, 0.17, l);                           // noirs pleins
  vec3 inked = mix(vec3(0.003), vec3(0.807, 0.791, 0.738), tone);
  inked = mix(inked, c, smoothstep(0.16, 0.32, sat));         // on garde le jaune
  return mix(c, inked, uInk);
}
void main(){
  vec2 uv = vUv;
  vec2 c = uv - 0.5;
  // 1. Courbure d'écran cathodique
  uv = 0.5 + c * (1.0 + 0.05 * uK[0] * dot(c, c));
  // 2. Tracking : chaque ligne glisse un peu de côté
  float line = floor(uv.y * uLines);
  float shift = (hash(vec2(line, floor(uTime * 24.0))) - 0.5) * 0.0016 * uK[1];
  float band = smoothstep(0.05, 0.0, abs(uv.y - fract(uTime * 0.11)));       // bande qui remonte
  shift += band * 0.005 * uK[1] * sin(uTime * 40.0 + uv.y * 120.0);
  float head = smoothstep(0.03, 0.0, uv.y);                                   // bruit de tête, en bas
  shift += head * (hash(vec2(line, uTime)) - 0.5) * 0.07 * min(uK[1], 2.5);
  float row = floor(uv.y * 14.0);                                             // déchirures au changement de palier
  float tear = step(0.8, hash(vec2(row, floor(uTime * 18.0)))) * max(uGlitch, uK[7] * 0.3);
  shift += tear * (hash(vec2(row, 3.0)) - 0.5) * 0.14;
  uv.x += shift;
  // 3. Aberration chromatique : rouge et bleu décalés, plus fort sur les bords
  float ab = (0.0012 + 0.006 * dot(c, c)) * uK[2] + 0.012 * uGlitch;
  vec3 col = vec3(S(uv + vec2(ab, 0.0)).r, S(uv).g, S(uv - vec2(ab, 0.0)).b);
  // 4. Bavure : la couleur coule vers la droite
  vec3 smear = S(uv - vec2(0.004 + 0.002 * uK[3], 0.0)).rgb;
  col.r = mix(col.r, smear.r, min(0.85, 0.3 * uK[3]));
  col.b = mix(col.b, smear.b, min(0.8, 0.25 * uK[3]));
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) col = vec3(0.0);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
  // 5. Scanlines, grain et vignette, appliqués sur la couleur finale
  float sl = min(0.45, 0.16 * uK[4]);
  gl_FragColor.rgb *= (1.0 - sl) + sl * sin(uv.y * uLines * 6.2832);
  gl_FragColor.rgb += (hash(uv * uRes + fract(uTime) * 100.0) - 0.5) * 0.07 * uK[5] + band * 0.04 * uK[1] + head * hash(uv * uRes + uTime) * 0.2;
  gl_FragColor.rgb *= 1.0 - min(1.6, 0.75 * uK[6]) * dot(c, c);
  // 6. Usure : traits blancs de dropout et couleurs délavées
  float drop = step(0.994, hash(vec2(line, floor(uTime * 30.0)))) * step(hash(vec2(floor(uv.x * 30.0), line + uTime)), 0.55) * uK[7];
  float gray = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
  gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(gray), 0.4 * uK[7]) + drop * 0.6;
}`
export const VHS_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`

// Chaque niveau règle la force des huit effets.
export const FX = [
  { name: 'CSS', k: null },
  { name: 'LÉGER', k: [0.4, 0.4, 0.5, 0.3, 0.5, 0.4, 0.5, 0] },
  { name: 'MOYEN', k: [1, 1, 1, 1, 1, 1, 1, 0] },
  { name: 'FORT', k: [1.6, 2.4, 2.4, 2, 1.5, 1.9, 1.3, 0] },
  { name: 'USÉE', k: [2.4, 5, 4, 3.2, 2, 3.2, 1.7, 1] },
]

export function VHS({ level, glitch, reduced, ink }) {
  const enabled = level > 0
  const { gl, scene, camera, size } = useThree()
  const fx = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(2, 2, { samples: 4 })
    const mat = new THREE.ShaderMaterial({
      uniforms: { uInk: { value: 1 }, uK: { value: [1, 1, 1, 1, 1, 1, 1, 0] }, tDiffuse: { value: target.texture }, uTime: { value: 0 }, uGlitch: { value: 0 }, uLines: { value: 300 }, uRes: { value: new THREE.Vector2(2, 2) } },
      vertexShader: VHS_VERT, fragmentShader: VHS_FRAG, depthTest: false, depthWrite: false,
    })
    const quadScene = new THREE.Scene()
    quadScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat))
    return { target, mat, quadScene, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), buf: new THREE.Vector2(), base: [1, 1, 1, 1, 1, 1, 1, 0] }
  }, [])
  useEffect(() => () => { fx.target.dispose(); fx.mat.dispose() }, [fx])
  // Priorité 1 : on prend la main sur le rendu de R3F.
  useFrame((state, dt) => {
    if (!enabled) { gl.setRenderTarget(null); gl.render(scene, camera); return }
    gl.getDrawingBufferSize(fx.buf)
    if (fx.target.width !== fx.buf.x || fx.target.height !== fx.buf.y) fx.target.setSize(fx.buf.x, fx.buf.y)
    glitch.current *= Math.exp(-5 * Math.min(dt, 0.05))
    const u = fx.mat.uniforms
    const want = FX[level].k, ease = 1 - Math.exp(-6 * Math.min(dt, 0.05))
    // base = le niveau choisi (en douceur) ; spike = pointe vers USÉE à chaque changement de palier, qui retombe en une demi-seconde.
    u.uInk.value += ([0, 0.45, 1][ink] - u.uInk.value) * ease
    const spike = reduced ? 0 : glitch.current * 0.85
    for (let i = 0; i < 8; i++) {
      fx.base[i] += (want[i] - fx.base[i]) * ease
      u.uK.value[i] = fx.base[i] + (FX[4].k[i] - fx.base[i]) * spike
    }
    u.uTime.value = reduced ? 0 : state.clock.elapsedTime
    u.uGlitch.value = reduced ? 0 : glitch.current
    u.uLines.value = size.height / 3
    u.uRes.value.copy(fx.buf)
    gl.setRenderTarget(fx.target)   // étape 1 : la scène dans une image cachée
    gl.render(scene, camera)
    gl.setRenderTarget(null)        // étape 2 : le shader repasse dessus et affiche
    gl.render(fx.quadScene, fx.cam)
  }, 1)
  return null
}
