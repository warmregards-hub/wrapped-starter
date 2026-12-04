#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform float uTime, uFrame, uBass, uGlow;
uniform int uGeometry;
uniform vec4 uForm;
uniform vec3 uFinish, uRamp[6];
uniform vec4 uTravel; // xy displacement, z progress, w incoming sweep or negative outgoing ring spread

float glowSpill(float heat, float amount) {
  return (sqrt(heat) - heat) * amount * .55;
}

float noise(vec2 cell, float frame) {
  vec3 p = fract(vec3(cell.xyx) * .1031 + frame * .037);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z) - .5;
}

float contours(float distance, float offset) {
  float interval = mix(.24, .108, uForm.x);
  float line = (distance - offset) / interval;
  float ring = floor(line + .5);
  float edge = mix(.32, .55, uForm.w);
  float distanceToCrest = abs(line - ring);
  float crest = 1. - smoothstep(.015, edge, distanceToCrest);
  float spill = (1. - smoothstep(.04, .5, distanceToCrest)) * uGlow * .48;
  crest += spill * (1. - crest);
  return crest * smoothstep(-.7, -.18, line) * (1. - smoothstep(.6, 3.4, ring));
}

vec3 palette(float value) {
  vec3 color = mix(uRamp[0], uRamp[1], smoothstep(.04, .26, value));
  color = mix(color, uRamp[2], smoothstep(.19, .43, value));
  color = mix(color, uRamp[3], smoothstep(.37, .61, value));
  color = mix(color, uRamp[4], smoothstep(.54, .80, value));
  return mix(color, uRamp[5], smoothstep(.74, 1., value));
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy);
  float grit = noise(cell, uFrame);
  vec2 screen = vec2(vUv.x, 1. - vUv.y);
  float coverage = 1.;
  if (uTravel.w > .5) {
    float front;
    if (uTravel.w < 1.5) front = .82 * screen.x + .18 * (1. - screen.y);
    else if (uTravel.w < 2.5) front = .35 * (1. - screen.x) + .65 * screen.y;
    else if (uTravel.w < 3.5) front = .26 * screen.x + .74 * (1. - screen.y);
    else if (uTravel.w < 4.5) front = screen.y;
    else front = 1. - abs(screen.x + screen.y - 1.);
    float arc = .08 * sin(3.14159 * screen.x) * sin(3.14159 * screen.y);
    coverage = smoothstep(-.12, .12, mix(-.2, 1.2, uTravel.z) - front - arc);
    if (coverage == 0.) discard;
  }
  vec2 uv = screen - uTravel.xy;
  vec2 p = uv - .5;
  float angle = uFinish.x;
  p = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * p + .5;
  p += vec2(noise(cell + 37., uFrame), grit) * .0026 * (.7 + uFinish.y * .6);
  float phase = mod(uTime * .785398 * uFinish.z * 2., 6.283185);
  float sway = sin(phase);
  float wobble = cos(phase * 2.);
  float reach = uForm.y;
  float warp = uForm.z;
  float kick = uBass * .095;
  vec2 q = p + vec2(sin(p.y * 9. + phase), cos(p.x * 8. - phase)) * warp * .046;
  float heat;

  if (uGeometry <= 2) {
    vec2 top = vec2(.54 + .08 * sway, -.13);
    vec2 bottom = vec2(.48 - .10 * sway, 1.14);
    vec2 aspect = vec2(.83, 1.7);
    if (uGeometry == 0) {
      top.x -= .16; bottom.x += .12; aspect.x = 1.24;
    } else if (uGeometry == 2) {
      top = vec2(-.21 + .04 * sway, -.065);
      bottom = vec2(1.17 + .04 * wobble, 1.045);
    }
    float spread = max(-uTravel.w, 0.) * uTravel.z;
    top.y -= spread;
    bottom.y += spread;
    if (uTravel.w > 4.5) {
      vec2 offset = vec2(.24, .20) * (1. - uTravel.z);
      top -= offset;
      bottom += offset;
    }
    float rim = .23 + reach * .25 + kick;
    float first = contours(length((q - top) * aspect), rim);
    float second = contours(length((q - bottom) * aspect), rim * .91 + kick);
    heat = max(first, second * .89);
  } else if (uGeometry == 3) {
    float center = .19 + .075 * sin(q.x * 5. + phase) * warp + .04 * wobble;
    heat = max(contours(abs(q.y - center) * 2.9, .03 + kick),
               .86 * contours(abs(q.y - .84 + .045 * sway) * 3.1, .06 + kick));
  } else if (uGeometry == 4) {
    vec2 spot = vec2(.78 + .09 * sway, .10 + .05 * wobble);
    float rim = .12 + reach * .16 + kick;
    heat = contours(length((q - spot) * vec2(1.1, 1.7)), rim);
  } else if (uGeometry == 5) {
    float edge = q.x + .20 * sin(q.y * 7.4 + phase) * warp + .08 * sway;
    float brim = 1. - smoothstep(.02, .23 + .17 * reach, edge - kick);
    heat = brim * (.66 + .24 * cos(q.y * 8. + phase));
  } else if (uGeometry == 6) {
    float bow = .12 + q.x * q.x * .15 + .037 * sway;
    float height = q.y - bow;
    heat = contours(abs(height) * 2.45, .016 + .11 * reach + kick);
    heat *= 1. - smoothstep(.43, .62, q.y);
  } else if (uGeometry == 7) {
    float shore = .93 - .09 * reach - .047 * cos(q.x * 6.9 + phase);
    heat = contours(abs(q.y - shore) * 4.1, .016 + kick);
    heat *= smoothstep(.62, .86, q.y);
  } else if (uGeometry == 8) {
    float glow = q.y + .065 * cos(q.x * (3.2 + warp) + phase) + .04 * sway - kick;
    heat = 1. - smoothstep(.04, .34 + .32 * reach, glow);
  } else {
    vec2 curl = (q - vec2(.52 + .17 * sway, .68 - .07 * wobble)) * vec2(1.12, 1.84);
    float radius = length(curl);
    float bend = .105 * sin(atan(curl.y, curl.x) * 2. + radius * 3. + phase) * warp;
    heat = contours(radius + bend, .11 + reach * .09 + kick);
  }

  float center = 1. - smoothstep(.045, .26, abs(uv.y - .50));
  heat *= 1. - center * (uGeometry == 5 ? .39 : .78);
  heat = clamp(heat + kick * heat * 2.4, 0., 1.);
  vec3 color = palette(heat);
  color += mix(uRamp[1], uRamp[3], .37) * glowSpill(heat, uGlow);
  float speckle = smoothstep(.24, 1., grit + .5);
  float brightness = max(color.r, max(color.g, color.b));
  color *= 1. - speckle * uFinish.y * mix(.86, .31, smoothstep(.10, .75, brightness));
  gl_FragColor = vec4(color, coverage);
}
