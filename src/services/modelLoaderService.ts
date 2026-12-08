/**
 * Service สำหรับจัดการการโหลดโมเดลเมือง 3D (.glb/.gltf) และแผนที่ 2D ความละเอียดสูงในอนาคต
 * ปัจจุบันทำหน้าที่เป็น Placeholder เพื่อรองรับการสวมทับโมเดลเรขาคณิตจำลองได้ทันที
 */

export interface ExternalModelConfig {
  buildingId: string;
  modelUrl: string; // เช่น '/models/academic_building_1.glb'
  scale?: [number, number, number];
  rotation?: [number, number, number];
}

export interface External2DMapConfig {
  imageUrl: string; // เช่น '/maps/campus_topdown_hd.png'
  width: number;
  height: number;
}

/**
 * โหลดโมเดล 3D ภายนอก (.glb / .gltf) สำหรับอาคารแต่ละหลัง
 * TODO: เชื่อมต่อกับ useGLTF จาก @react-three/drei หรือ GLTFLoader จาก three/examples/jsm/loaders/GLTFLoader
 */
export const loadExternalModel = async (
  config: ExternalModelConfig
): Promise<{ loaded: boolean; url: string }> => {
  console.log(
    `[MODEL LOADER PLACEHOLDER] เตรียมโหลดโมเดล 3D สำหรับ ${config.buildingId}: ${config.modelUrl}`
  );
  return Promise.resolve({ loaded: false, url: config.modelUrl });
};

/**
 * โหลดแผนที่พื้นหลัง 2D ความละเอียดสูง (SVG / GeoTIFF / PNG)
 * TODO: นำ URL ที่ได้ไปเรนเดอร์เป็น <image> ใต้ Layer ถนนและอาคารใน City2DView.tsx
 */
export const loadExternal2DMap = async (
  config: External2DMapConfig
): Promise<{ loaded: boolean; url: string }> => {
  console.log(
    `[2D MAP PLACEHOLDER] เตรียมโหลดแผนที่ 2D ความละเอียดสูง: ${config.imageUrl}`
  );
  return Promise.resolve({ loaded: false, url: config.imageUrl });
};
