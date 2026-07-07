import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import gsap from "gsap";

import "./style.css";
import { sections, type SectionConfig } from "./constants/sections";
import { loadCar } from "./utils/loadCar";
import { createTransition } from "./utils/transition";

const canvas = document.querySelector("#canvas")!;

const renderer = new THREE.WebGLRenderer({ antialias: true, canvas });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.8;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.environmentIntensity = 0.3;

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  100,
);

camera.position.set(5, 3, 5);
camera.lookAt(0, 0.5, 0);

const pixelRatio = window.devicePixelRatio;
const width = Math.floor(canvas.clientWidth * pixelRatio);
const height = Math.floor(canvas.clientHeight * pixelRatio);
renderer.setSize(width, height, false);

// Environment
const pmremGenerator = new THREE.PMREMGenerator(renderer);
pmremGenerator.compileEquirectangularShader();
const envTexture = pmremGenerator.fromScene(new RoomEnvironment()).texture;
scene.environment = envTexture;
pmremGenerator.dispose();

// Postprocessing
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.15,
  0.3,
  0.95,
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// Ground
const groundGeometry = new THREE.PlaneGeometry(30, 30);
const groundMaterial = new THREE.MeshStandardMaterial({
  color: 0x111111,
  roughness: 0.1,
  metalness: 0.9,
  envMapIntensity: 1,
});
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xffffff, 4);
keyLight.position.set(-4, 2, 4);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x0000ff, 4);
rimLight.position.set(4, 2, -4);
scene.add(rimLight);

const bounceLight = new THREE.DirectionalLight(0xff0000, 1);
bounceLight.position.set(0, -2, 0);
scene.add(bounceLight);

// State
let currentSection = 0;
let isTransitioning = false;
let currentCar: THREE.Group | null = null;
const carModels: THREE.Group[] = [];
const transition = createTransition();

const updateElement = (config: SectionConfig) => {
  const rimHex = `#${new THREE.Color(config.lightColors.rim).getHexString()}`;
  document.documentElement.style.setProperty("--theme-color", rimHex);
  document.querySelector(".car-label")!.textContent = config.label;
  document.querySelector(".tagline")!.textContent = config.tagline;
};

const transitionToSection = async (index: number) => {
  if (isTransitioning || index === currentSection) return;
  isTransitioning = true;

  const config = sections[index];
  const fogColor = new THREE.Color(config.fogColor);
  const floorColor = new THREE.Color(config.floorColor);
  const rimColor = new THREE.Color(config.lightColors.rim);
  const bounceColor = new THREE.Color(config.lightColors.bounce);

  await transition.play(config.fogColor, () => {
    // Swap colors
    (scene.fog as THREE.FogExp2).color.set(fogColor);
    groundMaterial.color.set(floorColor);
    rimLight.color.set(rimColor);
    bounceLight.color.set(bounceColor);

    // Swap cars — just visibility
    if (currentCar) currentCar.visible = false;
    currentCar = carModels[index];
    currentCar.visible = true;

    // Update UI
    updateElement(config);
    document.querySelectorAll(".dot").forEach((dot, i) => {
      dot.classList.toggle("active", i === index);
    });
  });

  currentSection = index;
  isTransitioning = false;
};

// Dot indicators click
document.querySelectorAll(".dot").forEach((dot, i) => {
  dot.addEventListener("click", () => transitionToSection(i));
});

// Mouse
const mouse = { x: 0 };
const target = { x: 0 };
let touchStartY = 0;

window.addEventListener("touchstart", (e) => {
  touchStartY = e.touches[0].clientY;
});

window.addEventListener("touchend", (e) => {
  if (isTransitioning) return;
  const deltaY = touchStartY - e.changedTouches[0].clientY;

  if (deltaY > 50 && currentSection < sections.length - 1) {
    transitionToSection(currentSection + 1);
  } else if (deltaY < -50 && currentSection > 0) {
    transitionToSection(currentSection - 1);
  }
});

window.addEventListener("wheel", (e) => {
  if (isTransitioning) return;

  if (e.deltaY > 0 && currentSection < sections.length - 1) {
    transitionToSection(currentSection + 1);
  } else if (e.deltaY < 0 && currentSection > 0) {
    transitionToSection(currentSection - 1);
  }
});

window.addEventListener("mousemove", (e) => {
  mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
});

window.addEventListener("keydown", (e) => {
  if (isTransitioning) return;

  if (e.key === "ArrowDown" && currentSection < sections.length - 1) {
    transitionToSection(currentSection + 1);
  } else if (e.key === "ArrowUp" && currentSection > 0) {
    transitionToSection(currentSection - 1);
  }
});

window.addEventListener("resize", () => {
  const width = Math.floor(canvas.clientWidth * pixelRatio);
  const height = Math.floor(canvas.clientHeight * pixelRatio);
  renderer.setSize(width, height, false);
  camera.aspect = canvas.clientWidth / canvas.clientHeight;
  camera.updateProjectionMatrix();
  composer.setSize(width, height);
});

const initScene = async () => {
  const config = sections[0];

  // Fake smooth progress crawls to 90%
  const progress = { value: 0 };
  const loaderText = document.querySelector(".loader-text");

  gsap.to(progress, {
    value: 90,
    duration: 2.5,
    ease: "power2.out",
    onUpdate: () => {
      if (loaderText) {
        loaderText.textContent = `LOADING ${Math.round(progress.value)}%`;
      }
    },
  });

  // Actually load all cars in parallel
  const loaded = await Promise.all(sections.map((s) => loadCar(s.carPath)));

  // Jump to 100% when done
  await gsap.to(progress, {
    value: 100,
    duration: 0.3,
    ease: "none",
    onUpdate: () => {
      if (loaderText) {
        loaderText.textContent = `LOADING ${Math.round(progress.value)}%`;
      }
    },
  });

  // Small pause at 100% so user sees it
  await gsap.delayedCall(0.3, () => {});

  // Add all to scene
  loaded.forEach((car, i) => {
    carModels.push(car);
    scene.add(car);
    car.visible = i === 0;
  });

  currentCar = carModels[0];

  // Set initial scene colors
  scene.fog = new THREE.FogExp2(config.fogColor, 0.04);
  groundMaterial.color.setHex(config.floorColor);
  rimLight.color.setHex(config.lightColors.rim);
  bounceLight.color.setHex(config.lightColors.bounce);

  // Set initial UI
  updateElement(config);

  // Hide loader
  document.querySelector(".loader")?.classList.add("loaded");
  transition.init();
};

const animate = () => {
  if (currentCar) {
    target.x += (mouse.x - target.x) * 0.05;
    currentCar.rotation.y = (target.x * Math.PI) / 2;
  }

  composer.render();

  renderer.autoClear = false;
  renderer.render(transition.scene, transition.camera);
  renderer.autoClear = true;

  requestAnimationFrame(animate);
};

initScene();
animate();
