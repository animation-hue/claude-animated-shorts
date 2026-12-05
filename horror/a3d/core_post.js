// ---------- post (DOF + bloom-ish + grade) ----------
const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType }); rt.depthTexture = new THREE.DepthTexture(W, H); rt.depthTexture.type = THREE.UnsignedIntType;
const post = new THREE.ShaderMaterial({
  uniforms: { tC: { value: rt.texture }, tD: { value: rt.depthTexture }, res: { value: new THREE.Vector2(W, H) }, near: { value: camera.near }, far: { value: camera.far }, focus: { value: 4 }, aperture: { value: 1 }, maxR: { value: 20 }, time: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `precision highp float; varying vec2 vUv; uniform sampler2D tC,tD; uniform vec2 res; uniform float near,far,focus,aperture,maxR,time;
    float lin(float d){ float z=d*2.-1.; return 2.*near*far/(far+near-z*(far-near)); }
    float cocAt(vec2 uv){ float z=lin(texture2D(tD,uv).x); return clamp(aperture*abs(z-focus)/z*focus,0.,maxR); }
    vec3 toS(vec3 c){ return pow(max(c,0.),vec3(1./2.2)); }
    void main(){
      float c0=cocAt(vUv); vec3 acc=texture2D(tC,vUv).rgb; float wsum=1.; vec3 glow=vec3(0.);
      const int N=36; float ga=2.39996323;
      for(int i=0;i<N;i++){ float fi=float(i); float r=sqrt((fi+.5)/float(N)); float a=fi*ga; vec2 o=vec2(cos(a),sin(a))*r*maxR;
        vec2 uv=vUv+o/res; float ci=cocAt(uv); float dist=length(o);
        float w=smoothstep(dist-1.5,dist+1.5,max(ci,c0*0.0+ci)); w*= smoothstep(0.,1.5,max(ci,c0)); if(ci<dist*0.999 && c0<dist) w=0.;
        vec3 s=texture2D(tC,uv).rgb; float l=dot(s,vec3(.3,.59,.11)); float bw=1.+pow(l,4.)*2.5; acc+=s*w*bw; wsum+=w*bw; }
      vec3 col=acc/wsum;
      // glow from bright lights
      for(int i=0;i<12;i++){ float a=float(i)*.5236; vec2 o=vec2(cos(a),sin(a))*14./res; vec3 s=texture2D(tC,vUv+o).rgb; glow+=max(s-1.05,0.); o*=2.4; s=texture2D(tC,vUv+o).rgb; glow+=max(s-1.05,0.)*.6; }
      col+=glow*0.07;
      col=toS(col);
      float lum=dot(col,vec3(.3,.59,.11));
      col=(col-.5)*1.14+.5; col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.22);
      col*=mix(vec3(.84,.86,1.12),vec3(1.1,1.02,.9),smoothstep(.12,.7,lum));
      vec2 q=vUv-.5; col*=1.-dot(q,q)*1.25;
      gl_FragColor=vec4(clamp(col,0.,1.),1.); }`, depthTest: false, depthWrite: false,
});
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post); const pscene = new THREE.Scene(); pscene.add(quad); const pcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
