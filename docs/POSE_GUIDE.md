# 새 표정·행동 만들기 가이드 (밤새미 · 김출근)

기존 표정 중 대사와 맞는 게 없을 때만 새로 만든다. 한 화에 새 표정은 최대 2개.

## 어디를 고치나
1. `src/chars.jsx`
   - 밤새미: `export function Owl(...)` 의 `switch (pose)` 에 `case "새키":` 추가 (`default: // explain` 바로 위)
   - 김출근: `export function Kim(...)` 의 `switch (pose)` 에 `case "새키":` 추가 (`default: // question` 바로 위)
   - 맨 아래 `OWL_POSES` / `KIM_POSES` 배열에 `["새키", "한국어 설명"]` 추가
2. `scripts/render.py` 의 `OWL` / `KIM` 집합에 새 키 추가
3. `npm i` (처음 한 번) → `node build.mjs` → `python3 scripts/preview_poses.py owl:새키` 로 확인

키 이름: 영어 소문자와 밑줄(예: `rain_check`). 기존 키와 겹치지 않게.

## 반드시 지킬 그림체 규칙
- 몸체는 절대 다시 그리지 말고 기존 부품을 조합한다.
  - 밤새미: `face(눈, 부리, {heavy, bigCheek})` 로 몸·얼굴을 먼저 깔고 위에 날개·소품을 얹는다.
  - 김출근: `<KimBody accent={accent} />` → 팔 `<Limb .../>` → `<Antennae type/>` → `<Head />` → 눈/입/볼 순서. (손이 얼굴 앞에 와야 하면 Head 다음에 Limb)
- 선: 짙은 갈색 `INK`(#2D2424), 굵기 5, 둥근 끝 → 스타일 객체 `{...L}` (채움 없음은 `{...LN}`)
- 색: 파스텔. 새 색을 쓸 때도 채도 낮은 밝은 색. 강조색은 `accent`(장 분위기 색)를 쓴다.
- 좌표계: 캐릭터 상자 500 x 560. 상자 밖으로는 최대 80px까지만(소품·효과).
- 글자(text 요소)는 넣지 않는다. 물음표·느낌표 같은 기호도 path로 그린다.
- 피, 상처, 잔인한 묘사, 실존 브랜드 로고 금지.

## 쓸 수 있는 부품
공통 소품: `Sweat{x,y,s}` 땀방울, `Sparkle{x,y,s,fill}` 반짝, `Coffee{x,y,r,s,straw}` 아이스아메리카노,
`Phone{x,y,r,s,accent,trend}` 차트 보이는 폰, `QMark{x,y,s,r,color}` 물음표, `Zz{x,y,s}` 졸음, `Puff{x,y,s}` 김/구름,
`ChartLine{trend,x,y,w,h,color,sw}` 차트선, `Confetti` 폭죽 조각, `star(cx,cy,R,r)` 별 path

밤새미
- 기준점: 눈 중심 (188,282) (312,282), 부리 (250,320), 몸 중심 (250,330), 정수리 y≈135, 발 y≈526
- 날개: `<Wing x={98} y={305} r={각도} />`(왼쪽), `<Wing x={402} y={305} r={각도} />`(오른쪽). 날개 끝 위치 = (x - 128·sin r, y + 128·cos r)
  - r=0 아래로 늘어짐, 왼날개 r≈140 위로 번쩍, 오른날개 r≈-140 위로 번쩍, 오른날개 r≈-100 오른쪽으로 뻗기
- 눈 type: calm, tired, shock, star, closed, sleep, wink, bright, smile, squint, spiral
- 부리 type: normal, shock(벌림), happy(웃으며 벌림)
- `face(...)` 의 opts: heavy(진한 다크서클), bigCheek(큰 볼터치)

김출근
- 기준점: 머리 중심 (250,228) 반지름≈120, 눈 (205,245) (295,245), 입 (250,300), 어깨 (182,356) (318,356), 몸통 y 330~500, 발 y≈544
- 팔: `<Limb d="M184 358 Q... ..." hx={손x} hy={손y} />` (2차 곡선 한 번으로)
- 눈 type: dots, wide, happy, cry, blank, up, side, fire, teary
- 입 type: smile(기본), shock, grin, wail, flat, o, teeth, fierce, wavy
- 더듬이 type: normal, up, droop, bent

## 확인 기준 (preview_poses.py 시트로 볼 것)
- 기존 표정들과 나란히 놓아도 같은 캐릭터로 보이는가(몸 비율·색·선 굵기)
- 부품이 얼굴을 가리거나 이상하게 겹치지 않는가, 상자 밖으로 과하게 나가지 않는가
- 상승(빨강)·하락(파랑) 강조색 모두에서 자연스러운가
- 하나라도 어색하면 고치고, 두 번 고쳐도 어색하면 새 표정을 버리고 가장 가까운 기존 표정을 쓴다.

## 장소 배경 (참고)
컷마다 `"bg"`: none(기본) / subway 출근길 지하철 / office 사무실 / bedroom 새벽 침실 / cafe 카페 / rain 비 오는 거리 / auto(표정에 맞춰 자동).
배경은 src/cut.jsx 의 Backdrop 에 있다. 새 배경을 만들 때도 연한 선화(투명도 낮게), 글자 없이, y 560~1200 영역 안에서만.


## 옆모습·뒷모습 새 표정 만들기 (조립식)
- 몸체를 새로 그리지 말고 조립 부품만 조합해서 switch에 case 추가:
  - 밤새미: `<OwlSide eye="open|happy|shock|teary|tired" beak="closed|open" wing="down|up|point" droop extra={...} />`, `<OwlBack wing="down|wave" slump extra={...} />`
  - 김출근: `<KimSide eye="dot|happy|wide|teary|blank" mouth="flat|open|smile|wail" arm="down|phone|point|scratch|fist" ant="normal|up|droop" accent={accent} trend={trend} extra={...} />`, `<KimBack arms="down|phone" ant="normal|up|droop" slump accent={accent} trend={trend} extra={...} />`
- extra에는 기존 소품(Sweat, Sparkle, QMark, Zz, Coffee 등)을 넣는다. 키 이름은 side_xxx / back_xxx.
- 옆모습은 오른쪽을 본다(왼쪽은 렌더러가 좌우 반전). 소품은 얼굴 앞(오른쪽)에 두고 얼굴을 가리지 않게.
- OWL_POSES/KIM_POSES, scripts/render.py 의 OWL/KIM 집합에도 추가하고 preview_poses.py로 확인.
