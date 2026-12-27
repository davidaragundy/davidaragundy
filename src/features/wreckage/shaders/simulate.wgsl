// One particle per headline pixel: thrown by the shockwave, dropped on the post
// cards, then pulled into the next headline.
struct Particle {
  position: vec2f,
  velocity: vec2f,
  target_position: vec2f,
  from_alpha: f32,
  to_alpha: f32,
}

struct Wreck {
  size: vec2f,
  origin: vec2f,
  floor_a: vec4f,
  floor_b: vec4f,
  time: f32,
  delta: f32,
  count: f32,
  rebuild_at: f32,
}

@group(0) @binding(0) var<uniform> wreck: Wreck;
@group(0) @binding(1) var<storage, read_write> particles: array<Particle>;

fn random(seed: u32, salt: u32) -> f32 {
  var x = seed * 747796405u + salt * 2891336453u + 1u;
  x = ((x >> ((x >> 28u) + 4u)) ^ x) * 277803737u;
  return f32((x >> 22u) ^ x) / 4294967295.0;
}

// Height of the rubble at x, so debris heaps up instead of forming a flat line.
fn rubble(x: f32) -> f32 {
  return 17.0 + 7.0 * sin(x * 0.021) + 5.0 * sin(x * 0.057 + 1.7) + 4.0 * sin(x * 0.19);
}

fn land(particle: ptr<function, Particle>, before: f32, floor_box: vec4f, seed: u32) {
  let x = (*particle).position.x;
  if (x < floor_box.x || x > floor_box.y) { return; }
  let lift = random(seed, 5u);
  let top = floor_box.z - rubble(x) * lift * lift * lift;
  if (before <= floor_box.z && (*particle).position.y > top) {
    (*particle).position.y = top;
    (*particle).velocity.y *= -0.42 * random(seed, 6u);
    (*particle).velocity.x *= 0.55;
  }
}

@compute @workgroup_size(64)
fn cs_main(@builtin(global_invocation_id) id: vec3u) {
  let index = id.x;
  if (index >= u32(wreck.count)) { return; }

  var particle = particles[index];
  let dt = wreck.delta;
  let away = particle.position - wreck.origin;
  let distance = length(away);

  // The blast travels, so letters nearest the word go first.
  let hit_at = distance / 900.0;
  let untouched = all(particle.velocity == vec2f(0.0));
  if (untouched && wreck.time < hit_at) { return; }
  if (untouched && wreck.time < 1.2) {
    // Mostly up, spread both ways: a pure radial blast would clear the page.
    let force = exp(-distance / 1100.0);
    let sideways = away.x / max(distance, 1.0) * 60.0;
    particle.velocity = vec2f(
      sideways + (random(index, 1u) - 0.34) * 760.0,
      -130.0 - 330.0 * random(index, 2u),
    ) * force;
  }

  // The new headline prints from left to right.
  let queue = particle.target_position.x / wreck.size.x * 0.7;
  let start = wreck.rebuild_at + queue + random(index, 3u) * 0.35;
  if (wreck.time > start) {
    let age = wreck.time - start;
    let pull = 70.0 * smoothstep(0.0, 0.5, age);
    let offset = particle.target_position - particle.position;
    let swirl = vec2f(-offset.y, offset.x) * 5.0 * exp(-age * 3.0);
    particle.velocity += (offset * pull + swirl - particle.velocity * 15.0) * dt;
    particle.position += particle.velocity * dt;
    let settle = smoothstep(1.0, 1.5, age);
    particle.position = mix(particle.position, particle.target_position, settle);
  } else {
    let before = particle.position.y;
    particle.velocity.y += 1150.0 * dt;
    particle.velocity *= 1.0 - 0.35 * dt;
    particle.position += particle.velocity * dt;
    land(&particle, before, wreck.floor_a, index);
    land(&particle, before, wreck.floor_b, index);
    if (particle.position.x < 0.0 || particle.position.x > wreck.size.x) {
      particle.velocity.x *= -0.5;
      particle.position.x = clamp(particle.position.x, 0.0, wreck.size.x);
    }
    // Whatever misses the cards waits just below the canvas.
    particle.position.y = min(particle.position.y, wreck.size.y + 40.0);
  }

  particles[index] = particle;
}
