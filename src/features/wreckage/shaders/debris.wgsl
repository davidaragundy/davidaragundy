struct Particle {
  position: vec2f,
  velocity: vec2f,
  target_position: vec2f,
  from_alpha: f32,
  to_alpha: f32,
}

struct Debris {
  size: vec2f,
  grain: f32,
  opacity: f32,
  rebuilt: f32,
}

@group(0) @binding(0) var<uniform> debris: Debris;
@group(0) @binding(1) var<storage, read> particles: array<Particle>;

struct Varyings {
  @builtin(position) position: vec4f,
  @location(0) @interpolate(flat) alpha: f32,
}

@vertex
fn vs_main(
  @builtin(vertex_index) vertex: u32,
  @builtin(instance_index) instance: u32,
) -> Varyings {
  let particle = particles[instance];
  let corner = vec2f(f32(vertex & 1u), f32((vertex >> 1u) & 1u));
  let ndc = (particle.position + corner * debris.grain) / debris.size * 2.0 - 1.0;

  var out: Varyings;
  out.position = vec4f(ndc.x, -ndc.y, 0.0, 1.0);
  out.alpha = mix(particle.from_alpha, particle.to_alpha, debris.rebuilt) * debris.opacity;
  // What misses the cards fades out before the canvas ends.
  out.alpha *= 1.0 - smoothstep(debris.size.y - 90.0, debris.size.y - 10.0, particle.position.y);
  return out;
}

@fragment
fn fs_main(in: Varyings) -> @location(0) vec4f {
  // Matches --foreground, premultiplied.
  return vec4f(vec3f(0.929) * in.alpha, in.alpha);
}
