export interface SectionConfig {
  carPath: string;
  fogColor: number;
  floorColor: number;
  lightColors: {
    key: number;
    rim: number;
    bounce: number;
  };
  label: string;
  tagline: string;
}

export const sections: SectionConfig[] = [
  {
    carPath: "/models/audi_gt/scene.gltf",
    fogColor: 0x000011,
    floorColor: 0x0a0a1a,
    lightColors: {
      key: 0xffffff,
      rim: 0x0000ff,
      bounce: 0xff0000,
    },
    label: "Audi GT",
    tagline: "Vroom Vroom Ngeeng.",
  },
  {
    carPath: "/models/liberal_wrx/scene.gltf",
    fogColor: 0x110500,
    floorColor: 0x1a0800,
    lightColors: {
      key: 0xffffff,
      rim: 0xff4400,
      bounce: 0xff8800,
    },
    label: "Liberal WRX",
    tagline: "Vroom Ngeeng Vroom.",
  },
  {
    carPath: "/models/mazzanti_evantra/scene.gltf",
    fogColor: 0x050011,
    floorColor: 0x0a0518,
    lightColors: {
      key: 0xffffff,
      rim: 0xaa00ff,
      bounce: 0x00ffcc,
    },
    label: "Mazzanti Evantra",
    tagline: "Ngeeng Vroom Vroom.",
  },
];
