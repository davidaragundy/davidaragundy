// Halftone dots drifting behind the hero. One small quad per dot: noise runs in
// the vertex stage, so the empty space between dots costs nothing to shade.
struct Field {
  size: vec2f,
  origin: vec2f,
  pointer: vec3f,
  time: f32,
  blast: f32,
  cell: f32,
  floor_y: f32,
}

@group(0) @binding(0) var<uniform> field: Field;

struct Varyings {
  @builtin(position) position: vec4f,
  @location(0) offset: vec2f,
  @location(1) @interpolate(flat) radius: f32,
  @location(2) @interpolate(flat) alpha: f32,
}

fn hash(p: vec2f) -> f32 {
  var q = fract(vec3f(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

fn noise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2f(1.0, 0.0)), u.x),
    mix(hash(i + vec2f(0.0, 1.0)), hash(i + vec2f(1.0, 1.0)), u.x),
    u.y,
  );
}

@vertex
fn vs_main(
  @builtin(vertex_index) vertex: u32,
  @builtin(instance_index) instance: u32,
) -> Varyings {
  let columns = u32(ceil(field.size.x / field.cell));
  let slot = vec2f(f32(instance % columns), f32(instance / columns));
  var center = (slot + 0.5) * field.cell;

  // Domain-warped noise gives slow, smoke-like shapes.
  let p = center * 0.0042;
  let t = field.time * 0.06;
  let warp = vec2f(noise(p + vec2f(t, 3.1)), noise(p + vec2f(7.7, -t)));
  let smoke = noise(p * 1.6 + warp * 2.6 + vec2f(-t, t * 0.7));
  var light = smoothstep(0.42, 0.86, smoke);

  // Stay out of the way of the copy, then fade out before the posts.
  let across = center.x / field.size.x;
  light *= mix(0.22, 1.0, smoothstep(0.38, 0.8, across));
  // On narrow screens the copy spans the full width, so stay dimmer everywhere.
  light *= mix(0.4, 1.0, smoothstep(520.0, 1000.0, field.size.x));

  let to_pointer = center - field.pointer.xy;
  let near = exp(-dot(to_pointer, to_pointer) / 13000.0) * field.pointer.z;
  light += near * 0.55;
  center += normalize(to_pointer + 0.001) * near * 7.0;

  if (field.blast >= 0.0) {
    let away = center - field.origin;
    let front = length(away) - field.blast * 900.0;
    let ring = exp(-front * front / 3600.0) * exp(-field.blast * 1.6);
    light += ring * 1.3;
    center += normalize(away + 0.001) * ring * 22.0;
  }

  // The sticky header is opaque; ease in below it instead of being cut off.
  light *= smoothstep(56.0, 150.0, center.y);
  light *= 1.0 - smoothstep(0.45, 0.95, center.y / field.floor_y);

  let radius = 0.45 + clamp(light, 0.0, 1.2) * 1.7;
  // Push invisible dots off-screen instead of shading them.
  let visible = select(0.0, 1.0, light > 0.015);
  let corner = vec2f(f32(vertex & 1u), f32((vertex >> 1u) & 1u)) * 2.0 - 1.0;
  let offset = corner * (radius + 1.0) * visible;
  let ndc = (center + offset) / field.size * 2.0 - 1.0;

  var out: Varyings;
  out.position = vec4f(ndc.x, -ndc.y, 0.0, 1.0);
  out.offset = offset;
  out.radius = radius;
  out.alpha = clamp(light, 0.0, 1.0) * 0.42;
  return out;
}

@fragment
fn fs_main(in: Varyings) -> @location(0) vec4f {
  let coverage = 1.0 - smoothstep(-0.5, 0.5, length(in.offset) - in.radius);
  return vec4f(in.alpha * coverage);
}
