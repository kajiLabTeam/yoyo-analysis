import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '#/components/ui/Button';
import { css } from '#/styled-system/css';

import type { SensorQuaternion } from '../fingerOrientation';
import { findFrameIndex } from '../motionPlayback';
import { FingerModelView } from './FingerModelView';

interface FingerMotionViewProps {
  /** 各フレームの時刻．秒．昇順 */
  times: readonly number[];
  /** 各フレームの姿勢．[w, x, y, z] */
  quaternions: readonly SensorQuaternion[];
}

const VIEW_HEIGHT = 360;
const IDENTITY: SensorQuaternion = [1, 0, 0, 0];
const MILLISECONDS_PER_SECOND = 1000;

export function FingerMotionView({ times, quaternions }: FingerMotionViewProps) {
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const duration = times[times.length - 1] ?? 0;
  const frameIndex = findFrameIndex(times, currentTime);
  const quaternion = quaternions[frameIndex] ?? IDENTITY;

  const currentTimeRef = useRef(currentTime);
  currentTimeRef.current = currentTime;

  // 再生中は描画ごとに，経過した実時間ぶん再生位置を進める
  useEffect(() => {
    if (!isPlaying) return;
    let animationFrame = 0;
    let position = currentTimeRef.current;
    let previous = performance.now();
    function tick(now: number) {
      position += (now - previous) / MILLISECONDS_PER_SECOND;
      previous = now;
      if (position >= duration) {
        setCurrentTime(duration);
        setIsPlaying(false);
        return;
      }
      setCurrentTime(position);
      animationFrame = requestAnimationFrame(tick);
    }
    animationFrame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrame);
  }, [isPlaying, duration]);

  function handlePlayToggle() {
    // 終端で再生を押したときは，先頭から再生する
    if (!isPlaying && currentTime >= duration) setCurrentTime(0);
    setIsPlaying(!isPlaying);
  }

  return (
    <div>
      <FingerModelView
        quaternion={quaternion}
        reference={quaternions[0] ?? IDENTITY}
        height={VIEW_HEIGHT}
      />
      <div className={css({ display: 'flex', alignItems: 'center', gap: '12px' })}>
        <Button ariaLabel={isPlaying ? '一時停止' : '再生'} onClick={handlePlayToggle}>
          {isPlaying ? <Pause size={18} /> : <Play size={18} />}
        </Button>
        <input
          type='range'
          aria-label='再生位置'
          className={css({ flex: '1' })}
          min={0}
          max={duration}
          step='any'
          value={currentTime}
          onChange={(event) => setCurrentTime(Number(event.target.value))}
        />
        <span className={css({ fontSize: '13px', color: '#6b7280' })}>
          {currentTime.toFixed(1)} / {duration.toFixed(1)} 秒
        </span>
      </div>
    </div>
  );
}
