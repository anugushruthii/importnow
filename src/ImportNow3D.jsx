import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { posts } from "./posts.js";
import { Post, PostCard, PostDefs, POST_CSS } from "./Post.jsx";

/* ---------- constants & data ---------- */
const WA = "919989724320";
const EARTH = "https://unpkg.com/three-globe@2.31.0/example/img/earth-blue-marble.jpg";
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

const ICONS = {
  phone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z",
  insta: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z M16 11.4a4 4 0 1 1-7.9 1.2 4 4 0 0 1 7.9-1.2z M17.5 6.5h.01",
  pin: "M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  check: "M20 6 9 17l-5-5",
  sofa: "M4 11V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3 M2 13a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v5H2z M5 18v2 M19 18v2",
  mobile: "M7 2h10v20H7z M11 18h2",
  scooter: "M5 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M8 17h6l3-9h-3 M17 8l2 5",
  bulb: "M9 18h6 M10 21h4 M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z",
  cart: "M3 4h2l2.5 11h10L20 7H6 M9 20h.01 M17 20h.01",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2",
  box: "M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10",
  doc: "M6 2h9l5 5v15H6z M14 2v6h6 M9 13h8 M9 17h8",
  cont: "M2 7h20v11H2z M6 7v11 M10 7v11 M14 7v11 M18 7v11",
  wa: "M20 12a8 8 0 0 1-11.9 7L4 20l1.1-4A8 8 0 1 1 20 12z M9 9c0 3 3 6 6 6l1-1.5-2-1-1 .8c-1-.4-2-1.400-2.400-2.400l.8-1-1-2z",
};
const Ic = ({ n, s = 22, c = "currentColor", w = 1.8, style }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" style={style}><path d={ICONS[n]} /></svg>
);

const Logo = ({ light }) => (
  <a href="#top" className="logo" style={{ color: light ? "#fff" : "#0b0b0f" }}>
    IMP
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8.2 3.1A9.5 9.5 0 1 0 15.8 3.1" fill="none" stroke="currentColor" strokeWidth="4.6" />
      <path d="M12 1.5v10.2M7.6 8l4.4 4.6L16.4 8" fill="none" stroke="currentColor" strokeWidth="4.2" />
    </svg>
    RTNOW
  </a>
);
const lanes = ["Yiwu → Adilabad", "Foshan → Hyderabad", "Shenzhen → Siddipet", "Guangzhou → Chennai", "Shanghai → Nhava Sheva", "Guzhen → Vizag", "Ningbo → Mumbai"];
const services = [
  ["cart", "Product sourcing", "We find verified manufacturers across Yiwu, Guangzhou, Shenzhen and Foshan, and negotiate prices on your behalf."],
  ["check", "Factory inspection", "Our team visits the factory in person. We check licences, samples and production capacity before you pay."],
  ["doc", "Quality control", "Pre-shipment checks with photo and video reports, done before the container is sealed."],
  ["cont", "Shipping & logistics", "Full-container and shared-container sea freight from Chinese ports, plus air cargo for urgent orders."],
  ["box", "Customs clearance", "Documentation, duties, GST and clearance at Indian ports. No surprises when the ship lands."],
  ["pin", "Doorstep delivery", "From the port straight to your shop, warehouse, villa or site, with the container unloaded on location."],
];
const steps = [
  ["Source the right factory", "Tell us the product. We shortlist verified manufacturers and get you real prices, not middleman quotes."],
  ["Inspect & approve samples", "Our team visits the factory and checks samples. You approve over video call."],
  ["Quality check & loading", "Every carton is checked and counted. Then the cranes load your container onto the ship."],
  ["Ocean freight", "Your container sails from Shanghai to India, and we track it the whole way."],
  ["Customs clearance", "Duties, GST and paperwork are handled at the Indian port, so the container is released quickly."],
  ["Delivered to your door", "The container is unloaded and trucked to your shop, warehouse or site."],
];
const DAYS = [1, 3, 7, 11, 32, 38];
const cats = [
  ["sofa", "Foshan hub", "Furniture & interiors", ["Complete home and villa furniture", "Office desks and executive chairs", "Banquet hall and hotel fit-outs"], "Height-adjustable desk from ₹45,000 · MOQ 1"],
  ["mobile", "Shenzhen hub", "Electronics & tech", ["LED screens and digital signage", "Mobile accessories in bulk", "Power bank rental kiosks"], "Business ideas India doesn't have yet"],
  ["scooter", "Guangzhou hub", "EV & automotive", ["Electric scooters as kits for assembly in India", "Battery cells sourced separately", "Car LED lights with your own brand"], "Car LED private label · MOQ 500"],
  ["bulb", "Guzhen hub", "Lighting", ["Decorative and architectural lighting", "Commercial LED fixtures", "Custom designs for projects"], "Direct from the lighting capital of China"],
  ["cart", "Yiwu hub", "Supermarket & general goods", ["Complete store stock in one container", "Home, kitchen, toys and gifts", "Choose products over video call"], "World's largest small-goods market"],
  ["gear", "Pan-China", "Machinery & automation", ["Production and packaging machines", "Smart vending and robotic kiosks", "Spares and after-sales support"], "Tell us the machine, we find the factory"],
];
const projects = [
  ["sofa", "Foshan → Villa", "Complete villa furniture", "Sofas, dining sets, office furniture and pergolas, all in one container delivered to a luxury villa.", ["Full container", "Door delivery"]],
  ["cart", "Yiwu → Adilabad", "Sagar Supermarket", "Complete supermarket stock sourced from Yiwu over video calls and delivered to the client's warehouse.", ["Retail", "Video sourcing"]],
  ["sofa", "China → Convention", "Sreeman Convention Centre", "Cots, beds, dining sets and office furniture for a convention venue, with better finish for the same budget.", ["Hospitality", "Bulk order"]],
  ["mobile", "China → Hyderabad", "Smart office desks", "Motorised height-adjustable L-shaped desks, imported even as a single piece.", ["MOQ 1", "~30 days"]],
];
const quotes = [
  ["S", "Sai", "Ad-tech startup · Siddipet", "I came to source LED screens and electronics. The Guangzhou and Shenzhen markets were easy to navigate, and hotels, food and travel were all taken care of."],
  ["M", "Mahender Reddy", "Canton Fair trip client", "Twelve days covering the Canton Fair and factories of my choice. Visa, guidance, Indian food every day. It felt like a personal trip, not a business tour."],
  ["SS", "Sagar Supermarket", "Retail · Adilabad", "We picked our products on video calls, and the container came straight from Yiwu to our warehouse. The whole process was hassle-free."],
];
const faqs = [
  ["Can I import just one piece?", "Yes, for many products. Furniture like height-adjustable desks can be imported with a minimum order of one piece. Private-label products, such as car LED lights, usually start from around 500 units."],
  ["How long does delivery take?", "Most sea shipments reach your door in about 30 to 40 days, depending on the product, the factory's production time and the destination port. Air cargo is faster for urgent orders."],
  ["Do you handle customs and GST?", "Yes. We prepare the documentation and manage duties, GST and clearance at the Indian port, then deliver to your address."],
  ["Do I need an Import Export Code (IEC)?", "For commercial imports, yes. If you don't have one yet, we'll guide you through getting it."],
  ["Can I visit the factories myself?", "Absolutely. Join one of our guided China business trips, or we can arrange visits to the factories you've shortlisted."],
  ["What's the best business to start by importing from China?", "It depends on your interests and budget. Popular choices with our clients include furniture, EV scooters, car accessories, lighting and supermarket goods. Talk to us and we'll suggest options that fit your market."],
];

/* ---------- shared 3D helpers ---------- */
function useVisible(ref) {
  const v = useRef(true);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => (v.current = e.isIntersecting), { rootMargin: "200px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref]);
  return v;
}
const ll = (lat, lon, r) => {
  const p = ((90 - lat) * Math.PI) / 180, t = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t));
};

/* ---------- Globe (hero) ---------- */
const CITIES = {
  Yiwu: [29.3, 120.1, "🇨🇳"], Shanghai: [31.2, 121.5, "🇨🇳"], Guangzhou: [23.1, 113.3, "🇨🇳"],
  "Nhava Sheva": [18.95, 72.95, "🇮🇳"], Hyderabad: [17.4, 78.5, "🇮🇳"], Chennai: [13.1, 80.3, "🇮🇳"],
};
const ROUTES = [["Shanghai", "Nhava Sheva"], ["Yiwu", "Hyderabad"], ["Guangzhou", "Chennai"], ["Shanghai", "Chennai"]];

function Globe() {
  const box = useRef(null), labels = useRef({});
  const vis = useVisible(box);
  useEffect(() => {
    const el = box.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    cam.position.z = 8;
    const R = 2.4;
    const pivot = new THREE.Group(), globe = new THREE.Group();
    pivot.add(globe); scene.add(pivot);
    globe.quaternion.setFromUnitVectors(ll(24, 98, 1), new THREE.Vector3(0, 0, 1));

    const earthMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, metalness: 0 });
    const tex = new THREE.TextureLoader().load(EARTH, undefined, undefined, () => earthMat.color.set(0x2d5f93));
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    earthMat.map = tex;
    globe.add(new THREE.Mesh(new THREE.SphereGeometry(R, 96, 96), earthMat));
    const glow = new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.13, 64, 64),
      new THREE.ShaderMaterial({
        transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false,
        vertexShader: "varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: "varying vec3 n;void main(){float i=pow(max(0.,0.72-dot(n,vec3(0,0,1.))),2.5);gl_FragColor=vec4(.25,.55,1.,1.)*i*2.2;}",
      })
    );
    pivot.add(glow);
    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(-4, 3, 6); scene.add(sun);

    const dots = [], pins = [];
    const red = new THREE.MeshBasicMaterial({ color: 0xff2a3a });
    Object.entries(CITIES).forEach(([k, [la, lo]]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 16), red);
      m.position.copy(ll(la, lo, R * 1.005)); globe.add(m);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.065, 32), new THREE.MeshBasicMaterial({ color: 0xff2a3a, transparent: true, side: THREE.DoubleSide }));
      ring.position.copy(m.position); ring.lookAt(m.position.clone().multiplyScalar(2)); globe.add(ring);
      pins.push({ k, m, ring });
    });
    ROUTES.forEach(([a, b], i) => {
      const A = ll(CITIES[a][0], CITIES[a][1], R), B = ll(CITIES[b][0], CITIES[b][1], R);
      const mid = A.clone().add(B).multiplyScalar(0.5).normalize().multiplyScalar(R * (1.18 + A.distanceTo(B) * 0.05));
      const curve = new THREE.QuadraticBezierCurve3(A, mid, B);
      globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(60)), new THREE.LineBasicMaterial({ color: 0xff4b57, transparent: true, opacity: 0.8 })));
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      globe.add(d); dots.push({ d, curve, off: i * 0.25 });
    });

    const size = () => {
      const w = el.clientWidth, h = el.clientHeight, wide = w > 900;
      renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
      pivot.position.set(wide ? 2.9 : 0, wide ? -0.1 : -2.6, 0);
      pivot.scale.setScalar(wide ? 1 : 0.9);
    };
    size();
    const ro = new ResizeObserver(size); ro.observe(el);
    const clock = new THREE.Clock(); let raf;
    const v = new THREE.Vector3();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!vis.current) return;
      const t = clock.getElapsedTime();
      pivot.rotation.y = Math.sin(t * 0.25) * 0.18; pivot.rotation.x = Math.sin(t * 0.2) * 0.04;
      dots.forEach(({ d, curve, off }) => d.position.copy(curve.getPoint((t * 0.18 + off) % 1)));
      pins.forEach(({ ring }, i) => { const s = 1 + ((t * 0.8 + i * 0.3) % 1) * 2.2; ring.scale.setScalar(s); ring.material.opacity = 1 - ((t * 0.8 + i * 0.3) % 1); });
      pivot.updateMatrixWorld(true);
      renderer.render(scene, cam);
      const w = el.clientWidth, h = el.clientHeight;
      pins.forEach(({ k, m }) => {
        const lab = labels.current[k]; if (!lab) return;
        m.getWorldPosition(v);
        const n = v.clone().sub(pivot.position).normalize();
        const facing = n.dot(cam.position.clone().sub(v).normalize()) > 0.12;
        v.project(cam);
        lab.style.opacity = facing ? 1 : 0;
        lab.style.transform = "translate(" + ((v.x * 0.5 + 0.5) * w + 10) + "px," + ((-v.y * 0.5 + 0.5) * h - 12) + "px)";
      });
    };
    loop();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); el.removeChild(renderer.domElement); };
  }, [vis]);
  return (
    <div ref={box} className="globe">
      {Object.entries(CITIES).map(([k, c]) => (
        <span key={k} ref={(r) => (labels.current[k] = r)} className="gl">{c[2]} {k}</span>
      ))}
    </div>
  );
}

/* ---------- Port + ship scene (scroll driven) ---------- */
function PortScene({ progressRef }) {
  const mount = useRef(null);
  const vis = useVisible(mount);
  useEffect(() => {
    const el = mount.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const sky = 0xcdd6de;
    scene.background = new THREE.Color(sky);
    scene.fog = new THREE.Fog(sky, 70, 210);
    const cam = new THREE.PerspectiveCamera(45, 1, 0.5, 500);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x6a7a88, 1.1));
    const sun = new THREE.DirectionalLight(0xfff2dd, 1.8); sun.position.set(-30, 50, 40); scene.add(sun);

    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const mat = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, metalness: 0.1, ...o });
    const box = (w, h, d, c, x = 0, y = 0, z = 0, p = scene) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); p.add(m); return m;
    };
    const palette = [0xc0392b, 0x2e6fb7, 0xe0b030, 0x2f8f5b, 0xe67e22, 0xeeeeee, 0x1f8a9e, 0x7a3b8f];
    const stacks = (items, parent) => {
      const im = new THREE.InstancedMesh(new THREE.BoxGeometry(2.5, 1.15, 1.15), new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.2 }), items.length);
      const m4 = new THREE.Matrix4(), c = new THREE.Color();
      items.forEach((it, i) => { im.setMatrixAt(i, m4.makeTranslation(it[0], it[1], it[2])); im.setColorAt(i, c.setHex(palette[Math.floor(rnd() * palette.length)])); });
      parent.add(im);
    };

    // water
    const wg = new THREE.PlaneGeometry(600, 600, 100, 100); wg.rotateX(-Math.PI / 2);
    scene.add(new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ color: 0x58707f, roughness: 0.18, metalness: 0.25 })));
    const wp = wg.attributes.position;

    // quay
    box(320, 2, 70, 0x5b6168, 0, 0, -35);
    box(320, 0.12, 0.6, 0xe6c230, 0, 1.02, -0.5);
    const qi = [];
    for (let x = -80; x <= 80; x += 2.7) for (const z of [-8.5, -9.8, -11.1, -15, -16.3, -17.6]) {
      const h = 1 + Math.floor(rnd() * 3);
      for (let l = 0; l < h; l++) if (rnd() > 0.08) qi.push([x, 1.6 + l * 1.2, z]);
    }
    stacks(qi, scene);
    [-48, 0, 48].forEach((x) => { box(34, 8, 14, 0xdedede, x, 5, -38); box(35, 1, 15, 0xb3262b, x, 9.5, -38); });
    for (let i = 0; i < 16; i++) box(8 + rnd() * 14, 6 + rnd() * 26, 8 + rnd() * 8, 0x9ba7b1, -180 + i * 24 + rnd() * 10, 3 + rnd() * 10, -110 - rnd() * 20);
    for (let i = 0; i < 40; i++) { // buoys & islands for motion parallax at sea
      const b = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.6, 8), mat(i % 2 ? 0xc62828 : 0xf2f2f2)); b.position.set(-320 + i * 16, 0.6, 22 + rnd() * 50); scene.add(b);
    }
    for (let i = 0; i < 7; i++) { const isl = new THREE.Mesh(new THREE.ConeGeometry(14 + rnd() * 14, 10 + rnd() * 10, 7), mat(0x6f7f6a)); isl.position.set(-300 + i * 100, 2, -150 - rnd() * 40); scene.add(isl); }

    // gantry cranes
    const cranes = [];
    [-14, 6, 26].forEach((cx, i) => {
      const g = new THREE.Group(); g.position.set(cx, 1, 0); scene.add(g);
      const rd = 0xc62828;
      [[-5, -1], [5, -1], [-5, -9], [5, -9]].forEach(([x, z]) => box(0.6, 15, 0.6, rd, x, 7.5, z, g));
      box(11, 0.8, 0.8, rd, 0, 15, -1, g); box(11, 0.8, 0.8, rd, 0, 15, -9, g);
      box(0.8, 0.8, 9, rd, -5, 15, -5, g); box(0.8, 0.8, 9, rd, 5, 15, -5, g);
      box(11, 0.5, 0.5, rd, 0, 8, -1, g); box(11, 0.5, 0.5, rd, 0, 8, -9, g);
      box(0.9, 1.1, 30, rd, -1.7, 15.7, 5, g); box(0.9, 1.1, 30, rd, 1.7, 15.7, 5, g);
      box(5, 3, 4, 0xe9e9e9, 0, 17.5, -5, g);
      const tr = box(3.8, 0.8, 2, 0x333333, 0, 14.8, 0, g);
      const cable = box(0.08, 1, 0.08, 0x222222, 0, 10, 0, g);
      const cont = box(2.5, 1.15, 1.15, palette[i * 2], 0, 8, 0, g);
      cont.rotation.y = Math.PI / 2;
      cranes.push({ tr, cable, cont, ph: i * 2.1 });
    });

    // ship
    const ship = new THREE.Group(); ship.position.set(0, 0.2, 4); scene.add(ship);
    const sh = new THREE.Shape(); sh.moveTo(-20, -3.4); sh.lineTo(14, -3.4); sh.lineTo(23, 0); sh.lineTo(14, 3.4); sh.lineTo(-20, 3.4); sh.closePath();
    const hull = (d, c, y) => { const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat(c)); m.position.y = y; ship.add(m); };
    hull(1.2, 0x8e1b1b, -1.0); hull(3.2, 0x23262b, 0.2);
    box(6, 7, 6.2, 0xf2f2f2, -15.5, 6.9, 0, ship); box(6.05, 0.8, 6.3, 0x222a33, -15.5, 8.6, 0, ship); box(2, 3, 2, 0xc62828, -15.5, 11.9, 0, ship);
    const si = [];
    for (let x = -9; x <= 16; x += 2.6) for (const z of [-2.4, -1.2, 0, 1.2, 2.4]) { const h = 1 + Math.floor(rnd() * 3); for (let l = 0; l < h; l++) si.push([x, 4 + l * 1.2, z]); }
    stacks(si, ship);
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 64;
    const cx2 = cv.getContext("2d"); cx2.fillStyle = "#fff"; cx2.font = "italic 800 44px Arial"; cx2.textAlign = "center"; cx2.fillText("IMPORTNOW", 256, 46);
    const label = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true });
    [[3.46, 0], [-3.46, Math.PI]].forEach(([z, ry]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(12, 1.5), label); p.position.set(2, 2, z); p.rotation.y = ry; ship.add(p); });
    box(0.12, 4, 0.12, 0x888888, 19, 5.4, 0, ship);
    const china = new THREE.Group(), india = new THREE.Group();
    const fm = (c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
    const fl = (w, h, c, x, y, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), fm(c)); m.position.set(x, y, 0); p.add(m); };
    fl(2.2, 1.4, 0xd7141a, 20.1, 6.6, china); fl(0.4, 0.4, 0xffd200, 19.3, 6.9, china);
    fl(2.2, 0.47, 0xff9933, 20.1, 7.06, india); fl(2.2, 0.47, 0xffffff, 20.1, 6.6, india); fl(2.2, 0.47, 0x138808, 20.1, 6.14, india);
    ship.add(china, india);

    // truck
    const truck = new THREE.Group(); scene.add(truck);
    box(8, 0.35, 2.4, 0x222222, 0, 0.9, 0, truck); box(2.2, 2.2, 2.4, 0xc62828, 4.3, 1.9, 0, truck); box(7, 2.6, 2.5, 0xe67e22, -0.8, 2.4, 0, truck);
    [-3.4, -2.1, 3.8, 5].forEach((x) => [-1.25, 1.25].forEach((z) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.5, 16), mat(0x111111)); w.rotation.x = Math.PI / 2; w.position.set(x, 0.55, z); truck.add(w);
    }));

    const K = [
      { p: [-16, 9, 30], l: [-2, 5, 2], f: 0 }, { p: [16, 6, 24], l: [2, 5, 0], f: 0 }, { p: [-2, 10, 18], l: [0, 9, 2], f: 0 },
      { p: [10, 7, 30], l: [0, 3, 4], f: 1 }, { p: [-16, 9, 34], l: [0, 4, 4], f: 1 }, { p: [20, 3.5, 14], l: [0, 3, -4], f: 0 },
    ];
    const size = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    size();
    const ro = new ResizeObserver(size); ro.observe(el);
    const clock = new THREE.Clock(); let raf, ps = 0;
    const tp = new THREE.Vector3(), tl = new THREE.Vector3();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!vis.current) return;
      const t = clock.getElapsedTime();
      ps += (progressRef.current - ps) * 0.08;
      for (let i = 0; i < wp.count; i++) wp.setY(i, Math.sin(wp.getX(i) * 0.15 + t) * 0.25 + Math.cos(wp.getZ(i) * 0.2 + t * 1.3) * 0.2);
      wg.computeVertexNormals(); wp.needsUpdate = true;

      const ease = smooth;
      const sx = ps < 0.5 ? 0 : ps < 4 / 6 ? ease((ps - 0.5) * 6) * 260 : ps < 5 / 6 ? -260 + ease((ps - 4 / 6) * 6) * 260 : 0;
      ship.position.set(sx, 0.2 + Math.sin(t * 1.2) * 0.12, 4); ship.rotation.z = Math.sin(t * 0.9) * 0.012;
      china.visible = ps < 4 / 6; india.visible = !china.visible;
      cranes.forEach((c) => {
        const s = Math.sin(t * 0.5 + c.ph) * 0.5 + 0.5, y = 6 + 6 * (Math.sin(t + c.ph) * 0.5 + 0.5), z = lerp(-3, 10, s);
        c.tr.position.z = z; c.cont.position.set(0, y, z); c.cable.scale.y = 14.8 - y; c.cable.position.set(0, (14.8 + y) / 2, z);
      });
      truck.visible = ps > 0.8; truck.position.set(lerp(-60, 50, clamp((ps - 5 / 6) * 6)), 1, -3);

      const fi = clamp(ps * 6 - 0.5, 0, 5), a = Math.floor(fi), b = Math.min(5, a + 1), u = smooth(fi - a);
      const ka = K[a], kb = K[b];
      for (let j = 0; j < 3; j++) {
        const ox = j === 0 ? lerp(ka.f, kb.f, u) * sx : 0;
        tp.setComponent(j, lerp(ka.p[j], kb.p[j], u) + ox);
        tl.setComponent(j, lerp(ka.l[j], kb.l[j], u) + ox);
      }
      cam.position.copy(tp); cam.lookAt(tl);
      renderer.render(scene, cam);
    };
    loop();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); el.removeChild(renderer.domElement); };
  }, [progressRef, vis]);
  return <div ref={mount} className="abs" />;
}

function Journey() {
  const outer = useRef(null), prog = useRef(0);
  const [step, setStep] = useState(0), [day, setDay] = useState(1), [pct, setPct] = useState(0);
  useEffect(() => {
    const on = () => {
      const r = outer.current.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - innerHeight));
      prog.current = p; setPct(p); setStep(Math.min(5, Math.floor(p * 6)));
      const fi = clamp(p * 6 - 0.5, 0, 5), a = Math.floor(fi), b = Math.min(5, a + 1);
      setDay(Math.round(lerp(DAYS[a], DAYS[b], fi - a)));
    };
    on(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); };
  }, []);
  return (
    <div id="journey" ref={outer} >
      <div className="js">
        <PortScene progressRef={prog} />
        <div className="abs jfade" />
        <div className="jtext">
          <div className="eyebrow">How it works</div>
          <h2>Watch your order travel from China to India.</h2>
          <div className="stepcard" key={step}>
            <span className="num">{step + 1}</span>
            <div><b>{steps[step][0]}</b><p>{steps[step][1]}</p></div>
          </div>
        </div>
        <div className="live"><i />Live shipment view</div>
        <div className="track">
          <span className="end">🇨🇳<small><b>Shanghai</b>Origin port</small></span>
          <div className="rail"><i style={{ width: pct * 100 + "%" }} /><em style={{ left: pct * 100 + "%" }}>⛴</em></div>
          <span className="end">🇮🇳<small><b>Chennai</b>Destination</small></span>
          <span className="day">Day {day}</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- 3D licence ---------- */
function Licence() {
  const [r, setR] = useState([0, 0]);
  const mv = (e) => { const b = e.currentTarget.getBoundingClientRect(); setR([((e.clientY - b.top) / b.height - 0.5) * -14, ((e.clientX - b.left) / b.width - 0.5) * 18]); };
  const qr = Array.from({ length: 81 }, (_, i) => ((Math.floor(i / 9) + (i % 9)) % 2 === 0 ? "1" : "0"));
  return (
    <div className="cw" onMouseMove={mv} onMouseLeave={() => setR([0, 0])}>
      <div className="cert-sway"><div className="cert" style={{ transform: `perspective(1000px) rotateX(${r[0]}deg) rotateY(${r[1]}deg)` }}>
        <h4>营业执照</h4><small>BUSINESS LICENCE</small>
        <div className="seal" />
        {[["COMPANY", "Shanghai Shengqiao Chain Trading Co., Ltd."], ["LOCATION", "Shanghai, People's Republic of China"], ["SCOPE", "Supply chain, sourcing & international trade"], ["SERVING", "Importers across India"]].map(([a, b]) => (
          <div className="cr" key={a}><span>{a}</span><p>{b}</p></div>
        ))}
        <div className="qr">{qr.map((q, i) => <i key={i} style={{ background: q === "1" ? "#3f3d3d" : "#ded9d961" }} />)}</div>
        <div className="stamp"><b>★</b><span>SHANGHAI<br />SHENGQIAO<br />TRADING</span></div>
      </div></div>
    </div>
  );
}

/* ---------- small pieces ---------- */
const Head = ({ eye, a, b, light, sub }) => (
  <div className="head">
    <div className="eyebrow">{eye}</div>
    <h2 style={{ color: light ? "#fff" : undefined }}>{a} {b && <span className="red">{b}</span>}</h2>
    {sub && <p className="sub" style={{ color: light ? "#aaa" : undefined }}>{sub}</p>}
  </div>
);

function Nav({ page }) {
  const [p, setP] = useState(0);
  useEffect(() => { const on = () => setP(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)); on(); addEventListener("scroll", on, { passive: true }); return () => removeEventListener("scroll", on); }, []);
  const L = [["Services", "#services"], ["How it works", "#journey"], ["What we import", "#import"], ["China trips", "#trips"], ["Blog", "#blog"], ["Contact", "#contact"]];
  return (
    <header className="nav">
      <div className="prog" style={{ width: p * 100 + "%" }} />
      <div className="nw"><Logo />
        <nav>{L.map(([t, h]) => <a key={t} href={h} className={t === "Blog" && page === "blog" ? "on" : ""}>{t}</a>)}</nav>
        <a href="#contact" className="btn dark sm">Get a free quote</a>
      </div>
    </header>
  );
}

function Counter({ to, suf = "" }) {
  const [n, setN] = useState(0), r = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); let v = 0; const id = setInterval(() => { v = Math.min(to, v + Math.ceil(to / 40)); setN(v); if (v >= to) clearInterval(id); }, 30); });
    io.observe(r.current); return () => io.disconnect();
  }, [to]);
  return <b ref={r}>{n}{suf}</b>;
}

function Contact() {
  const [f, setF] = useState({ name: "", city: "", item: "Furniture & interiors", qty: "", budget: "Under ₹1 lakh", details: "" });
  const s = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const send = (e) => {
    e.preventDefault();
    const t = "Hi ImportNow, I'd like a sourcing quote.\nName: " + f.name + "\nCity: " + f.city + "\nProduct: " + f.item + "\nQuantity: " + f.qty + "\nBudget: " + f.budget + "\nDetails: " + f.details;
    window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(t), "_blank");
  };
  return (
    <section id="contact" className="sec tint"><div className="w two">
      <div>
        <Head eye="Start importing" a="Tell us what you want to import." b="We'll take it from there." sub="Share the product and quantity. You'll get supplier options, landed cost and timelines, free of charge." />
        {[["phone", "Call or WhatsApp", "+91 99897 24320"], ["insta", "Instagram", "@importnow.in"], ["pin", "Offices", "Hyderabad, India · Shanghai, China"]].map(([i, a, b]) => (
          <div className="crow" key={a}><Ic n={i} s={18} /><div><small>{a}</small><b>{b}</b></div></div>
        ))}
      </div>
      <form className="fcard" onSubmit={send}>
        <h3>Get a free sourcing quote</h3>
        <div className="f2"><label>Your name<input required placeholder="Full name" value={f.name} onChange={s("name")} /></label><label>City<input placeholder="e.g. Hyderabad" value={f.city} onChange={s("city")} /></label></div>
        <label>What do you want to import?<select value={f.item} onChange={s("item")}>{["Furniture & interiors", "Electronics & tech", "EV & automotive", "Lighting", "Supermarket & general goods", "Machinery", "China business trip / Canton Fair", "Something else"].map((o) => <option key={o}>{o}</option>)}</select></label>
        <div className="f2"><label>Approx. quantity<input placeholder="e.g. 1 container" value={f.qty} onChange={s("qty")} /></label><label>Budget<select value={f.budget} onChange={s("budget")}>{["Under ₹1 lakh", "₹1–5 lakh", "₹5–25 lakh", "₹25 lakh+"].map((o) => <option key={o}>{o}</option>)}</select></label></div>
        <label>Details<textarea rows={3} placeholder="Product, specs, reference photos or links..." value={f.details} onChange={s("details")} /></label>
        <button className="btn dark wide" type="submit">Send on WhatsApp →</button>
        <small className="note">Opens WhatsApp with your details filled in. We usually reply within a few hours.</small>
      </form>
    </div></section>
  );
}

function Footer() {
  return (
    <footer className="foot"><div className="w fg">
      <div><Logo light /><p>End-to-end imports from China to India: sourcing, factory inspection, shipping and customs. Save time. Reduce costs.</p>
        <div className="soc"><Ic n="insta" s={16} /><Ic n="wa" s={16} /><Ic n="phone" s={16} /></div></div>
      <div><h5>Our services</h5>{services.map((s) => <a key={s[1]} href="#services">{s[1].replace("Shipping & logistics", "Shipping & logistics")}</a>)}</div>
      <div><h5>What we import</h5>{["Furniture & interiors", "Electronics & tech", "EV & automotive", "Lighting", "Supermarket & general goods", "Canton Fair trips"].map((x) => <a key={x} href="#import">{x}</a>)}</div>
      <div><h5>Import guides</h5>{posts.slice(0, 5).map((p) => <a key={p.slug} href={"#post/" + p.slug}>{p.title}</a>)}<a href="#blog" style={{ color: "#ff9b7a" }}>All articles →</a></div>
      <div><h5>Get in touch</h5><b>Call / WhatsApp</b><a href={"tel:+" + WA}>+91 99897 24320</a><b>India</b><a>Hyderabad, Telangana</a><b>China</b><a>Shanghai Shengqiao Chain Trading Co., Ltd., Shanghai</a><b>Instagram</b><a href="https://www.instagram.com/importnow.in/">@importnow.in</a></div>
    </div></footer>
  );
}

function Blog() {
  const cats2 = ["All", "Import guides", "Wholesale markets", "Product guides", "Business ideas", "China trips", "Shipping", "Customs"];
  const [c, setC] = useState("All"), [q, setQ] = useState("");
  const list = posts.filter((p) => (c === "All" || p.category === c) && p.title.toLowerCase().includes(q.toLowerCase()));
  return (
    <main className="w blog">
      <div className="crumb">Home / Blog</div>
      <h1>Import Guides <span className="red">&</span> Blogs</h1>
      <p className="sub">Everything we've learned from hundreds of shipments: sourcing in China, choosing markets, shipping, customs and business ideas for India.</p>
      <div className="chips">{cats2.map((x) => <button key={x} className={x === c ? "on" : ""} onClick={() => setC(x)}>{x}</button>)}</div>
      <input className="search" placeholder="Search articles" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="g2">{list.map((p) => <PostCard key={p.slug} p={p} />)}</div>
    </main>
  );
}

/* ---------- App ---------- */
export default function ImportNow3D() {
  const [hash, setHash] = useState(location.hash);
  const page = hash === "#blog" ? "blog" : hash.startsWith("#post/") ? "post" : "home";
  useEffect(() => {
    const on = () => {
      const h = location.hash; setHash(h);
      if (h === "#blog" || h.startsWith("#post/")) scrollTo(0, 0);
      else setTimeout(() => { const t = h && document.querySelector(h); if (t) t.scrollIntoView(); else if (!h) scrollTo(0, 0); }, 30);
    };
    addEventListener("hashchange", on); return () => removeEventListener("hashchange", on);
  }, []);
  const [open, setOpen] = useState(0);
  return (
    <div className="in" id="top">
      <style>{CSS + POST_CSS}</style>
      <PostDefs />
      <Nav page={page === "post" ? "blog" : page} />
      {page === "blog" ? <Blog /> : page === "post" ? <Post slug={hash.slice(6)} /> : (<>
        <section className="hero">
          <Globe />
          <div className="w hw">
            <span className="chip big">🇨🇳 → 🇮🇳 Trusted by 500+ Indian businesses</span>
            <h1>Import directly from China. <span className="red">Without the guesswork.</span></h1>
            <p className="sub">Sourcing, factory inspection, shipping and customs, handled end to end by a team with its own company in Shanghai. You choose the product. We bring it to your door.</p>
            <div className="row"><a className="btn dark" href="#contact">Get a free sourcing quote →</a><a className="btn ghost" href="#journey">See how it works</a></div>
          </div>
        </section>
        <div className="strip w">
          <div><Counter to={500} suf="+" /><span>Businesses served</span></div><div><Counter to={50} suf="K+" /><span>Community on Instagram</span></div>
          <div><b>1 pc</b><span>MOQ on many products</span></div><div><b>Shanghai</b><span>Own registered company</span></div>
        </div>
        <div className="marq"><div>{[...lanes, ...lanes].map((l, i) => <span key={i}>{l}</span>)}</div></div>

        <section id="services" className="sec"><div className="w">
          <Head eye="End-to-end imports" a="One team from the factory floor" b="to your front door." sub="Anyone can say they import from China. What you actually need is a smooth process, clear communication and a shipment that arrives safely." />
          <div className="g3">{services.map(([i, t, d]) => <div className="card" key={t}><span className="ib"><Ic n={i} s={22} /></span><h3>{t}</h3><p>{d}</p></div>)}</div>
        </div></section>

        <Journey />

        <section id="import" className="sec"><div className="w">
          <Head eye="What we import" a="China has a market for every industry." b="We know each one." sub="Each industry has its own manufacturing hub. We take you straight to the source." />
          <div className="g3">{cats.map(([i, hub, t, items, note]) => (
            <div className="card cat" key={t}><Ic n={i} s={110} c="#0b0b0f" w={1} style={{ position: "absolute", right: 14, top: 10, opacity: 0.06 }} />
              <small className="hub">{hub.startsWith("Pan") ? "🇨🇳 " : "🇨🇳 "}{hub.toUpperCase()}</small><h3>{t}</h3>
              <ul>{items.map((x) => <li key={x}>{x}</li>)}</ul><span className="pill">{note}</span></div>
          ))}</div>
        </div></section>

        <section className="sec dark"><div className="w two">
          <div>
            <Head light eye="Officially in China" a="Many claim an office in China." b="We have the licence." />
            <p className="sub" style={{ color: "#bbb" }}>ImportNow operates through its own registered company in Shanghai, <b style={{ color: "#fff" }}>Shanghai Shengqiao Chain Trading Co., Ltd.</b> That means we can sign contracts with factories, pay suppliers locally and stand behind every order.</p>
            {[["Registered business licence", " issued in Shanghai, China"], ["Chinese company bank account", ", so payments to factories are safe and traceable"], ["Team on the ground", " for factory visits, quality checks and market trips"], ["Indian founder on both sides", ": talk to us in Telugu, Hindi or English"]].map(([a, b]) => (
              <div className="li" key={a}><span><Ic n="check" s={13} c="#fff" w={3} /></span><p><b>{a}</b>{b}</p></div>
            ))}
          </div>
          <Licence />
        </div></section>

        <section id="trips" className="sec"><div className="w">
          <Head eye="Business trips to China" a="Your business trip doesn't have to" b="feel like work." sub="Guided trips to the Canton Fair, wholesale markets and factories you choose. Our clients often tell us it felt like a personal trip, not a business tour." />
          <div className="two top">
            <div className="canton"><small>— CANTON FAIR · GUANGZHOU</small><h3>Meet factories face to face. We handle everything else.</h3><p>Walk the world's biggest trade fair with a guide who speaks the language, then visit the factories you shortlist.</p>
              <div>{["Guangzhou", "Shenzhen", "Yiwu", "Foshan", "Macau", "Glass bridge"].map((x) => <span className="tg" key={x}>{x}</span>)}</div></div>
            <div>
              <div className="card"><h3>What's included</h3><div className="inc">{["Visa guidance & invitation letter", "Hotels close to the fair", "Indian food daily, veg & non-veg", "Guides & translators", "Factory visits you choose", "Sightseeing between markets"].map((x) => <span key={x}><Ic n="check" s={14} c="#d4101f" w={2.5} /> {x}</span>)}</div></div>
              <div className="card" style={{ marginTop: 16 }}><h3>Next departures</h3><div className="f2"><div className="dep"><b>Spring</b><small>Canton Fair · April–May</small></div><div className="dep"><b>Autumn</b><small>Canton Fair · October–November</small></div></div><a className="btn dark sm" href="#contact">Join the next trip →</a></div>
            </div>
          </div>
        </div></section>

        <section className="sec tint"><div className="w">
          <Head eye="Recently delivered" a="Another container unloaded," b="another happy client." />
          <div className="g4">{projects.map(([i, r, t, d, tags], k) => (
            <div className="card pj" key={t}><div className={"pjh gr" + k}><svg className="bigflag"><use href="#flag-cn" /></svg><span className="route">{r}</span><Ic n={i} s={90} c="#fff" w={1.2} style={{ opacity: 0.25, position: "absolute", right: 14, top: 12 }} /></div>
              <div className="pb"><h3>{t}</h3><p>{d}</p>{tags.map((x) => <span className="tg" key={x}>{x}</span>)}</div></div>
          ))}</div>
        </div></section>

        <section className="sec"><div className="w">
          <Head eye="Client stories" a="Heard from the people" b="who made the trip." />
          <div className="g3">{quotes.map(([i, n, r, q]) => (
            <div className="card qt" key={n}><span className="qm">“</span><p>{q}</p><div className="who"><span>{i}</span><div><b>{n}</b><small>{r}</small></div></div></div>
          ))}</div>
        </div></section>

        <section className="sec tint"><div className="w">
          <Head eye="Import guides" a="Learn before you import." sub="Practical guides on sourcing, shipping, customs and business ideas from China." />
          <div className="g3">{posts.slice(0, 3).map((p) => <PostCard key={p.slug} p={p} />)}</div>
          <p style={{ marginTop: 28 }}><a className="lnk" href="#blog">View all articles →</a></p>
        </div></section>

        <section className="sec"><div className="w narrow">
          <Head eye="Questions" a="Before you import" />
          {faqs.map(([q, a], i) => (
            <div className="faq" key={q}><button onClick={() => setOpen(open === i ? -1 : i)}>{q}<span>{open === i ? "−" : "+"}</span></button>{open === i && <p>{a}</p>}</div>
          ))}
        </div></section>
        <Contact />
      </>)}
      <Footer />
      <a className="wa" href={"https://wa.me/" + WA} target="_blank" rel="noreferrer" aria-label="WhatsApp"><Ic n="wa" s={28} c="#fff" w={2} /></a>
    </div>
  );
}

/* ---------- styles ---------- */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Sora:wght@600;700;800&display=swap');
.in{--red:#d4101f;--ink:#0b0b0f;--mut:#5c6270;font-family:"Twemoji Country Flags",Inter,system-ui,sans-serif;color:var(--ink);background:#fbfbfc;line-height:1.55;overflow-x:hidden}
.in *{box-sizing:border-box}.in a{color:inherit;text-decoration:none}
.in h1,.in h2,.in h3,.in h4,.logo{font-family:Sora,Inter,sans-serif;letter-spacing:-.03em}
.w{max-width:1180px;margin:0 auto;padding:0 24px}.narrow{max-width:820px}
.abs{position:absolute;inset:0}.red{color:var(--red)}
.logo{font-weight:800;font-size:19px;display:inline-flex;align-items:center;letter-spacing:-.02em}
.logo svg{width:.95em;height:.95em;margin:0 .03em;display:inline-block;flex:none}
.nav{position:sticky;top:0;z-index:50;background:#ffffffe6;backdrop-filter:blur(12px);box-shadow:0 1px 0 #0000000d}
.prog{position:absolute;top:0;left:0;height:2px;background:var(--red)}
.nw{display:flex;align-items:center;justify-content:space-between;height:58px;max-width:1180px;margin:0 auto;padding:0 24px}
.nav nav{display:flex;gap:26px;font-size:12.5px;color:#444}.nav nav a.on{color:#000;font-weight:600;border-bottom:2px solid #000}
.btn{display:inline-block;padding:14px 24px;border-radius:999px;font-weight:600;font-size:14px;border:1px solid transparent;cursor:pointer;font-family:inherit;transition:transform .15s}
.btn:hover{transform:translateY(-2px)}.dark{background:#0b0b0f;color:#fff!important}.sm{padding:9px 16px;font-size:12px}.wide{width:100%}
.ghost{border-color:#0b0b0f33;background:#fff}.row{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}
.hero{position:relative;min-height:calc(100vh - 58px);display:flex;align-items:center;background:radial-gradient(900px 500px at 80% 40%,#eef1f6,#fbfbfc);overflow:hidden}
.globe{position:absolute;inset:0}.globe canvas{display:block}
.gl{position:absolute;left:0;top:0;background:#fff;border-radius:8px;padding:3px 8px;font-size:11px;font-weight:600;box-shadow:0 4px 14px #0003;white-space:nowrap;pointer-events:none;transition:opacity .2s;opacity:0}
.hw{position:relative;z-index:2;padding-top:30px;padding-bottom:30px;width:100%}
.hw h1,.blog h1{font-size:clamp(40px,6.2vw,84px);line-height:1.02;margin:18px 0;font-weight:800;max-width:9.5em}
.sub{color:var(--mut);font-size:17px;max-width:30em}
.chip{background:#fff;border:1px solid #0000000f;box-shadow:0 2px 10px #0000000d;border-radius:999px;padding:4px 10px;font-size:11px;font-weight:500;display:inline-block}.chip.big{font-size:12px}
.strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:20px;padding:36px 24px}
.strip b{display:block;font-family:Sora;font-size:34px;letter-spacing:-.03em}.strip span{color:var(--mut);font-size:14px}
.marq{overflow:hidden;white-space:nowrap;background:#0b0b0f;color:#fff;padding:14px 0;font-size:14px}.marq div{display:inline-block;animation:mq 40s linear infinite}.marq span{margin:0 30px}
@keyframes mq{to{transform:translateX(-50%)}}
.sec{padding:96px 0}.tint{background:#f2f3f6}.dark{background:#000;color:#fff}
.head{margin-bottom:40px}.eyebrow{color:var(--red);font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;display:flex;align-items:center;gap:10px}.eyebrow:before{content:"";width:18px;height:2px;background:var(--red)}
.head h2,.jtext h2{font-size:clamp(30px,4.6vw,56px);line-height:1.06;margin:14px 0;font-weight:800;max-width:15em}
.g3{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px}.g4{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:20px}.g2{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:24px}
.card{background:#fff;border-radius:18px;padding:26px;box-shadow:0 10px 40px #0000000f;position:relative;overflow:hidden}
.card h3{font-size:19px;margin:0 0 8px}.card p{color:var(--mut);font-size:14.5px;margin:0 0 16px}
.ib{width:44px;height:44px;border-radius:12px;background:#fdecee;color:var(--red);display:grid;place-items:center;margin-bottom:16px}
.cat ul{padding:0;margin:12px 0 18px;list-style:none;font-size:13.5px;color:#444}.cat li{padding-left:16px;position:relative;margin:7px 0}.cat li:before{content:"";position:absolute;left:0;top:8px;width:5px;height:5px;background:var(--red);border-radius:50%}
.hub{font-size:10.5px;font-weight:700;letter-spacing:.1em;color:#555}.pill{display:inline-block;background:#f1f2f5;border-radius:8px;padding:8px 12px;font-size:12px;font-weight:600}
.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:48px;align-items:center}.two.top{align-items:start}
.li{display:flex;gap:12px;margin:14px 0}.li span{flex:none;width:22px;height:22px;border-radius:50%;background:var(--red);display:grid;place-items:center;margin-top:2px}.li p{margin:0;color:#cfcfcf;font-size:14.5px}.li b{color:#fff}
.cw{perspective:1200px;display:flex;justify-content:center}.cert-sway{animation:sway 9s ease-in-out infinite}
@keyframes sway{50%{transform:translateY(-10px) rotateY(5deg)}}
.cert{width:min(400px,86vw);background:linear-gradient(135deg,#f9efd8,#efdfb8);border:6px solid #b3262b;border-radius:14px;padding:38px 30px 250px;position:relative;color:#3a2f22;box-shadow:0 40px 80px #b3262b44,0 0 0 2px #e0b050 inset;transition:transform .12s;transform-style:preserve-3d}
.seal{width:44px;height:44px;border-radius:50%;margin:0 auto 10px;background:radial-gradient(circle,#c62828 30%,#e0b050 32%,#e0b050 60%,#c62828 62%)}
.cert h4{text-align:center;color:#b3262b;font-size:26px;margin:0;letter-spacing:.2em}.cert>small{display:block;text-align:center;font-size:10px;letter-spacing:.3em;color:#7a6a50;margin-bottom:16px}
.cr{display:grid;grid-template-columns:78px 1fr;gap:6px;border-bottom:1px solid #c9b78e;padding:8px 0;font-family:Georgia,serif;font-size:12px}.cr span{font-size:9px;letter-spacing:.1em;color:#8a6a2a;font-family:Inter}.cr p{margin:0}
.qr{position:absolute;left:30px;bottom:28px;width:54px;height:54px;display:grid;grid-template-columns:repeat(9,1fr);background:#fff;border:3.5px solid #3f3d3d}
.stamp{position:absolute;right:26px;bottom:20px;width:84px;height:84px;border:3px solid #c62828;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#c62828;font-size:8px;font-weight:800;text-align:center;transform:rotate(-14deg);transform-style:preserve-3d;translate:0 0;box-shadow:0 0 0 3px #fff0 inset}
.stamp b{font-size:24px;line-height:1;margin-bottom:3px}
.canton{border-radius:20px;padding:40px 30px;min-height:460px;display:flex;flex-direction:column;justify-content:flex-end;color:#fff;background:linear-gradient(180deg,#2b1b24 0%,#0d0d12 55%),#000}
.canton small{font-size:11px;letter-spacing:.14em;color:#ddd}.canton h3{font-size:28px;margin:10px 0}.canton p{color:#ccc;font-size:14px}
.tg{display:inline-block;background:#ffffff1a;border:1px solid #ffffff30;border-radius:8px;padding:4px 10px;font-size:11px;margin:4px 6px 0 0}.card .tg{background:#f1f2f5;border-color:transparent;color:#222}
.inc{display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:13px;color:#444;margin-top:14px}
.f2{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0 18px}.dep{background:#f1f2f5;border-radius:12px;padding:14px}.dep b{font-family:Sora;font-size:20px;display:block}.dep small{color:#666;font-size:11px}
.pj{padding:0}.pjh{height:150px;position:relative;display:flex;align-items:center;justify-content:center}
.bigflag{width:110px;height:74px;border-radius:6px;box-shadow:0 8px 24px #0006;flex:none}.route{background:#fff;border-radius:999px;padding:8px 14px;font-size:11px;font-weight:700;box-shadow:0 6px 20px #0004}
.gr0{background:linear-gradient(135deg,#0b0b0f,#3b3b42)}.gr1{background:linear-gradient(135deg,#9d0b16,#ef2b3a)}.gr2{background:linear-gradient(135deg,#26262b,#5b5b63)}.gr3{background:linear-gradient(135deg,#0b0b0f,#7a0f18)}
.pb{padding:22px}.pb h3{font-size:17px;margin:0 0 8px}.pb p{color:var(--mut);font-size:13.5px;margin:0 0 14px}
.qt{padding:30px}.qm{font-family:Sora;font-size:60px;line-height:.7;color:var(--red);display:block;height:30px}.qt p{font-size:17px;font-weight:500;color:#111;margin:14px 0 22px}
.who{display:flex;gap:12px;align-items:center}.who span{width:36px;height:36px;border-radius:50%;background:#0b0b0f;color:#fff;display:grid;place-items:center;font-size:11px;font-weight:700}.who b{display:block;font-size:13px}.who small{color:#777;font-size:11.5px}
.dt{color:#888;display:block;margin-bottom:10px}.lnk{font-weight:600;border-bottom:2px solid var(--red)}
.faq{border-bottom:1px solid #e4e6eb}.faq button{width:100%;text-align:left;background:none;border:0;padding:20px 0;font:600 17px Inter;display:flex;justify-content:space-between;cursor:pointer;color:inherit}.faq p{color:var(--mut);margin:0 0 20px}
.crow{display:flex;gap:14px;align-items:center;background:#fff;border-radius:14px;padding:16px 18px;margin:12px 0;box-shadow:0 6px 24px #0000000d}.crow small{display:block;font-size:11px;color:#777}.crow b{font-size:15px}
.fcard{background:#fff;border-radius:20px;padding:28px;box-shadow:0 20px 60px #0000001a}.fcard h3{margin:0 0 14px;font-size:20px}
.in label{display:block;font-size:12px;font-weight:600;margin-bottom:12px}.in input,.in select,.in textarea{width:100%;margin-top:6px;padding:12px 14px;border:1px solid #e1e4ea;border-radius:10px;font:14px Inter;background:#fff}
.fcard .f2{margin:0}.note{display:block;color:#888;font-size:11px;margin-top:12px}
.jo{height:560vh;position:relative}.js{position:sticky;top:58px;height:calc(100vh - 58px);overflow:hidden}
.jfade{background:linear-gradient(90deg,#eef1f4d9 0%,#eef1f400 55%);pointer-events:none}
.jtext{position:absolute;left:max(24px,calc(50vw - 590px));top:60px;max-width:520px;z-index:3}.jtext h2{font-size:clamp(28px,4vw,48px)}
.stepcard{display:flex;gap:12px;background:#ffffffee;border-radius:14px;padding:14px 16px;max-width:340px;box-shadow:0 12px 40px #0002;animation:fi .4s}
@keyframes fi{from{opacity:0;transform:translateY(8px)}}
.stepcard b{font-size:13.5px}.stepcard p{margin:4px 0 0;font-size:12px;color:var(--mut)}.num{flex:none;width:26px;height:26px;border-radius:50%;background:var(--red);color:#fff;display:grid;place-items:center;font-size:12px;font-weight:700}
.live{position:absolute;right:24px;top:24px;z-index:3;background:#fff;border-radius:999px;padding:6px 12px;font-size:11px;font-weight:600;box-shadow:0 4px 16px #0002;display:flex;align-items:center;gap:6px}.live i{width:7px;height:7px;border-radius:50%;background:var(--red);animation:bl 1.2s infinite}@keyframes bl{50%{opacity:.2}}
.track{position:absolute;left:max(24px,calc(50vw - 590px));bottom:24px;z-index:3;background:#fffffff2;border-radius:16px;padding:10px 16px;display:flex;align-items:center;gap:12px;box-shadow:0 10px 36px #0003;width:min(440px,calc(100vw - 48px))}
.end{display:flex;gap:6px;align-items:center;font-size:16px}.end small{font-size:9px;color:#777;display:block;line-height:1.2}.end b{display:block;font-size:11px;color:#111}
.rail{flex:1;height:2px;background:repeating-linear-gradient(90deg,#bbb 0 4px,transparent 4px 8px);position:relative}.rail i{position:absolute;left:0;top:0;height:2px;background:var(--red)}.rail em{position:absolute;top:-11px;transform:translateX(-50%);font-style:normal;font-size:18px;background:#fff;border-radius:50%;width:26px;height:26px;display:grid;place-items:center;box-shadow:0 2px 8px #0003}
.day{font-weight:700;font-size:12px}
.blog{padding-top:50px;padding-bottom:100px}.crumb{font-size:11px;color:#888}.blog h1{max-width:none;font-size:clamp(36px,5vw,64px)}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin:30px 0 16px}.chips button{border:1px solid #e1e4ea;background:#fff;border-radius:999px;padding:7px 14px;font:12px Inter;cursor:pointer}.chips .on{background:#000;color:#fff}
.search{max-width:260px;border-radius:999px!important;margin:0 0 30px!important}
.pc{background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 12px 40px #0000000f}.ph{height:210px;position:relative;padding:18px}.ph.gr0{background:linear-gradient(135deg,#8e0c16,#2a0a0e)}.ph.gr1{background:linear-gradient(135deg,#444,#111)}.ph.gr2{background:linear-gradient(135deg,#222,#555)}.ph.gr3{background:linear-gradient(135deg,#d4101f,#ff4b57)}
.cat2,.ph .cat{background:#ffffff26;color:#fff;border-radius:999px;padding:4px 10px;font-size:10px;font-weight:700;letter-spacing:.06em;display:inline-block;margin-right:8px}
.ph .chip{background:transparent;box-shadow:none;border:0;color:#fff;padding:0}
.foot{background:#000;color:#fff;padding:70px 0 50px;font-size:13px}.fg{display:grid;grid-template-columns:1.3fr 1fr 1fr 1.2fr 1.2fr;gap:36px}
.foot p{color:#aaa;max-width:240px}.foot h5{font:700 15px Sora;margin:0 0 14px}.foot a,.foot b{display:block;color:#aaa;margin:7px 0;font-weight:400}.foot b{color:#fff;font-weight:600;margin-top:14px}
.soc{display:flex;gap:10px}.soc svg{padding:9px;box-sizing:content-box;border:1px solid #333;border-radius:50%}
.wa{position:fixed;right:20px;bottom:20px;width:54px;height:54px;border-radius:50%;background:#25d366;display:grid;place-items:center;z-index:60;box-shadow:0 8px 24px #25d36666}
@media(max-width:900px){.nav nav{display:none}.fg{grid-template-columns:1fr 1fr}.jtext{top:24px}.hw h1{max-width:none}.hero{align-items:flex-start;padding-top:20px}}
@media(prefers-reduced-motion:reduce){.in *{animation:none!important}}
`;
