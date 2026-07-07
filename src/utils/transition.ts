import * as THREE from "three";
import gsap from "gsap";

export const createTransition = () => {
  const orthoCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const scene = new THREE.Scene();

  const geo = new THREE.PlaneGeometry(2, 2);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uLead: { value: 0.0 },
      uTrail: { value: 0.0 },
      uColor: { value: new THREE.Color(0x000000) },
    },
    vertexShader: `
      void main() {
        gl_Position = vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uLead;
      uniform float uTrail;
      uniform vec3 uColor;

      void main() {
        float x = gl_FragCoord.x / 1920.0;

        float lead = smoothstep(uLead - 0.2, uLead, x);
        float trail = smoothstep(uTrail - 0.2, uTrail, x);
        float alpha = (1.0 - lead) - (1.0 - trail);

        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  scene.add(mesh);

  const play = (color: number, onPeak: () => void): Promise<void> => {
    mat.uniforms.uColor.value.setHex(color);
    mat.uniforms.uLead.value = 0;
    mat.uniforms.uTrail.value = 0;

    return new Promise((resolve) => {
      gsap.to(mat.uniforms.uLead, {
        value: 1.2,
        duration: 0.6,
        ease: "power2.in",
        onComplete: () => {
          onPeak();
          gsap.to(mat.uniforms.uTrail, {
            value: 1.2,
            duration: 0.6,
            ease: "power2.in",
            delay: 0.2,
            onComplete: resolve,
          });
        },
      });
    });
  };

  const init = (): Promise<void> => {
    mat.uniforms.uLead.value = 1.2;
    mat.uniforms.uTrail.value = 0;

    return new Promise((resolve) => {
      gsap.to(mat.uniforms.uTrail, {
        value: 1.2,
        duration: 0.6,
        ease: "power2.in",
        delay: 0.2,
        onComplete: resolve,
      });
    });
  };

  return { scene, camera: orthoCamera, play, init };
};
