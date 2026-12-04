// Draw a live field for each topic. During a handoff both fields keep moving.
export function createRenderer(canvas, fragment) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
  if (!gl) return null;
  const program = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, 'attribute vec2 pos; varying vec2 vUv; void main(){ vUv=pos*.5+.5; gl_Position=vec4(pos,0.,1.); }');
  attach(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(program, 'pos');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  const uniform = Object.fromEntries(
    ['uTime','uFrame','uBass','uGlow','uGeometry','uForm','uFinish','uRamp[0]','uTravel']
      .map(name => [name, gl.getUniformLocation(program, name)])
  );
  const ramps = new WeakMap();
  function field(look, pulse, dx, dy, progress, sweep) {
    if (!ramps.has(look)) {
      ramps.set(look, new Float32Array(look.colors.flatMap(hex =>
        [1,3,5].map(start => parseInt(hex.slice(start,start+2),16) / 255))));
    }
    gl.uniform3fv(uniform['uRamp[0]'], ramps.get(look));
    gl.uniform1i(uniform.uGeometry, look.shape);
    gl.uniform1f(uniform.uGlow, look.glow);
    gl.uniform1f(uniform.uBass, pulse * look.response * .2);
    gl.uniform4f(uniform.uForm, look.bands, look.reach, look.warp, look.blur);
    gl.uniform3f(uniform.uFinish, look.angle * Math.PI / 180, look.grain, look.speed);
    gl.uniform4f(uniform.uTravel, dx, dy, progress, sweep);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const resize = new ResizeObserver(() => {
    const scale = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
  });
  resize.observe(canvas);
  return (seconds, look, pulse, transition) => {
    gl.uniform1f(uniform.uTime, seconds);
    gl.uniform1f(uniform.uFrame, Math.floor(seconds * 60) % 97);
    if (!transition) return field(look, pulse, 0, 0, 0, 0);
    const { previous, t, direction } = transition;
    const p = t * t * (3 - 2 * t);
    field(previous, pulse, 0, -.55 * direction * p, p, -.28);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    field(look, pulse, -.22 * direction * (1-p), .36 * direction * (1-p), p, direction > 0 ? 3 : 2);
    gl.disable(gl.BLEND);
  };
}
