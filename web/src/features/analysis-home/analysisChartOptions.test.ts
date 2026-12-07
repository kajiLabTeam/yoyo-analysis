import { describe, expect, it } from 'vitest';

import {
  createLoopPlotOption,
  createProHeatmapOption,
  createRadarOption,
  createSelfHeatmapOption,
} from './analysisChartOptions';

describe('createRadarOption', () => {
  it('指標ごとに 0〜5 の軸を作る', () => {
    const option = createRadarOption({ labels: ['a', 'b', 'c'], values: [1, 2, 3] });

    expect(option).toMatchObject({
      radar: {
        indicator: [
          { name: 'a', max: 5 },
          { name: 'b', max: 5 },
          { name: 'c', max: 5 },
        ],
      },
    });
  });
});

describe('createLoopPlotOption', () => {
  const loopPlot = {
    axis: 'gy',
    time: [0, 0.1, 0.2, 0.3],
    gyro: [1, 5, -2, 0],
    peaks: [1],
    valleys: [2],
    loops: [[0, 2]] as [number, number][],
  };

  it('ピークと谷の番号を [時刻, 値] の点にする', () => {
    const option = createLoopPlotOption(loopPlot);

    expect(option).toMatchObject({
      series: [{}, { name: 'ピーク', data: [[0.1, 5]] }, { name: '谷', data: [[0.2, -2]] }],
    });
  });

  it('ループ区間を時刻の帯にする', () => {
    const option = createLoopPlotOption(loopPlot);

    expect(option).toMatchObject({
      series: [{ markArea: { data: [[{ xAxis: 0 }, { xAxis: 0.2 }]] } }, {}, {}],
    });
  });
});

describe('createSelfHeatmapOption', () => {
  it('行列の各要素を [列, 行, 値] にする', () => {
    const option = createSelfHeatmapOption([
      [0, 1],
      [1, 0],
    ]);

    expect(option).toMatchObject({
      series: [
        {
          data: [
            [0, 0, 0],
            [1, 0, 1],
            [0, 1, 1],
            [1, 1, 0],
          ],
        },
      ],
    });
  });

  it('色の範囲を値の最小と最大にする', () => {
    const option = createSelfHeatmapOption([
      [0, 4],
      [4, 0],
    ]);

    expect(option).toMatchObject({ visualMap: { min: 0, max: 4 } });
  });
});

describe('createProHeatmapOption', () => {
  it('ループごとの値を 1 行に並べる', () => {
    const option = createProHeatmapOption([10, 20]);

    expect(option).toMatchObject({
      xAxis: { data: ['1', '2'] },
      series: [
        {
          data: [
            [0, 0, 10],
            [1, 0, 20],
          ],
        },
      ],
    });
  });
});
