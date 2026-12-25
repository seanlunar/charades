import type { ReactElement } from 'react';
import Svg, { Circle, G, Path } from 'react-native-svg';
import type { Motif } from '../data/decks';

const CELL = 48;

function shape(motif: Motif, fill: string, hole: string) {
  switch (motif) {
    case 'rings':
      return (
        <>
          <Circle cx={24} cy={24} r={20} fill={fill} />
          <Circle cx={24} cy={24} r={13} fill={hole} />
          <Circle cx={24} cy={24} r={6} fill={fill} />
        </>
      );
    case 'diamonds':
      return (
        <>
          <Path d="M24 2L46 24L24 46L2 24z" fill={fill} />
          <Path d="M24 13L35 24L24 35L13 24z" fill={hole} />
        </>
      );
    case 'leaves':
      return <Path d="M4 44C4 20 20 4 44 4C44 28 28 44 4 44zM10 38L36 12" fill={fill} stroke={hole} strokeWidth={3} />;
    case 'waves':
      return <Path d="M0 14C12 2 12 2 24 14S36 26 48 14M0 38C12 26 12 26 24 38S36 50 48 38" fill="none" stroke={fill} strokeWidth={8} />;
    case 'zigzag':
      return <Path d="M0 18L12 6L24 18L36 6L48 18M0 42L12 30L24 42L36 30L48 42" fill="none" stroke={fill} strokeWidth={7} />;
  }
}

/** A repeating print in the style of chitenje cloth. */
export function Chitenje({ motif, fill, hole, cols, rows, size = CELL }: { motif: Motif; fill: string; hole: string; cols: number; rows: number; size?: number }) {
  const cells: ReactElement[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cells.push(
        <G key={`${r}-${c}`} transform={`translate(${c * CELL} ${r * CELL})`}>
          {shape(motif, fill, hole)}
        </G>,
      );
    }
  }
  return (
    <Svg width={cols * size} height={rows * size} viewBox={`0 0 ${cols * CELL} ${rows * CELL}`}>
      {cells}
    </Svg>
  );
}
