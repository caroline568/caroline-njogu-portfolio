import * as THREE from "three";

const canvas = document.getElementById("hero-canvas");
const frame = document.querySelector(".portrait-frame");

if (canvas && frame) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance"
    });
  } catch (error) {
    frame.classList.add("webgl-fallback");
  }

  if (renderer) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, 7);

    const sculpture = new THREE.Group();
    scene.add(sculpture);

    const chrome = new THREE.MeshPhysicalMaterial({
      color: 0xc7d2d7,
      metalness: 0.92,
      roughness: 0.16,
      clearcoat: 0.8,
      clearcoatRoughness: 0.12,
      side: THREE.DoubleSide
    });

    const darkChrome = new THREE.MeshPhysicalMaterial({
      color: 0x3d484d,
      metalness: 0.88,
      roughness: 0.24,
      clearcoat: 0.5
    });

    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.55, 2),
      new THREE.MeshPhysicalMaterial({
        color: 0xaebfc6,
        metalness: 0.72,
        roughness: 0.23,
        wireframe: false,
        clearcoat: 1
      })
    );
    core.scale.set(0.9, 1.16, 0.72);
    sculpture.add(core);

    const wire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.86, 2),
      new THREE.MeshBasicMaterial({
        color: 0xe4edf0,
        wireframe: true,
        transparent: true,
        opacity: 0.16
      })
    );
    wire.scale.set(0.92, 1.18, 0.74);
    sculpture.add(wire);

    const rings = new THREE.Group();
    const ringGeometry = new THREE.TorusGeometry(2.1, 0.018, 8, 180);
    for (let i = 0; i < 5; i += 1) {
      const ring = new THREE.Mesh(ringGeometry, i % 2 ? darkChrome : chrome);
      ring.rotation.x = 0.95 + i * 0.11;
      ring.rotation.y = i * 0.58;
      ring.rotation.z = i * 0.22;
      ring.scale.setScalar(0.82 + i * 0.08);
      rings.add(ring);
    }
    sculpture.add(rings);

    const particleCount = window.matchMedia("(max-width: 640px)").matches ? 180 : 420;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      const radius = 2.5 + Math.random() * 2.8;
      const angle = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 5;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleField = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({
        color: 0xc9d8de,
        size: 0.018,
        transparent: true,
        opacity: 0.48,
        sizeAttenuation: true
      })
    );
    scene.add(particleField);

    scene.add(new THREE.HemisphereLight(0xdceaf0, 0x111418, 1.6));
    const keyLight = new THREE.DirectionalLight(0xf4fbff, 4);
    keyLight.position.set(-3, 4, 5);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x9abeca, 16, 12);
    rimLight.position.set(4, -2, 3);
    scene.add(rimLight);

    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;

    frame.addEventListener("pointermove", (event) => {
      const rect = frame.getBoundingClientRect();
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    });
    frame.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
    });

    function resize() {
      const rect = canvas.getBoundingClientRect();
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
    }

    function render() {
      pointerX += (targetX - pointerX) * 0.035;
      pointerY += (targetY - pointerY) * 0.035;

      if (!reducedMotion) {
        sculpture.rotation.y += 0.0018;
        sculpture.rotation.x = pointerY * 0.12;
        sculpture.rotation.z = pointerX * 0.05;
        rings.rotation.z += 0.0008;
        particleField.rotation.y -= 0.00012;
      }

      sculpture.position.x = pointerX * 0.16;
      sculpture.position.y = -pointerY * 0.12;
      camera.position.x = pointerX * 0.12;
      camera.position.y = pointerY * -0.08;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);

      if (!reducedMotion) {
        requestAnimationFrame(render);
      }
    }

    resize();
    render();
    window.addEventListener("resize", resize);
  }
}
