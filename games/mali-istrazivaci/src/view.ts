import * as T from "three";
import { createStage } from "#shared/engine/stage";
import { earth, markerCount, Expedition, locations, orbitTilt, radius, worlds, type World } from "./expedition";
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
  const moonEarth = planets[2]!.clone();
  moonEarth.scale.setScalar(1.26);
  const shadow = new T.Mesh(
    new T.CircleGeometry(1.35, 20),
    new T.MeshBasicMaterial({ color: 0x151227, opacity: 0.31, transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  car.add(shadow);
  scene.add(orbit, sky, ship, car, sun, ambient, moonEarth);
  let landscape: T.Group | undefined;
  const closeups = planets.map((body, i) => {
    const world = worlds[i]!;
    if (!world.orbit || world === earth) return;
    const copy = body.clone();
    copy.position.setScalar(0);
    copy.rotation.set(orbitTilt, 0, 0);
    copy.scale.setScalar(39 / world.radius);
    copy.visible = false;
    scene.add(copy);
    return copy;
  });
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
  const fromCamera = new T.Quaternion(),
    fromShip = new T.Quaternion(),
    inverse = new T.Quaternion();
  const fromOffset = new T.Vector3(),
    offset = new T.Vector3();
  let blend = 1;
  const cues = Array.from({ length: markerCount }, () => ({ x: 0, y: 0, edge: false, occluded: false }));
  function frame(dt: number, transition = 0) {
    const { up, forward, world, position } = trip;
    if (previous !== world) {
      if (world === earth || previous === earth) {
        fromCamera.copy(camera.quaternion);
        fromShip.copy(ship.quaternion);
        fromOffset.subVectors(camera.position, ship.position).applyQuaternion(inverse.copy(fromCamera).invert());
        blend = 0;
      } else blend = 1;
      if (landscape) {
        scene.remove(landscape);
        landscape.traverse((part) => {
          if (part instanceof T.Mesh) {
            part.geometry.dispose();
            part.material.dispose();
          }
        });
        landscape = undefined;
      }
      if (world && !world.orbit) {
        landscape = surface(world);
        scene.add(landscape);
      }
      closeups.forEach((body, i) => {
        if (body) body.visible = world === worlds[i];
      });
      scene.background = world ? new T.Color(world.sky) : null;
      scene.fog = world && !world.orbit ? new T.Fog(world.name === "Mjesec" ? 0x383965 : world.sky, 14, 55) : null;
      previous = world;
      bank = zoom = 0;
    }
    const moon = world?.name === "Mjesec";
    car.visible = !!world && !world.orbit;
    ship.visible = !car.visible;
    orbit.visible = trip.flying;
    moonEarth.visible = moon;
    sky.visible = !world || world.orbit || moon || world.name === "Merkur" || world.name === "Vesta";
    dome.visible = !sky.visible;
    if (dome.visible) {
      const mars = world?.name === "Mars";
      const venus = world?.name === "Venera";
      skyMaterial.uniforms.top!.value.set(mars ? 0xbd3c52 : venus ? 0xb7601b : 0x1686e9);
      skyMaterial.uniforms.base!.value.set(mars ? 0xffcd86 : venus ? 0xffdf83 : 0xd9fcff);
      dome.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP, up);
    }
    time += dt;
    const power = Math.abs(trip.speed) / trip.speedLimit;
    bank = T.MathUtils.damp(bank, reduced.matches ? 0 : trip.turn, 5, dt);
    zoom = T.MathUtils.damp(zoom, reduced.matches ? 0 : power, 3, dt);
    const tall = Math.max(0, 1 - camera.aspect);
    const approach = reduced.matches ? 0 : Math.sin(transition * Math.PI);
    camera.fov = 53 + tall * 40 + zoom * 7 - approach * 8;
    camera.updateProjectionMatrix();
    camera.up.copy(up);
    right.crossVectors(forward, up);
    sun.position.copy(up).multiplyScalar(5).addScaledVector(right, -4).addScaledVector(forward, -2);
    if (world && !world.orbit) {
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
      moonEarth.position.copy(eye).addScaledVector(up, -14).addScaledVector(forward, 155).addScaledVector(right, 72);
    } else {
      heading.copy(forward).applyAxisAngle(right, trip.elevation);
      ship.up.copy(up);
      if (world && world !== earth) ship.position.copy(up).multiplyScalar(radius);
      else ship.position.copy(position);
      if (!reduced.matches) ship.position.addScaledVector(up, Math.sin(time * 2.15) * 0.065);
      ship.lookAt(aim.copy(ship.position).sub(heading));
      ship.rotateZ(-bank * 0.54);
      jets.scale.z = 0.46 + power * 0.91 + (reduced.matches ? 0 : Math.sin(time * 35) * 0.055);
      if (world === earth) {
        drift(position, 0);
        const high = T.MathUtils.smoothstep(trip.altitude, 2, 16);
        eye
          .copy(position)
          .addScaledVector(up, 11.5 + high * 2 + tall * 2)
          .addScaledVector(forward, -3.2 - tall);
        aim
          .copy(position)
          .addScaledVector(forward, 3.2)
          .addScaledVector(up, -trip.altitude - 1);
      } else if (world) {
        eye
          .copy(ship.position)
          .addScaledVector(up, 8 + tall + approach * 6)
          .addScaledVector(forward, -10 - tall * 3);
        aim.copy(ship.position).addScaledVector(forward, 6).addScaledVector(up, -6.5);
      } else {
        drift(position, zoom);
        eye
          .copy(position)
          .addScaledVector(heading, -9.1 - tall * 5 - approach * 3)
          .addScaledVector(up, 2.56 + tall * 1.6);
        aim.copy(position).addScaledVector(heading, 15).addScaledVector(up, 1.12);
        for (const [index, body] of planets.entries()) {
          const planet = worlds[index]!;
          if (planet === earth) continue;
          body.rotation.y = (planet.orbit ? Math.PI : 0) + time * (planet.name === "Venera" ? -0.035 : 0.035);
        }
      }
    }
    camera.position.copy(eye).addScaledVector(right, -bank * 0.8);
    camera.lookAt(aim);
    // Blend in camera space so the rocket stays in frame even when crossing a pole.
    if (blend < 1) {
      blend = Math.min(1, blend + dt / (reduced.matches ? 0.35 : 1.15));
      const t = T.MathUtils.smoothstep(blend, 0, 1);
      offset.subVectors(camera.position, ship.position).applyQuaternion(inverse.copy(camera.quaternion).invert());
      camera.quaternion.slerp(fromCamera, 1 - t);
      ship.quaternion.slerp(fromShip, 1 - t);
      camera.position
        .copy(offset.lerp(fromOffset, 1 - t))
        .applyQuaternion(camera.quaternion)
        .add(ship.position);
    }
    camera.updateMatrixWorld();
    sky.position.copy(eye);
    dome.position.copy(eye);

    if (world === earth) offset.subVectors(camera.position, earth.center);
    for (const [index, cue] of cues.entries()) {
      cue.occluded = false;
      if (world) {
        if (index >= world.stops.length) break;
        const site = locations(world)[index]!;
        if (world === earth) {
          point.copy(site).multiplyScalar(earth.radius).add(earth.center);
          cue.occluded = site.dot(offset) < earth.radius;
        } else {
          point.copy(site).multiplyScalar(world.orbit ? radius - 8 : height(world, site) + (index === 0 ? 2 : 5));
          if (site.dot(up) < (world.orbit ? 0.5 : 0.87))
            point
              .projectOnPlane(up)
              .normalize()
              .multiplyScalar(20)
              .addScaledVector(up, radius + 3);
        }
      } else {
        if (index >= worlds.length) break;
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
