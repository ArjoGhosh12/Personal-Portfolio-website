import { projection } from "./projection";
import { environment } from "./environment";
import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as T from "three";

// Architectural plate by Amitabha Gupta, CC BY-SA 4.0. See the footer for source.
// Image-space light masks use normalized coordinates measured from top left.
const fragmentShader = `
varying vec2 v;
uniform sampler2D plate,clouds;
uniform float ratio,night,time,lens,approach,inside,torch,finale;
uniform vec2 mouse;
uniform vec3 dust[12];
float hash(vec2 p){return fract(sin(dot(p,vec2(41.5,73.2)))*3554.1);}
float motes(vec2 uv){
 vec2 tile=uv*vec2(ratio,1.)*17.+vec2(.13*sin(time*.25+uv.y*3.),-time*.105);
 float seed=hash(floor(tile));
 return step(.73,seed)*(.55+.35*sin(time+seed*67.))*(1.-smoothstep(.0,.042,length(fract(tile)-.18-.6*vec2(seed,fract(83.*seed)))));
}
vec3 sky(vec2 uv,float t){
 float y=clamp(uv.y*1.55,0.,1.);
 float rose=smoothstep(.0,.28,t),violet=smoothstep(.22,.55,t),blue=smoothstep(.48,.77,t),dark=smoothstep(.74,1.,t);
 vec3 high=mix(vec3(.42,.47,.58),vec3(.34,.29,.47),rose);
 high=mix(high,vec3(.14,.12,.28),violet);
 vec3 low=mix(vec3(1.,.82,.55),vec3(1.,.55,.42),rose);
 low=mix(low,vec3(.72,.42,.53),violet);
 high=mix(high,vec3(.045,.12,.26),blue);
 low=mix(low,vec3(.27,.45,.68),blue);
 vec3 c=mix(high,low,pow(y,.86));
 float n=texture2D(clouds,vec2(uv.x*.76+.1+.035*sin(.035*time),.99-uv.y*.83)).g;
 c+=(n-.21)*vec3(.46,.36,.32)*(.97-.75*blue);
 float r=length((uv-vec2(.39,.29+.85*t))*vec2(ratio,1.));
 c+=vec3(.53,.32,.14)*exp(-3.9*r)*(1.-violet);
 c=mix(c,vec3(.027,.046,.098)+c*.17,dark);
 vec2 grid=uv*vec2(ratio,1.)*128.;
 float k=hash(floor(grid));
 c+=smoothstep(.54,1.,t)*step(.989,k)*(1.-smoothstep(.01,.16,length(fract(grid)-.5)))*(.5+.13*sin(k*35.+time));
 return c;
}
// Receding barrel vaults share a vanishing point as the lens approaches each portal.
vec3 corridor(vec2 q){
 vec2 p=(q-vec2(.52,.56))*vec2(ratio,1.);
 vec3 col=vec3(.025,.039,.067);
 for(int i=0;i<5;i++){
 float z=float(i)+1.-lens*.42;
 float r=1.14/z;
 vec2 d=p+mouse*.014/z;
 float arch=abs(length(vec2(d.x,max(0.,d.y)))-r);
 float edge=exp(-arch*85.);
 float pool=exp(-length(vec2(abs(d.x)-r,d.y+.05))*8.);
 col+=vec3(.16,.115,.079)*(edge*.48+pool*.61)/z;
 col+=vec3(.025,.036,.054)*exp(-arch*13.);
 }
 return col;
}
void main(){
 if(inside>.999){
 vec3 vault=corridor(v)+vec3(.66,.48,.26)*motes(v);
 float d=length((v-mouse*.5-.5)*vec2(ratio,1.));
 gl_FragColor=vec4(vault+torch*vec3(.104,.068,.038)*exp(-d*8.),1.);
 return;
 }
 vec2 q=vec2(v.x,1.-v.y);
 float t=night;
 bool mobile=ratio<.87;
 float h=mobile?min(.77,ratio*(1.13-.18*finale)):min(1.06,ratio*.67);
 h*=1.+.075*approach+.08*lens;
 vec2 centre=vec2(mobile?.50:.722,mobile?.44-.10*finale:.693);
 centre.x-=mobile?0.:.16*approach;
 vec2 uv=(q-centre)*vec2(ratio/(2450./1640.),1.)/h+vec2(.544,.583);
 uv+=mouse*.004;
 // Extend the garden at the edges instead of stretching the facade.
 uv.x=uv.x<.0?abs(uv.x)*.4:1.-abs(1.-uv.x);
 float water=smoothstep(.564,.605,uv.y);
 float wave=sin(uv.y*660.+time*1.9+sin(uv.x*25.))*sin(uv.y*244.-time*.6);
 uv.x+=water*(wave*.0028+mouse.x*.004);
 uv.y+=wave*.0015*water;
 vec3 base=texture2D(plate,vec2(uv.x,1.-uv.y)).rgb;
 float skyMask=smoothstep(.02,.135,base.b-base.r)*smoothstep(.17,.48,base.b);
 skyMask=max(skyMask,1.-smoothstep(-.02,.0,uv.y));
 skyMask*=1.-smoothstep(.38,.45,uv.y);
 if(abs(uv.x-.544)<.011&&uv.y>.04&&uv.y<.091)skyMask*=smoothstep(.05,.19,base.b-base.r);
 float lum=dot(base,vec3(.29,.58,.13));
 float dusk=smoothstep(.18,.74,t),lights=smoothstep(.39,.84,t);
 float stone=smoothstep(.23,.55,lum);
 vec3 sun=mix(vec3(1.13,.98,.79),vec3(1.16,.76,.63),smoothstep(.0,.3,t));
 vec3 ambient=mix(sun,vec3(.26,.34,.56),dusk);
 float wash=.4+.6*pow(abs(cos((uv.x-.545)*53.)),3.);
 vec3 lit=base*ambient;
 lit+=vec3(1.,.73,.4)*lights*stone*(.32+.45*wash)*smoothstep(.04,.42,uv.y);
 lit+=vec3(.12,.07,.026)*stone*(1.-dusk)*(1.-uv.x);
 float building=step(.29,uv.x)*step(uv.x,.80)*step(.30,uv.y)*step(uv.y,.447);
 lit+=building*lights*vec3(.95,.56,.21)*(1.-smoothstep(.09,.32,lum))*(.45+.55*step(.36,uv.y));
 vec3 atmosphere=sky(q,t);
 vec3 c=mix(lit,atmosphere,skyMask);
 c=mix(c,atmosphere,.11*exp(-12.*abs(uv.y-.43))*(1.-lights));
 // Preserve the original inverted silhouette and re-light its ripples.
 if(water>0.){
 vec3 reflected=base*ambient+sky(vec2(q.x,abs(2.*centre.y-q.y)),t)*(.17+.41*smoothstep(.03,.24,base.b-base.r));
 reflected+=vec3(.94,.66,.34)*lights*smoothstep(.08,.52,lum)*(.61+.17*wave);
 c=mix(c,reflected,water);
 }
 float dx=(fract((uv.x-.544)*12.+.5)-.5)/12.;
 float lamp=length(vec2(dx*1.49,uv.y-.514));
 float glint=length(vec2((dx+wave*.004)*1.49,(uv.y-.675)*.12));
 c+=lights*vec3(1.,.68,.31)*(exp(-lamp*94.)*.71+exp(-lamp*480.)+water*exp(-glint*108.)*(.31+.27*wave));
 float shade=mobile?1.-smoothstep(.39,.62,q.y):smoothstep(.28,.59,q.x);
 shade*=smoothstep(-.06,.2,q.y)*(1.-smoothstep(.77,1.04,q.y));
 c=mix(vec3(.028,.044,.078),c,.12+.88*shade);
 if(inside>0.){
   // Grow the opening from the central colonnade. The vault is visible beyond the threshold.
   vec2 door=(q-centre+vec2(0.,.146*h))*vec2(ratio,1.);
   float radius=mix(.018*h,ratio+.9,inside*inside);
   float dist=max(length(vec2(door.x,min(0.,door.y)))-radius,door.y-1.45*radius);
   float rim=exp(-abs(dist)*160.)*sin(inside*3.14159);
   float reveal=mix(inside,1.-smoothstep(-.018,.018,dist),.87);
   c=mix(c,corridor(v),reveal)+vec3(.76,.53,.27)*rim;
 }
 if(torch>0.){
 float beam=length((v-(mouse*.5+.5))*vec2(ratio,1.));
 c+=torch*vec3(.15,.10,.052)*exp(-beam*8.);
 }
 for(int i=0;i<12;i++){
 vec3 p=dust[i];float age=time-p.z;
 if(age>=.54)continue;
 float d=length((v-p.xy-vec2(0.,age*.028))*vec2(ratio,1.));
 c+=vec3(.85,.65,.41)*(1.-smoothstep(0.,.003,d))*(1.-smoothstep(0.,.54,age));
 }
 c+=lights*vec3(.085,.092,.12)*exp(-18.*abs(uv.y-.51))*.38;
 if(lights>0.) c+=lights*vec3(.38,.28,.19)*motes(v);
 gl_FragColor=vec4(c+(hash(gl_FragCoord.xy)-.5)*.017,1.);
}`;

export function VictoriaMemorialScene() {
  const [plate, clouds] = useTexture(["/memorial.webp", "/sky.webp"]);
  const material = useRef<T.ShaderMaterial>(null);
  const target = useMemo(() => new T.Vector2(), []);
  // Signal only after the textures have resolved and the first frame is drawn.
  useEffect(() => {
    const sky = document.querySelector<HTMLElement>(".sky");
    const frame = requestAnimationFrame(() => {
      if (sky) sky.dataset.ready = "true";
    });
    return () => {
      cancelAnimationFrame(frame);
      if (sky) delete sky.dataset.ready;
    };
  }, []);
  const smoothNight = useRef(0);
  const initialized = useRef(false);
  const uniforms = useMemo(
    () => ({
      plate: { value: plate },
      clouds: { value: clouds },
      ratio: {
        value:
          typeof window !== "undefined"
            ? window.innerWidth / Math.max(1, window.innerHeight)
            : 1.6,
      },
      night: { value: 0 },
      time: { value: 0 },
      lens: { value: 0 },
      torch: { value: 0 },
      approach: { value: 0 },
      inside: { value: 0 },
      finale: { value: 0 },
      mouse: { value: new T.Vector2() },
      dust: {
        value: Array.from({ length: 12 }, () => new T.Vector3(-1, -1, -1)),
      },
    }),
    [plate, clouds],
  );
  useEffect(() => {
    let i = 0,
      x = 0,
      y = 0;
    function move(e: PointerEvent) {
      target.set(
        (2 * e.clientX) / innerWidth - 1,
        1 - (2 * e.clientY) / innerHeight,
      );
      const u = material.current?.uniforms;
      if (u && Math.hypot(e.clientX - x, e.clientY - y) > 14) {
        x = e.clientX;
        y = e.clientY;
        u.dust.value[i++ % 12].set(
          x / innerWidth,
          1 - y / innerHeight,
          u.time.value,
        );
      }
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", move);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
    };
  }, [target]);
  useFrame(({ size, clock, camera }, dt) => {
    const root = document.documentElement,
      u = material.current!.uniforms;
    const final = T.MathUtils.smoothstep(environment.remaining, 0, innerHeight);
    const lens = environment.lens;
    const targetNight = environment.night;
    if (!initialized.current) {
      smoothNight.current = targetNight;
      initialized.current = true;
    } else {
      smoothNight.current = T.MathUtils.damp(
        smoothNight.current,
        targetNight,
        6.5,
        Math.min(dt, 0.05),
      );
    }
    u.finale.value = 1 - final;
    u.lens.value = lens;
    u.approach.value =
      (Number(root.style.getPropertyValue("--approach")) || 0) * final;
    u.inside.value =
      T.MathUtils.smoothstep(environment.scroll, 1.03, 1.85) * final;
    u.torch.value = +root.classList.contains("lit");
    u.night.value = Math.max(u.finale.value, smoothNight.current);
    u.ratio.value = size.width / Math.max(1, size.height);
    u.mouse.value.lerp(target, 1 - Math.exp(-5 * Math.min(dt, 0.05)));
    if (environment.scroll < 1) {
      projection.update(
        size.width,
        size.height,
        u.approach.value,
        lens,
        u.mouse.value.x,
        u.mouse.value.y,
      );
    }
    u.time.value = clock.elapsedTime;
    if (camera instanceof T.PerspectiveCamera && camera.fov !== 46 - lens * 7) {
      camera.fov = 46 - lens * 7;
      camera.updateProjectionMatrix();
    }
    camera.position.z = 5 - lens * 0.75;
  });
  return (
    <mesh frustumCulled={false} renderOrder={-2}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        uniforms={uniforms}
        ref={material}
        depthWrite={false}
        depthTest={false}
        vertexShader="varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}"
        fragmentShader={fragmentShader}
      />
    </mesh>
  );
}
