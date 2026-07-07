import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const loader = new GLTFLoader();
export const loadCar = (path: string): Promise<THREE.Group> => {
  return new Promise((res) => {
    loader.load(path, (g) => {
      const car = g.scene;

      const box = new THREE.Box3().setFromObject(car);
      const size = box.getSize(new THREE.Vector3());

      const targetSize = 8;
      const currentSize = Math.max(size.x, size.y, size.z);
      car.scale.setScalar(targetSize / currentSize);

      box.setFromObject(car);
      const newMin = box.min;
      const newCenter = box.getCenter(new THREE.Vector3());

      car.position.x -= newCenter.x;
      car.position.z -= newCenter.z;
      car.position.y -= newMin.y;

      res(car);
    });
  });
};
