import * as T from "three";
import { createStage } from "#shared/engine/stage";
import { cruise, drive, Expedition, sites, worlds, type World } from "./expedition";
import { height, groundLevel, surface } from "./surface";
import { space } from "./space";
import { rocket, rover } from "./vehicles";

export function createView(root: HTMLElement, trip: Expedition) {
  const stage = createStage(root, Math.min(1.5, Math.sqrt(1500000 / (innerWidth * innerHeight))));
  const { scene, camera } = stage;
  const skyMaterial = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { top: { value: new T.Color() }, base: { value: new T.Color() } },
    vertexShader: `
    varying vec3 direction;
    void main(){
      direction=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    uniform vec3 top;
    uniform vec3 base;
    varying vec3 direction;
    void main(){
      vec3 d=normalize(direction);
      vec3 color=mix(base,top,smoothstep(-.3,.28,d.y));
      float a=atan(d.x,d.z);
      float ridge=.038*sin(a*12.)+.022*cos(a*31.)+.013*cos(a*54.);
      float ridge2=.032*sin(a*17.)+.032*cos(a*9.)+.012*sin(a*69.);
      float dist=length(d-normalize(vec3(-.51,-.08,-1.)));
      color+=vec3(1.,.84,.5)*(.21*exp(-7.*dist)+1.-smoothstep(.056,.059,dist));
      color=mix(color,mix(top,base,.65),1.-smoothstep(-.19,-.185,d.y-ridge));
      color=mix(color,mix(top,base,.42),1.-smoothstep(-.24,-.235,d.y-ridge2));
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`,
  });
  const dome = new T.Mesh(new T.SphereGeometry(350, 32, 16), skyMaterial);
  dome.renderOrder = -2;
  scene.add(dome);
  const { orbit, sky, planets, drift } = space();
  const { ship, jets } = rocket();
  const { car, wheels } = rover();
  const sun = new T.DirectionalLight(0xffedcf, 2.25);
  const ambient = new T.HemisphereLight(0xffffff, 0xadb9ff, 1.9);
  const earth = planets[2]!.clone();
  earth.scale.setScalar(1.26);
  const shadow = new T.Mesh(
    new T.CircleGeometry(1.35, 20),
    new T.MeshBasicMaterial({ color: 0x151227, opacity: 0.31, transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  car.add(shadow);
  scene.add(orbit, sky, ship, car, sun, ambient, earth);
  const landscapes = new Map<World, T.Group>();
  const aim = new T.Vector3(),
    eye = new T.Vector3(),
    heading = new T.Vector3(),
    right = new T.Vector3(),
    point = new T.Vector3();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let time = 0;
  let previous: World | undefined;
  let bank = 0;
  let zoom = 0;
  const cues = worlds.map(() => ({ x: 0, y: 0, edge: false }));
  function frame(dt: number, transition = 0) {
    const { up, forward, world, position } = trip;
    if (previous !== world) {
      if (previous) landscapes.get(previous)!.visible = false;
      if (world) {
        let ground = landscapes.get(world);
        if (!ground) {
          ground = surface(world);
          landscapes.set(world, ground);
          scene.add(ground);
        }
        ground.visible = true;
      }
      scene.background = world ? new T.Color(world.sky) : null;
      scene.fog = world ? new T.Fog(world.name === "Mjesec" ? 0x383965 : world.sky, 14, 55) : null;
      previous = world;
      bank = zoom = 0;
    }
    const moon = world?.name === "Mjesec";
    car.visible = !!world;
    orbit.visible = ship.visible = !world;
    earth.visible = moon;
    sky.visible = !world || moon;
    dome.visible = !sky.visible;
    if (dome.visible) {
      const mars = world?.name === "Mars";
      skyMaterial.uniforms.top!.value.set(mars ? 0xbd3c52 : 0x1686e9);
      skyMaterial.uniforms.base!.value.set(mars ? 0xffcd86 : 0xd9fcff);
      dome.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP, up);
    }
    time += dt;
    const power = Math.abs(trip.speed) / (world ? drive : cruise);
    bank = T.MathUtils.damp(bank, reduced.matches ? 0 : trip.turn, 5, dt);
    zoom = T.MathUtils.damp(zoom, reduced.matches ? 0 : power, 3, dt);
    const tall = Math.max(0, 1 - camera.aspect);
    const approach = reduced.matches ? 0 : Math.sin(transition * Math.PI);
    camera.fov = 53 + tall * 40 + zoom * 7 - approach * 8;
    camera.updateProjectionMatrix();
    camera.up.copy(up);
    right.crossVectors(forward, up);
    sun.position.copy(up).multiplyScalar(5).addScaledVector(right, -4).addScaledVector(forward, -2);
    if (world) {
      const h = groundLevel(world, up);
      car.position.copy(up).multiplyScalar(h + 0.07);
      car.up.copy(up);
      car.lookAt(aim.copy(car.position).sub(forward));
      const slope = groundLevel(world, point.copy(up).addScaledVector(forward, 0.023).normalize()) - h;
      const tilt = groundLevel(world, point.copy(up).addScaledVector(right, 0.023).normalize()) - h;
      car.rotateX(Math.atan(slope * 0.8));
      car.rotateZ(Math.atan(tilt * 0.8));
      car.rotateZ(-bank * 0.075);
      for (const wheel of wheels) wheel.rotation.x -= (trip.speed * dt) / 0.38;
      eye
        .copy(car.position)
        .addScaledVector(up, 5.65 + tall + approach * 12)
        .addScaledVector(forward, -7.85);
      aim.copy(car.position).addScaledVector(forward, 5.6).addScaledVector(up, 0.25);
      earth.position.copy(eye).addScaledVector(up, -14).addScaledVector(forward, 155).addScaledVector(right, 72);
    } else {
      drift(position, zoom);
      heading.copy(forward).applyAxisAngle(right, trip.elevation);
      ship.position.copy(position);
      if (!reduced.matches) ship.position.y += Math.sin(time * 2.15) * 0.065;
      ship.lookAt(aim.copy(ship.position).sub(heading));
      ship.rotateZ(-bank * 0.54);
      jets.scale.z = 0.46 + power * 0.91 + (reduced.matches ? 0 : Math.sin(time * 35) * 0.055);
      eye
        .copy(position)
        .addScaledVector(heading, -9.1 - tall * 5 - approach * 3)
        .addScaledVector(up, 2.56 + tall * 1.6);
      aim.copy(position).addScaledVector(heading, 15).addScaledVector(up, 1.12);
      for (const body of planets) body.rotation.y = time * 0.035;
    }
    camera.position.copy(eye).addScaledVector(right, -bank * 0.8);
    camera.lookAt(aim);
    camera.updateMatrixWorld();
    sky.position.copy(eye);
    dome.position.copy(eye);

    for (const [index, cue] of cues.entries()) {
      if (world) {
        const site = sites[index]!;
        point.copy(site).multiplyScalar(height(world, site) + [2, 5, 5][index]!);
        if (site.dot(up) < 0.87) {
          point.projectOnPlane(up).normalize().multiplyScalar(20).add(car.position).addScaledVector(up, 3);
        }
      } else {
        const body = worlds[index]!;
        point.copy(body.center);
        point.y -= body.radius * 1.06;
      }
      point.applyMatrix4(camera.matrixWorldInverse);
      const behind = point.z >= -0.1;
      if (behind) point.set(point.x > 0 ? 2 : -2, 0, -0.5);
      point.applyMatrix4(camera.projectionMatrix);
      cue.edge = behind || Math.abs(point.x) > 0.93 || Math.abs(point.y) > 0.88;
      cue.x = point.x;
      cue.y = point.y;
    }
  }
  function hit(x: number, y: number) {
    const ray = new T.Raycaster();
    ray.setFromCamera(new T.Vector2((2 * x) / root.clientWidth - 1, 1 - (2 * y) / root.clientHeight), camera);
    const match = ray.intersectObjects(planets, false)[0];
    return planets.findIndex((p) => p === match?.object);
  }
  return { stage, frame, cues, hit };
}
