'use client';
import { useEffect, useRef } from 'react';
import { asset } from '@/lib/asset';

// Параллакс по карте глубины (Depth Anything V2) настоящего фото стены:
// подвесы впереди, неон и розетки за ними. Мышь на десктопе, прокрутка на телефоне.
const VS = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = p * .5 + .5; uv.y = 1. - uv.y; gl_Position = vec4(p, 0., 1.); }`;
const FS = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D img, dep; uniform vec2 off, scale, shift;
void main(){
  vec2 q = shift + uv * scale;            // object-fit: cover + object-position
  vec2 p = q;
  for (int i = 0; i < 5; i++) { float d = texture(dep, p).r; p = q + off * (d - .45); }
  o = texture(img, clamp(p, .001, .999));
}`;

export default function HeroDepth() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const host = cv.parentElement!;
    const imgEl = host.querySelector('img') as HTMLImageElement;
    const gl = cv.getContext('webgl2', { premultipliedAlpha: false, antialias: false });
    if (!gl || !imgEl) return;
    const sh = (t: number, src: string) => { const s = gl.createShader(t)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(pr, n);
    const tex = (unit: number, im: HTMLImageElement) => {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    };
    const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = src; });

    let raf = 0, alive = true, visible = true, ready = false;
    let iw = 1, ih = 1;
    const target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    const resize = () => {
      const r = host.getBoundingClientRect(); const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      gl.viewport(0, 0, cv.width, cv.height);
      // cover: та же математика, что у object-fit с object-position (из computed style картинки)
      const [px, py] = getComputedStyle(imgEl).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
      const ca = r.width / r.height, ia = iw / ih;
      let sx = 1, sy = 1; if (ca > ia) sy = ia / ca; else sx = ca / ia;
      gl.uniform2f(U('scale'), sx, sy); gl.uniform2f(U('shift'), (1 - sx) * (isNaN(px) ? 0.5 : px), (1 - sy) * (isNaN(py) ? 0.5 : py));
      draw();
    };
    const draw = () => { gl.uniform2f(U('off'), cur.x, cur.y); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const loop = () => {
      raf = 0;
      if (!alive || !visible) return;
      cur.x += (target.x - cur.x) * 0.07; cur.y += (target.y - cur.y) * 0.07;
      draw();
      if (Math.abs(target.x - cur.x) + Math.abs(target.y - cur.y) > 0.00005) raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf && ready) raf = requestAnimationFrame(loop); };
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width - 0.5) * -0.028;
      target.y = ((e.clientY - r.top) / r.height - 0.5) * -0.02;
      kick();
    };
    const onLeave = () => { target.x = 0; target.y = 0; kick(); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); });
    io.observe(host);
    let sio: IntersectionObserver | null = null;
    if (coarse) { // на телефоне глубина отвечает на прокрутку первого экрана
      const steps = Array.from({ length: 21 }, (_, i) => i / 20);
      sio = new IntersectionObserver(([e]) => { target.y = (1 - e.intersectionRatio) * 0.03; target.x = (1 - e.intersectionRatio) * -0.012; kick(); }, { threshold: steps });
      sio.observe(host);
    }

    Promise.all([load(imgEl.currentSrc || imgEl.src), load(asset('/images/hero/hero-wall-depth.webp'))]).then(([a, d]) => {
      if (!alive) return;
      iw = a.naturalWidth; ih = a.naturalHeight;
      tex(0, a); tex(1, d);
      gl.uniform1i(U('img'), 0); gl.uniform1i(U('dep'), 1);
      ready = true; resize();
      cv.dataset.ready = '1';
      if (!coarse) { host.addEventListener('pointermove', onMove); host.addEventListener('pointerleave', onLeave); }
    }).catch(() => {});
    const ro = new ResizeObserver(() => ready && resize()); ro.observe(host);
    return () => {
      alive = false; cancelAnimationFrame(raf); io.disconnect(); sio?.disconnect(); ro.disconnect();
      host.removeEventListener('pointermove', onMove); host.removeEventListener('pointerleave', onLeave);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, []);
  return <canvas ref={ref} aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, transition: 'opacity .8s' }} data-depth />;
}
