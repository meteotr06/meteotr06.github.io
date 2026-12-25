

const VS = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D cim, sol, sag; uniform vec4 ek, kam, ac; uniform vec4 dk; uniform vec3 zemin; uniform float yan; out vec4 r;
/* ek: W, H, dpr, F · kam: x, cyc, YUK, DW · ac: SN, CS, solA, çim eni (m) · dk: satirV = dk.x + dk.y * d (0–1), son satır, - */
void main() {
  vec2 s = vec2(gl_FragCoord.x, ek.y * ek.z - gl_FragCoord.y) / ek.z; float t = (ek.y * .5 - s.y) / ek.w, den = ac.x - t * ac.y; r = vec4(zemin, 1.);
  float z = kam.z / max(den, .02), y = kam.y + z * (t * ac.x + ac.y), X = (s.x - ek.x * .5) * z / ek.w + kam.x, v = dk.x + dk.y * y, u = (X - ac.z) / ac.w;
  float ys = clamp((kam.w + 8. - y) / (kam.w + 18.), 0., .999), a = (X - (ac.z - 23.)) / 19., b = (X - (ac.z + ac.w + 4.)) / 19.;
  vec4 c = texture(cim, vec2(u, v)), p = texture(sol, vec2(a, ys)), q = texture(sag, vec2(b, ys)); /* türevler tutarlı olsun diye hepsi koşulsuz okunur */
  if (den <= .02 || v < 0.) return;
  if (u >= 0. && u <= 1.) { if (v <= dk.z) r = vec4(c.rgb, 1.); } else if (yan > .5 && a >= 0. && a <= 1.) r = vec4(mix(zemin, p.rgb, p.a), 1.); else if (yan > .5 && b >= 0. && b <= 1.) r = vec4(mix(zemin, q.rgb, q.a), 1.);
}`;
let D = null;  
const kur = () => {
  try {
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false }); if (!gl) return (D = false);
    const sh = (t, k) => { const s = gl.createShader(t); gl.shaderSource(s, k); gl.compileShader(s); return s; }, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('saha zemini: ' + gl.getProgramInfoLog(p)); return (D = false); }
    gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray()); const y = {}; for (const a of ['cim', 'sol', 'sag', 'ek', 'kam', 'ac', 'dk', 'zemin', 'yan']) y[a] = gl.getUniformLocation(p, a);
    ['cim', 'sol', 'sag'].forEach((a, i) => { gl.uniform1i(y[a], i); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); });
    cv.addEventListener('webglcontextlost', () => { D = false; });  
    return (D = { cv, gl, y, yuk: [null, null, null], af: gl.getExtension('EXT_texture_filter_anisotropic'), enc: gl.getParameter(gl.MAX_TEXTURE_SIZE) });
  } catch { return (D = false); }
};
const yukle = (i, im) => {
  const { gl, af } = D; if (!im || D.yuk[i] === im) return !!im; if (im.width > D.enc || im.height > D.enc) return false; gl.activeTexture(gl.TEXTURE0 + i); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
  for (const a of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, a, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D);
  if (af) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); D.yuk[i] = im; return true;
};
 
export function zeminGl({ W, H, dpr, F, kx, cyc, yuk, DW, SN, CS, sa, en, v0, v1, son, cim, yan, zemin }) {
  if (D === null) kur(); if (!D || D.gl.isContextLost()) return null; const { cv, gl, y } = D, w = Math.round(W * dpr), h = Math.round(H * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } if (!yukle(0, cim)) return null; const yv = !!yan && yukle(1, yan[0]) && yukle(2, yan[1]);
  gl.viewport(0, 0, w, h); gl.uniform4f(y.ek, W, H, dpr, F); gl.uniform4f(y.kam, kx, cyc, yuk, DW); gl.uniform4f(y.ac, SN, CS, sa, en); gl.uniform4f(y.dk, v0, v1, son, 0); gl.uniform3f(y.zemin, ...zemin); gl.uniform1f(y.yan, yv ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv;
}
