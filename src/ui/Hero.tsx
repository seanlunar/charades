import Svg, { Circle, Ellipse, G, Path, Rect, Text } from 'react-native-svg';
import { color, font } from './theme';

const SKIN = '#7A4526';
const SHADE = '#63351B';

/** A player with the phone on their head. */
export function Hero({ width, word }: { width: number; word: string }) {
  return (
    <Svg width={width} height={width} viewBox="0 0 320 320">
      <Circle cx={160} cy={172} r={146} fill={color.mangoDeep} />
      <Path d="M36 320C40 262 92 246 160 246S280 262 284 320z" fill={color.leaf} />
      {[116, 160, 204].map((x, i) => (
        <Path key={x} d={`M${x - 18} 290l18 -16l18 16l-18 16z`} fill={i % 2 ? '#F58AB0' : color.mango} />
      ))}
      <Path d="M134 214h52v36c0 16 -52 16 -52 0z" fill={SHADE} />
      <Circle cx={94} cy={172} r={15} fill={SHADE} />
      <Circle cx={226} cy={172} r={15} fill={SHADE} />
      <Ellipse cx={160} cy={166} rx={66} ry={72} fill={SKIN} />
      <Path d="M88 132C78 66 118 34 160 34S242 66 232 132C206 110 114 110 88 132z" fill={color.tomato} />
      <Path d="M206 52C214 18 262 14 262 44C262 66 232 74 214 70z" fill="#0A5CA0" />
      <Circle cx={134} cy={172} r={10} fill={color.white} />
      <Circle cx={186} cy={172} r={10} fill={color.white} />
      <Circle cx={134} cy={167} r={5.5} fill={color.ink} />
      <Circle cx={186} cy={167} r={5.5} fill={color.ink} />
      <Path d="M152 190q8 7 16 0" fill="none" stroke={SHADE} strokeWidth={5} strokeLinecap="round" />
      <Path d="M128 204C140 210 180 210 192 204C190 232 130 232 128 204z" fill={color.ink} />
      <Path d="M133 206.500C146 210 174 210 187 206.500L185 214H135z" fill={color.white} />
      <G transform="rotate(-5 160 104)">
        <Rect x={62} y={66} width={196} height={82} rx={14} fill={color.ink} />
        <Rect x={70} y={74} width={180} height={66} rx={8} fill={color.white} />
        <Text x={160} y={119} fontSize={34} fontFamily={font.display} textAnchor="middle" fill={color.ink}>
          {word}
        </Text>
      </G>
      <Path d="M28 262C22 206 30 160 50 132L74 144C60 178 66 214 76 262z" fill={SKIN} />
      <Path d="M292 262C298 206 290 150 270 116L246 130C260 168 254 214 244 262z" fill={SKIN} />
      <Path d="M14 320C14 282 20 254 26 236L80 244C88 268 90 298 88 320z" fill={color.leaf} />
      <Path d="M306 320C306 282 300 254 294 236L240 244C232 268 230 298 232 320z" fill={color.leaf} />
      <Path d="M44 140C38 118 50 104 74 108C86 111 84 124 74 124C82 130 80 148 64 148z" fill={SKIN} />
      <Path d="M276 122C282 102 270 88 246 92C234 95 236 108 246 108C238 114 240 132 256 132z" fill={SKIN} />
    </Svg>
  );
}
