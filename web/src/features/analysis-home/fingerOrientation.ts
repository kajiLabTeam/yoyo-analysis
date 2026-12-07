import { Euler, MathUtils, Quaternion } from 'three';

/** センサーのクォータニオン．[w, x, y, z] */
export type SensorQuaternion = readonly [number, number, number, number];

// モデルの向きをセンサーの座標系に合わせる補正．元のアプリと同じ値
const MODEL_FIX = new Quaternion().setFromEuler(
  new Euler(MathUtils.degToRad(90), MathUtils.degToRad(180), MathUtils.degToRad(-270)),
);

/** センサーのクォータニオンを，Three.js の座標系（x, -z, y, w）に入れ替える． */
function toThreeQuaternion([w, x, y, z]: SensorQuaternion): Quaternion {
  return new Quaternion(x, -z, y, w);
}

/** 基準にしたフレームからの相対的な回転を，モデルの向きの補正を掛けて返す． */
export function calculateModelQuaternion(
  current: SensorQuaternion,
  reference: SensorQuaternion,
): Quaternion {
  const relative = toThreeQuaternion(reference).invert().multiply(toThreeQuaternion(current));
  return MODEL_FIX.clone().multiply(relative);
}
