import { useEffect, useRef } from 'react';
import {
  AmbientLight,
  Clock,
  DirectionalLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';
import { ViewHelper } from 'three/addons/helpers/ViewHelper.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';

import { calculateModelQuaternion } from '../fingerOrientation';
import type { SensorQuaternion } from '../fingerOrientation';

interface FingerModelViewProps {
  quaternion: SensorQuaternion;
  /** 基準にする姿勢．この姿勢のときにモデルが補正後の向きになる */
  reference: SensorQuaternion;
  height: number;
}

const MODEL_URL = '/models/nakayubi.stl';
const MODEL_SCALE = 6;
const CAMERA_DISTANCE = 120;

interface SceneHandle {
  render: (quaternion: SensorQuaternion, reference: SensorQuaternion) => void;
  dispose: () => void;
}

function createScene(
  container: HTMLElement,
  height: number,
  onModelLoaded: () => void,
): SceneHandle {
  const width = container.clientWidth || 1;
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(width, height);
  // 軸ギズモを重ねて描くため，自動の消去は止めて描画のたびに自分で消す
  renderer.autoClear = false;
  container.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(45, width / height, 0.1, 1000);
  camera.position.set(0, 0, CAMERA_DISTANCE);
  const light = new DirectionalLight(0xffffff, 1);
  light.position.set(50, 50, 100);
  scene.add(light, new AmbientLight(0x888888));

  let lastQuaternion: SensorQuaternion | null = null;
  let lastReference: SensorQuaternion | null = null;

  const material = new MeshStandardMaterial({ color: 0xffc9b1, roughness: 0.7, metalness: 0 });
  let model: Mesh | null = null;
  let isDisposed = false;
  new STLLoader().load(MODEL_URL, (geometry) => {
    if (isDisposed) {
      geometry.dispose();
      return;
    }
    geometry.center();
    model = new Mesh(geometry, material);
    model.scale.setScalar(MODEL_SCALE);
    scene.add(model);
    onModelLoaded();
  });

  const controls = new OrbitControls(camera, renderer.domElement);
  // 左下に，X が赤，Y が緑，Z が青の軸ギズモを出す．軸をクリックするとその軸に沿った視点に切り替わる
  const viewHelper = new ViewHelper(camera, renderer.domElement);
  viewHelper.center = controls.target;
  viewHelper.setLabels('X', 'Y', 'Z');
  const clock = new Clock();
  let animationFrame = 0;

  function draw() {
    if (lastQuaternion && lastReference) {
      model?.setRotationFromQuaternion(calculateModelQuaternion(lastQuaternion, lastReference));
    }
    renderer.clear();
    renderer.render(scene, camera);
    viewHelper.render(renderer);
  }

  // 視点が切り替わる間だけ，フレームごとにカメラを動かして描き直す
  function animateView() {
    viewHelper.update(clock.getDelta());
    controls.update();
    draw();
    if (viewHelper.animating) animationFrame = requestAnimationFrame(animateView);
  }

  function handleClick(event: MouseEvent) {
    if (!viewHelper.handleClick(event)) return;
    clock.getDelta();
    animationFrame = requestAnimationFrame(animateView);
  }

  // ドラッグで視点を動かしたときも描き直す
  controls.addEventListener('change', draw);
  renderer.domElement.addEventListener('click', handleClick);

  return {
    render(quaternion, reference) {
      lastQuaternion = quaternion;
      lastReference = reference;
      draw();
    },

    dispose() {
      isDisposed = true;
      cancelAnimationFrame(animationFrame);
      renderer.domElement.removeEventListener('click', handleClick);
      viewHelper.dispose();
      controls.dispose();
      model?.geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

export function FingerModelView({ quaternion, reference, height }: FingerModelViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<SceneHandle | null>(null);
  const latestRef = useRef({ quaternion, reference });
  latestRef.current = { quaternion, reference };

  // WebGL の描画先は React の外にあるため，マウント時に作り，アンマウント時に破棄する
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const handle = createScene(container, height, () =>
      handle.render(latestRef.current.quaternion, latestRef.current.reference),
    );
    sceneRef.current = handle;
    handle.render(latestRef.current.quaternion, latestRef.current.reference);
    return () => {
      handle.dispose();
      sceneRef.current = null;
    };
  }, [height]);

  useEffect(() => {
    sceneRef.current?.render(quaternion, reference);
  }, [quaternion, reference]);

  return <div ref={containerRef} style={{ height }} />;
}
