# mini ICN

**▶ Open the site: https://sgpp-235.github.io/mini-icn/**

[![Open mini ICN](https://img.shields.io/badge/mini%20ICN-open%20the%20live%20map-d23a2c?style=for-the-badge)](https://sgpp-235.github.io/mini-icn/)

A small, game-like live map of Incheon International Airport (ICN). The camera is a fixed oblique view, and the style is a gritty pixel look. Everything is drawn from map data, without satellite photos.

Live aircraft are drawn from public ADS-B data, and the weather comes from Open-Meteo. When no live source can be reached, the page runs a simulation on the real taxiway network.

## Run it

It is a static page: `index.html` loads `map.json`, `hill.png` and `sea.png` from the same folder.

- **GitHub Pages**: open Settings → Pages, then deploy from the `main` branch, root folder.
- **Locally**: `python3 -m http.server`, then open http://localhost:8000. Opening the file directly does not work, because the page fetches `map.json`.

## Live data

| What | Source | Notes |
|---|---|---|
| Aircraft positions | [adsb.fi](https://adsb.fi/), [airplanes.live](https://airplanes.live/), [adsb.lol](https://adsb.lol/), [OpenSky Network](https://opensky-network.org/) | Tried in that order, every 8 s (OpenSky every 15 s, anonymous daily budget per visitor), within about 40 NM of ICN. Free, non-commercial use. Hover the status chip to see why a source failed. |
| Origin and destination | adsb.lol route set | Filled in per callsign. |
| Weather, sunrise and sunset | [Open-Meteo](https://open-meteo.com/) (CC BY 4.0) | Refreshed every 10 min. |

None of the public ADS-B APIs (adsb.lol, adsb.fi, airplanes.live, OpenSky) sends CORS headers, so a browser page on another site cannot read them directly.

**Stands (v38).** If the repository secret `ICN_API_KEY` holds a data.go.kr key for [인천국제공항공사_항공기 운항 현황 상세 조회](https://www.data.go.kr/data/15140153/openapi.do), the collector also asks that API every ~10 minutes (2 calls) for arrivals and departures with stand, gate, registration and type, and adds them to `live.json`. The page matches them to live aircraft and parks the rest at their stands.

**GitHub Actions collection (v37, v39).** The workflow `.github/workflows/live.yml` runs `tools/live-collect.mjs`. GitHub runs scheduled workflows late or skips them, so since v39 each run lasts about 5 h 40 min and then starts the next run itself (the hourly schedule only restarts the chain if it breaks). It saves a snapshot of the aircraft around ICN every 30 s as `live.json` on the `live` branch (one commit, force-pushed, so the branch stays small). The page reads it from `raw.githubusercontent.com` (CORS allowed), falling back to the GitHub contents API. Snapshots arrive 1–5 minutes late (GitHub's scheduler and the raw file cache), so the page moves each airborne plane on by its speed and track for the age of the snapshot. If no new data comes, each aircraft carries on in the simulation from its last report (arrivals land and taxi to their stand, departures climb away) and live data is tried again every 2 minutes. No account or secret is needed: the workflow uses the built-in `GITHUB_TOKEN`. See runs in the repository's **Actions** tab. GitHub pauses scheduled workflows after 60 days without repository activity; re-enable it there (or push any commit).

As a further fallback, since v35 the page falls back to free public relays (allorigins, codetabs, corsproxy.io) automatically, and keeps retrying live data every 2 minutes while it shows the simulation. Public relays can be slow or go down, so for a dependable feed (or if the status chip at the bottom left still shows "시뮬레이션 항공편"), deploy the small proxy in `proxy/worker.js` (Cloudflare Workers, free plan). Then open the page as:

```
https://<you>.github.io/mini-icn/?api=https://<your-worker>.workers.dev
```

### Cloudflare Worker 만들기 (한국어)

1. https://dash.cloudflare.com 에 가입하고 로그인합니다. 무료 요금제면 충분합니다.
2. 왼쪽 메뉴에서 **Workers & Pages** → **Create** → **Create Worker**(Hello World)를 고르고, 이름을 `mini-icn-proxy`로 정한 뒤 **Deploy**를 누릅니다.
3. **Edit code**를 누르고, 기존 코드를 모두 지운 다음 `proxy/worker.js` 내용을 붙여 넣고 **Deploy**를 누릅니다.
4. 주소(`https://mini-icn-proxy.<계정이름>.workers.dev`)를 브라우저로 열어 "mini ICN proxy is running"이 나오면 됩니다.
5. 사이트를 `https://sgpp-235.github.io/mini-icn/?api=<그 주소>`로 열면 실시간 항공편이 나옵니다.

You can also set `window.MINI_ICN_API` in a script before the page's own script runs.

## Files

- `index.html` is the whole app (HTML, CSS and JS in one file). It is built from `src/` with `src/build.sh`.
- `map.json` holds the vector map within 21.5 km of the airport (Overture Maps 2026-11-18, local metres, delta-encoded).
- `hill.png` is the hillshade and `sea.png` the shallow-water and tidal-flat tint.
- `tools/` holds the Python scripts that produced the data, kept for reference. They were written for a one-off sandbox, so their paths need adjusting before they run anywhere else.
- `docs/HANDOFF.md` (한국어) explains the structure, the build and release steps, the map pipeline and the rules this project follows. Read it before continuing the work elsewhere.
- `test/` holds the preview and motion-check scripts (Playwright); see `test/README.md`.

## 업데이트 기록

버전별 주요 변경 사항입니다. 최신 버전이 위에 있습니다.

| 버전 | 날짜 | 내용 |
|---|---|---|
| v66 | 2026-12-18 | 교통센터와 터미널을 잇는 공중 다리를 모두 이어 붙임. 제1교통센터의 유리 통로 3개는 도로 앞에서 끊겨 있었고 가운데 하나는 교통센터에도 닿지 않았는데, 이제 모두 건물 안에서 시작해 끝의 유리 계단탑에서 출발층 도로 위 15 m 높이의 유리 다리로 이어져 터미널 벽까지 들어감(각 75 m, 기둥 한 쌍씩). 제2교통센터의 흰 연결통로도 출발층 도로에서 끝나지 않고 그 위 12 m 높이로 터미널 벽까지 이어짐(97 m). 제1교통센터를 터미널 중심선 기준으로 좌우 대칭으로 다시 만듦: 윤곽(최대 2.5 m 이동), 양쪽 유리 볼트(크기가 달랐음), 가장 높은 지붕 위치(중심선에서 16 m 벗어나 있었음), 머리 앞면과 창, 유리 삼각형, 날개 유리 띠, 통로가 모두 거울상으로 맞음. 다리 밑을 지나는 차가 다리 위로 그려지던 문제도 함께 고침 |
| v65 | 2026-12-18 | 제2여객터미널 교통센터를 조감도와 사진에 맞춰 새로 만듦. 16 m 높이의 밋밋한 상자였던 것을, 터미널 쪽 두 날개 끝이 6 m까지 내려오고 가운데가 21 m로 솟는 아치, 반대쪽으로 둥글게 모이는 뱃머리, 29 m 높이의 볼록한 마름모 격자 지붕으로 바꿈. 지붕은 층층이 쌓은 조각이 아니라 높이 격자에서 만든 매끈한 곡면 한 장으로 그리고, 가장자리에 흰 테두리와 초록 선, 처마 밑 흰 띠를 두름. 꼭대기에는 물방울 모양 천창(청록 유리 타원, 흰 테와 흰 덮개)을 얹음. 지붕 밑에는 창살이 있는 유리벽을 세웠고, 아치 밑으로 지나는 승하차 도로의 차량이 지붕 너머로 보임. 출발층 고가도로에서 입구로 들어가는 흰 연결통로(56 m)를 추가. 밤에는 천창과 유리벽이 빛남. 항공 사진은 높은 지붕이 옆으로 누워 찍히므로 관제탑으로 기울기를 재서 크기(길이 133 m, 폭 86 m)를 바로잡음 |
| v64 | 2026-12-18 | 제1여객터미널 교통센터 지붕 위의 달걀 모양 구조물(포드)을 건물 중심선 위로 옮기고 방향을 중심선에 맞춤. 항공 사진에서 자리를 읽을 때 높은 구조물이 옆으로 누워 찍힌 탓에 중심에서 17 m 벗어나고 12° 틀어져 있었음. 지붕에서 6.5 m 띄워 기둥과 그림자가 보이게 하고, 표면 줄무늬도 새 방향을 따름. |
| v63 | 2026-12-18 | 인천대교·영종대교 다시 제작. 두 대교를 직선 모형 대신 실제 도로 선형을 따라가는 상판으로 바꾸고(인천대교는 13 km 전 구간의 굽은 선형과 높이 변화, 영종대교는 2.9 km), 주경간을 위성 사진에서 잰 실제 주탑 위치로 옮김(인천대교 18 m, 영종대교 74 m). 인천대교: 주경간 아래에 도로가 한 번 더 그려지던 문제 해결, 높이 238.5 m 역Y형 주탑과 부채꼴 케이블(면마다 26가닥 × 양쪽), 주탑 기초와 둘레의 선박 충돌 방지공, 변단면 접속교와 50 m 간격 고가 교각, 영종도·송도 쪽 끝이 접속 도로와 같은 높이로 이어짐. 영종대교: 2층 트러스(아래층 철도는 상판 밑으로), 문형 주탑과 안쪽으로 모이는 3차원 주케이블·행어, 주탑 케이슨, 양쪽 육지 경사로가 지상 고속도로와 이어짐, 아래층 도로의 차량은 보이지 않음. 상판·주탑·교각 그림자, 밤에는 난간 조명 줄과 주탑 투광, 케이블 조명, 항공장애등. 차량은 대교의 종단 높이를 그대로 따라 달림. |
| v62 | 2026-12-18 | 교통센터·터미널 다시 제작, 서치라이트 수정. 교통센터: 설계 모형 사진에 맞춰 다시 모델링(철도 입구 위로 높이 솟은 머리와 눈 모양 창 띠, 뒤로 낮아지는 지붕과 부채꼴 유리 지붕, 반원통 날개 위 유리 띠, 기둥 위 렌즈 모양 포드, 마름모 격자 유리 볼트와 은색 돔). 제1여객터미널: 위성 사진·조감도와 견주어 좌우가 4~9 m 어긋나 있던 윤곽을 좌우 대칭으로 맞춤, 실제보다 60 m 깊고 중심이 어긋나 있던 은색 볼트 지붕을 실제 크기(깊이 92 m, 13칸)로 다시 만들고 그 뒤 청록 지붕을 65 m 폭으로 고르게 맞춤, 청록 지붕 중심선의 채광창과 마스트 추가. 탑승동: 중앙 볼트 지붕, 채광창·마스트 추가. 제2여객터미널: 탑승동 연결부에서 건물 밖으로 튀어나와 있던 지붕선 수정. 밤: 항공기 착륙등 불빛이 기수 앞이 아니라 옆으로 70° 돌아간 곳에 그려지던 오류를 고치고 기수 앞으로 퍼지는 빔으로 바꿈 |
| v61 | 2026-12-18 | 차량 겹침·교통센터·끊김 개선. 차량: 건물 밑이나 뒤를 지나는 구간에서는 차량을 그리지 않아 지붕 위를 달리는 것처럼 보이던 것을 없앰, 항공기 날개 밑·뒤에 있는 차량은 항공기보다 먼저 그림, 주기장 작업 차량은 서 있는 항공기 앞에서 돌아서고 지나가는 항공기는 기다림. 제1여객터미널 교통센터를 실제 건물에 맞춰 다시 모델링(낮은 스테인리스 지붕의 몸통과 두 날개, 유리 용마루, 그레이트홀 위 타원 포드, 유리 볼트 2개, 터미널 연결 통로 3개; 가운데 있던 30 m 블록 삭제). 끊김: 바탕 그림을 여러 프레임에 나눠 그려 이동·확대 때 멈칫하던 것을 없앰, 항공기 앞 건물은 다시 그리지 않고 바탕 그림에서 되돌림, 탑승교·지상 장비·차량은 한 번 그려 두고 찍어냄, 차량 계산을 가볍게 함. 이동 차량은 986 → 646대(공항에서 멀수록 적게), 공항에서 6.5 km 넘는 낮은 건물은 구역별로 묶어 단순하게 그림. |
| v60 | 2026-12-16 | 리조트 건물 겹침 수정. 파라다이스 호텔의 오른쪽 날개 위로 올라와 보이던 컨벤션센터를 날개 뒤·앞으로 바르게 나누어 그림(날개를 감싸는 건물은 뒤에 먼저 그리고, 앞부분만 다시 덧그림). 서로 바닥이 겹치던 호텔 파라다이스 본관과 중앙 타워를 잘라 분리. 포디엄 위 건물(인스파이어 타워·아레나 지붕·돔, 파라다이스 컨벤션센터·유리 광장, 하얏트 이스트 타워)도 주변 건물과 앞뒤를 비교해 순서를 정함. 밤에는 앞 건물이 뒤 건물의 불빛을 가림. 영종 신도시의 포디엄 아파트 등 같은 모양의 건물도 함께 바로잡힘. |
| v59 | 2026-12-16 | 조명·호텔·주차장 정비. 밤: 계류장 투광등을 중성 백색으로 바꾸고 포장면에만 비추게 해 잔디로 번지던 큰 빛무리를 없앰, 터미널 유리벽 불빛은 층마다 은은한 띠로 줄임. 활주로·유도로 등을 빛나는 점등으로 바꾸고 접지구역등, 활주로 진입·이탈 유도로의 녹색·황색 교대등, 청색 유도로 가장자리등, 정지선 붉은 빛 추가. 호텔: 그랜드 하얏트(물결 모양 유리 타워와 이스트 타워), 네스트호텔, 파라다이스시티(석재 외벽 기둥, 지붕 테두리, 정원 데크와 수영장, 유리 지붕 광장), 인스파이어(구리색 외벽의 흰 띠, 매끈한 유리 돔, 녹지 지붕) 다시 모델링, 리조트 조명은 건물 앞 지면으로. 관제탑 주변 더미 건물 16개 삭제, 겹쳐 그려지던 주차장 4곳 정리, 주차장에 연석·주차선·조명주 추가. 옥상 설비를 계단실·물탱크·실외기 팬·냉각탑으로 세분화. |
| v58 | 2026-12-16 | 그래픽 업그레이드(구성은 그대로, 살짝 더 깔끔하게). 밤: 계류장 투광등·터미널 주차장·리조트 조명이 닿는 곳은 제 색으로 밝게 보이도록 조명 지도를 추가해 주기 중인 항공기와 차량이 또렷하게 보이고, 지상에서 움직이는 항공기는 주변 바닥을 밝히며, 공중의 항공기도 어둠에 묻히지 않게 함. 터미널과 교통센터 유리벽에 실내 불빛, 건물 창마다 켜진 불, 화물터미널 문 불빛, 게이트 위 투광등 추가. 낮: 건물 벽에 층별 창문, 평지붕에 난간 테두리와 옥상 설비(아파트는 옥탑), 주택에 박공지붕 추가. 항공기 외곽선을 조금 또렷하게 하고 화면 입자를 줄임. |
| v57 | 2026-12-15 | 아시아나항공 꼬리날개를 실제 색동 디자인으로 교체: 회색 윗부분, 노랑·남색 곡선 띠, 앞전을 따라 내려오는 자주·빨강, 아래쪽 보라 조각을 공식 꼬리 그림에서 그대로 따와 기종마다 꼬리 모양에 맞춰 그림. 꼬리날개는 그늘 톤으로 어둡게 칠하지 않아 색이 밝게 보임. 목록의 아시아나 색 표시도 자주색으로 맞춤. |
| v56 | 2026-12-14 | 통합 대한항공 출범(12월 17일)에 맞춰 아시아나항공 표기를 대한항공으로 전환하는 날짜 게이트 적용. 전환 전에는 기존 표시 그대로, 전환 후 검색에서 OZ·아시아나로도 대한항공 항공기를 찾을 수 있음. |
| v46 | 2026-12-12 | UI/UX 다듬기: 목록에 편명·항공사·노선·기종·게이트 검색과 도착·출발·지상·주기 필터, 결과 수 표시를 넣고(주기장 탭도 검색 가능), 선택 카드에 따라가기·선택 해제 버튼, 지도 위 따라가기 표시와 나침반(누르면 공항 중심), 마우스 미리보기, 첫 방문 안내와 도움말을 추가. 단축키는 / 검색, +/- 확대·축소, 0 공항 중심, f 따라가기, ? 도움말, Esc 선택 해제. 목록·주기장 항목을 키보드로 고를 수 있는 버튼으로 바꾸고, 휴대폰 시트에서도 검색·필터를 쓸 수 있게 함. |
| v45 | 2026-12-12 | 화물·정비·원격 계류장 다듬기: 유도선 끝점에서 주기장 74곳을 만들어(화물 45, 원격 17, 정비 12) 화물기와 정비 중인 항공기를 세우고, 시뮬레이션에서 화물 항공사(대한항공·아시아나·페덱스·UPS·폴라·에어인천·YTO)가 화물계류장으로 드나들게 함. 이 주기장에는 유도선을 따라 들어가고, 나올 때는 유도선을 따라 뒤로 밀려 나와 유도로에 올라섬. 실제 주기장 번호를 알 수 없어 '화물 1' 같은 이름으로 표시. 계류장을 가로지르던 어두운 띠(유도로 갓길)를 없애 계류장이 한 면으로 보이게 함. 화물터미널·물류창고 94동은 밝은 지붕에 골과 채광창이 있는 창고로, 정비고는 계류장 쪽에 큰 문과 항공사 색 띠가 있는 모습으로 바꿈. 화물기는 객실 창 없이 그림. |
| v44 | 2026-12-11 | 가로등을 도로마다 같은 간격으로 배치: 고속도로·연결로·간선·지역도로의 오른쪽 가장자리에 일정한 간격(32~42 m)으로 놓고 도로 조각이 이어지는 곳에서도 간격이 끊기지 않게 함. 밤에는 불빛과 노면 조명, 가까이 확대하면 낮에도 가로등 기둥이 보임. 인천항(내항·남항·북항) 부두에 컨테이너선·벌크선·일반화물선·자동차운반선 123척과 앞바다 묘박지 7척을 정박 상태로 배치(컨테이너선 옆 안벽 크레인, 밤 조명 포함). 인스파이어 리조트와 파라다이스시티 건물이 겹쳐 그려지던 문제 해결: 단지 전체 외곽선이 개별 건물을 덮던 것을 포디움으로 낮추고, 겹치는 건물은 높은 건물 기준으로 잘라 지도 전체에서 겹침 126곳을 정리. 호텔 타워는 유리, 포디움·몰은 밝은 회색으로 구분 |
| v43 | 2026-12-11 | 실시간이 끊기거나 항공기가 수집 데이터에서 빠져도 활주로에서 사라지지 않음: 착륙 중이던 항공기는 착지 후 감속해 앞쪽 출구 유도로로 빠지고, 운항정보에 배정된 주기장(차 있으면 같은 터미널의 가장 가까운 빈 주기장)까지 지상 이동해 주기. 빈 주기장이 없으면 유도로에서 대기, 유도로 경로가 없으면 토잉카가 끌어서 주기. 이륙 활주 중이던 항공기는 그대로 가속해 이륙·상승. 이렇게 들어온 항공기는 주기 후 25분 동안 다시 출발시키지 않음 |
| v42 | 2026-12-11 | 항공기 카툰 렌더링: 3D 항공기를 밝은 면·중간 면·그늘 3단계 음영과 또렷한 하이라이트, 잉크 외곽선(윤곽과 날개·엔진·꼬리 경계)으로 그려 배경과 어울리게 함. 조종석 유리를 기수를 감싸는 띠 모양으로 다시 그리고(747은 위층), 객실 창문은 축소해도 점으로 읽히게 크기와 간격을 조절. |
| v41 | 2026-12-10 | 실시간 이착륙 보정: 고도를 GNSS 고도(없으면 해면기압으로 보정한 기압 고도)로 계산해 고기압 날 항공기가 활주로 앞에서 땅에 닿거나 떠 있던 문제 수정. 활주로에 정렬된 도착편은 중심선을 따라 3° 경로로 내려와 접지 후 감속하고, 이륙 활주는 중심선을 따라 가속해 이륙. 수집 지연만큼의 이동도 같은 방식으로 계산. 수집 작업이 GNSS 고도도 저장. |
| v40 | 2026-12-09 | 대한항공 리버리: 보내 주신 마크를 누끼 따서 벡터로 옮겨 꼬리 날개에 넣음. 동체는 사진처럼 밝은 하늘색, 흰 배, 크고 넓은 남색 KOREAN 글자. |
| v39 | 2026-12-09 | 실시간이 끊기면 마지막 데이터에서 시뮬레이션으로 이어짐: 접근 중인 항공기는 진행 방향에 맞는 활주로로 착륙해 주기장(운항정보가 있으면 그 자리)까지 이동하고, 출발편은 상승해 떠나며, 지상 이동 중인 항공기는 활주로나 주기장으로 감. 같은 데이터를 다시 받아 위치가 되돌아가던 문제 수정. GitHub 예약 실행이 자주 건너뛰어 수집이 끊기던 문제: 한 번 실행이 약 5시간 40분 동안 수집하고 끝나면 다음 실행을 스스로 시작. |
| v38 | 2026-12-09 | 주기장을 인천공항 운항정보(공공데이터포털 항공기 운항 현황 상세 조회)로 채움: 수집 작업이 10분마다 도착·출발편의 주기장·탑승구·등록번호·기종을 받아 실시간 항공기와 맞추고, 비어 보이는 주기장에는 운항정보 기준으로 항공기를 세움. 빈 주기장에 다음 도착·출발 예정편, 원격 주기장 목록, 항공기 정보에 편명·시각·상태 표시. 키는 저장소 비밀값 ICN_API_KEY. |
| v37 | 2026-12-09 | GitHub Actions 자동 수집: 5분마다 도는 작업이 30초 간격으로 ICN 주변 항공기를 받아 live 브랜치에 저장하고, 페이지가 이를 읽어 실시간 표시. 수집 지연(1~5분)만큼 위치를 속도와 방향으로 이어서 이동. 출발지·도착지도 함께 수집. |
| v36 | 2026-12-09 | 첫 화면을 바로 시뮬레이션으로 띄우고 실시간 데이터는 뒤에서 연결되는 즉시 전환. 실시간 소스를 하나씩 기다리지 않고 한꺼번에 시도해 가장 빠른 응답을 사용. 공개 중계 후보 추가(allorigins JSON, cors.lol, everyorigin). |
| v35 | 2026-12-09 | GitHub Pages에서 실시간 항공기 추적: 공개 ADS-B API가 CORS를 막아 브라우저가 직접 읽지 못하던 문제를 무료 공개 중계(allorigins, codetabs, corsproxy.io)로 우회. 시뮬레이션 중에도 2분마다 실시간 연결을 다시 시도. ?api=로 준 프록시 주소를 기억. |
| v34 | 2026-12-09 | 저사양·모바일 대응: 화질 단계(자동·높음·보통·낮음, 해상도·차량·나무·날씨 효과·3D 생성량·프레임 제한), 자동 모드에서 버벅이면 스스로 낮춤. 휴대폰 화면은 지도를 꽉 채우고 항공편 목록은 아래에서 올라오는 시트로, 부가 버튼은 설정 메뉴로 묶음. 두 번 두드려 확대, 터치로 항공기 고르기 쉽게 넓힌 범위, 큰 버튼. |
| v33 | 2026-11-27 | 항공기를 3D 모델로 교체: 기종별 실제 치수로 만든 동체·날개(상반각, 두께)·윙렛·엔진·꼬리날개·바퀴, 747 2층 혹과 A380 2층 동체. 햇빛 방향에 맞춘 음영과 반사광, 객실 창·조종석 창·꼬리 로고·대한항공 흰 배와 KOREAN 글자. 동체 뒤쪽에 붙는 탑승교는 항공기 아래로 그려 항공기를 덮지 않게 수정. |
| v32 | 2026-11-26 | 건물 겹침 순서 수정: 화면에서 겹치는 건물끼리 바닥 모양을 기준으로 앞뒤를 정해 그림(상자 중심으로 정렬하던 탓에 뒤 건물이 앞 건물을 덮던 문제, 321개 건물 순서 바로잡음). 항공기·차량 근처에서 다시 그리는 건물이 그 앞 건물까지 함께 다시 그려지도록 해 확대 단계에 따라 모습이 달라지던 문제 수정. |
| v31 | 2026-11-25 | T2 본관 방향을 활주로와 정확히 직각으로 맞춤(약 3° 틀어져 있던 것 수정). 본관을 양쪽 탑승동 사이 직사각형(약 695m × 182m)으로 옮기고, 탑승동과 만나는 모서리를 반듯하게 정리, 게이트 9곳을 새 벽면에 맞춰 이동. |
| v30 | 2026-11-24 | T2 본관을 양쪽 탑승동 사이의 곧은 직사각형 띠로 다시 만듦(육측·공측 벽이 평행하게 직선으로 이어짐, 길이 약 700m, 깊이 182m). 볼트 지붕과 가운데 채광창을 새 모양에 맞춰 다시 그리고, 본관에 가려지던 게이트 9곳을 밖으로 이동. |
| v29 | 2026-11-23 | 항공기 입체감 개선(동체를 매끈한 원통 음영으로, 날개 상반각과 두께, 엔진 나셀 음영, 수평꼬리날개 두께). INCHEON 표기를 활주로 쌍마다 양 끝에 하나씩. T2 본관을 계류장 쪽으로 32m 넓혀 비율을 바로잡고 모서리를 덜 둥글게, 해당 게이트 이동. T1·T2 주차장 내부 도로 187개를 정리해 규칙적인 주차 열로, 잔디 위로 지나던 차선 수정. |
| v28 | 2026-11-23 | 탑승동·터미널 지붕이 대형기 기수를 덮지 않도록 주기 위치 조정(탑승교도 함께 늘어남). 계류장 위 서비스 도로는 흰 차선으로, 포장 가장자리를 따라가던 아스팔트 도로와 잔디 사이 조각 도로 삭제, 다리 표시는 실제 지하차도에만. 항공사 버스, 토잉카(대형기는 토바리스), 급유차, 케이터링, 벨트로더, 수하물 카트, 정비 밴, 팔로미 차량을 여러 부품으로 다시 모델링. 항공기 궤적 길이 절반. |
| v27 | 2026-11-22 | 진입등 위를 지나던 도로 삭제. R17 유도로를 고가 다리로 표현(유도로는 평평, 도로는 아래로 통과). T2 주변 도로 폭과 끊김 정리. 확대하면 항공기가 사라지던 문제 수정. 전체화면 모드(공항 중심 10km 고정). 글자 켜고 끄기 메뉴(항공기 정보, 건물·지명, 게이트, 층, 활주로, 유도로 표지판). 미니맵 위 축척 막대와 1:N 축척. |
| v26 | 2026-11-21 | 프록시 없이 받는 OpenSky Network를 실시간 소스에 추가. 실패한 소스는 잠시 쉬었다가 다시 시도하고, 상태 표시에 마우스를 올리면 오류 이유가 보임. |
| v25 | 2026-11-20 | 그레인과 뿌연 효과를 절반으로 줄임. 밤 공항 조명, 특히 유도로 조명을 어둡고 성기게 조정. |
| v24 | 2026-11-19 | GitHub 공개와 Pages 사이트. 저작권 표기와 LICENSE. 실시간 중계용 Cloudflare Worker(proxy/worker.js)와 설정 안내. |
| v23 | 2026-11-18 | 실시간 항공 데이터(adsb.fi, airplanes.live, adsb.lol)와 Open-Meteo 날씨 연동, 출처 링크. |
| v22 | 2026-11-17 | 활주로 진입등 순차 점멸(실제처럼 활주로 쪽으로 흐르는 섬광), 유도로 정지 위치의 경고등과 밤의 빨간 정지선. |
| v21 | 2026-11-16 | 건물이 글자를 가리던 문제 수정. 글자를 매 프레임 맨 위에 그리고 겹치는 글자는 생략. |
| v20 | 2026-11-15 | T2 도로 전면 재정리(곡선 다듬기, 끊긴 끝 잇기, 한 덩어리 포장면). 주차장 칸 배치 개선. 지하로 가는 철도 숨김, 자기부상열차 고가 선로. |
| v19 | 2026-11-14 | 둥글던 유도로 끝을 매끈하게 잇고, 노란 유도로 선을 부드럽게. |
| v18 | 2026-11-14 | 관제탑을 새로 모델링. 유도로 가장자리 이중선, 활주로 정지 위치 표시, 유도로 이름 표지판. |
| v17 | 2026-11-13 | 이름을 "mini ICN"으로 변경. 민트색은 지붕에만. 터미널 뒤의 항공기와 탑승교는 건물에 가려지게. 남은 도로 끊김 정리. |
| v16 | 2026-11-12 | 도로 폭이 갑자기 바뀌거나 끊기는 곳 전수 수정, 유도로 아래 지하차도 표현. 대한항공 신규 도장과 KOREAN 글자. |
| v14–v15 | 2026-11-11 | 활주로 양 끝에 INCHEON 글자. 항공정보간행물(AIP) 기준 활주로 콘크리트 구간, 정지로 셰브론, 유도로 포장. |
| v13 | 2026-11-10 | 항공사진에 맞춰 T1·T2 지붕 색 수정. |
| v12 | 2026-11-09 | 영종대교와 인천항 주변 해안선 재정리, 갯벌 표현. |
| v11 | 2026-11-08 | T1 램프와 지하차도 정리, T2 도로가 터미널 위로 튀어나오던 문제 수정. |
| v10 | 2026-11-07 | 대한항공 새 도장과 항공사 로고. T2 모양 수정. 고가와 지상 도로를 SimCity처럼 자연스럽게 연결. 성능 개선, 작고 깔끔한 버튼, 미니맵. |
| v9 | 2026-11-06 | 유도로 아래 지하차도, 막다른 도로 정리, 진입등과 잔디밭으로 비행장 디테일 추가. |
| v8 | 2026-11-05 | T1 주변 도로 다시 만들기, 고가 도로 높이, 인천대교 위치 수정, 터미널 비율 수정. |
| v7 | 2026-11-05 | 공항과 두 대교 주변에만 차량, 지도처럼 도로 다시 그리기, 터미널 모델링, 모든 탑승교 연결 확인. |
| v6 | 2026-11-04 | 곡면 지붕, 탑승교, 움직이는 차량과 공항 차량, 출발(3층)·도착(1층) 도로, 항공편별 출발→도착 공항, 픽셀 구름, 인천대교와 영종대교 모델. |
| v5 | 2026-11-03 | 대각선 시점, T1·T2 디테일, 지형과 항공기 개선. |
| v4 | 2026-11-02 | 고정된 비스듬한 카메라, 20km 밖 구름, 실제 기종 크기의 항공기와 항공사 색, 목록에서 누르면 항공기 따라가기. |
| v1–v3 | 2026-11-01 | 첫 버전. 실제 지도 데이터로 그린 픽셀풍 미니어처 공항 지도와 항공기 시뮬레이션. |

## Copyright

© 2026 상호 ([SGPP-235](https://github.com/SGPP-235)). All rights reserved.

The design, artwork and code of mini ICN (`index.html`, `src/`, `proxy/`, `tools/`, `hill.png`, `sea.png`) belong to the author. They may not be copied, changed or redistributed without permission. See [LICENSE](LICENSE).
The map data in `map.json` is derived from OpenStreetMap through Overture Maps, and stays under the ODbL (see below).

## Credits

- Map data: [Overture Maps Foundation](https://overturemaps.org/), release 2026-11-18. Includes data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the ODbL.
- Terrain: Mapzen Terrain Tiles (AWS Open Data).
- Fonts: [Galmuri](https://github.com/quiple/galmuri) (SIL OFL), loaded from jsDelivr.
- Aircraft data: adsb.fi, airplanes.live and adsb.lol community feeders. Weather: Open-Meteo.

Airline colours and the terminal models are simplified drawings for illustration. They are not official artwork.
