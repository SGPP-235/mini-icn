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
| v54 | 2026-12-12 | 공항 밖 도로 되돌리기: 대교 상판·접속부, 도로 모서리 깎기와 연결 구간, 교차로 원판, 고가 덱 폭, 가로등과 밤 대교 조명을 작업 전(v45) 상태로 복귀. 공항 내부 개선(작업 차량 범위, 차량 흐름, 주차장)과 구름·활주로·호텔·UI 개선은 유지. |
| v53 | 2026-12-12 | 교차로 원판 제거: v52에서 넣은 교차로 원판이 링처럼 남아 보이던 문제를 고침. 원판을 빼고 v51 방식(폭이 바뀌는 교차로에만 포장 원판)으로 되돌림. |
| v52 | 2026-12-12 | 도로 이질감 전수 점검: 지도를 구역별로 캡처해 어색한 지점을 종류별로 고침. 고가 덱 가장자리 색을 지상 도로와 같은 톤으로 맞추고 이음부 원판을 없애 덱 끝이 판처럼 보이지 않게 함. 도로가 만나는 모든 끝점에 가장자리·포장 원판을 넣어 폭이 바뀌는 교차로에서 둥근 마감이 튀지 않게 함. 터미널 앞 포장면 가장자리는 반투명으로 낮춰 옅은 섬처럼 보이지 않게 하고, 밤 가로등 빛 웅덩이와 터미널 조명선을 줄여 줄무늬 느낌을 완화. |
| v51 | 2026-12-12 | 대교 상판 끝 둥근 마감 제거: 상판이 접속 도로와 만나는 곳에 둥근 끝이 남아 어색하던 문제를 고침. 상판·난간·그림자·영종대교 아래층 트러스·밤 조명선을 구간별로 그리며 높이에 따라 투명도를 조절해, 상판이 지면 높이로 내려오는 구간에서 서서히 사라져 지상 도로에 녹아들게 함. 상판 가장자리 색도 지상 도로와 같은 톤으로 맞춤. |
| v50 | 2026-12-12 | 대교 상판과 도로 이음부 다시 다듬기: v49에서 연장한 대교 상판이 실제 차로와 어긋나 차가 상판 아래로 다니는 것처럼 보이던 문제를 고침. 인천대교·영종대교 상판을 직선 축이 아니라 실제 고속도로 차로 선을 따라 그리게 바꿔, 차량이 다니는 차로와 상판이 정확히 겹치고 접속 도로로 자연스럽게 이어짐. 밤 조명선과 가로등도 차로 가장자리를 따라감. 도로 곡선 부드럽게 하기는 정도를 줄여(모서리 깎기 최대 16 m에서 7 m로) 좁은 램프와 교차로에서 도로 띠가 겹치지 않게 했고, 도로 가장자리 색을 어둡게 해 옅은 섬처럼 튀지 않게 함. 고가 덱 이음부에는 원판을 넣어 각진 틈을 메움. |
| v49 | 2026-12-12 | 도로 형상 다듬기: 대교 접속부에서 상판 폭이 갑자기 달라지고 반투명 띠가 생기던 문제와, 제2터미널 앞 도로가 각져 보이던 문제를 고침. 도로·철도·고가도로 중심선을 모서리 깎기로 부드럽게 만들어 실제 도로 곡선을 되살리고(끝점과 교차로는 그대로), 고속도로 고가 구간 폭을 지상 구간과 같게 맞춤. 인천대교·영종대교 상판은 양쪽 접속 도로까지 150 m 연장해 높이와 폭이 서서히 접속 도로에 맞춰지게 했고, 상판 아래 도로를 가리던 범위를 상판 폭만큼으로 줄여 옆 도로·철도가 잘리지 않게 함. 밤 터미널 앞 조명띠는 도로 위에 얹히게 낮추고 옅게 했으며, 가로등 빛 웅덩이도 조금 줄여 줄무늬처럼 보이지 않게 함. |
| v48 | 2026-12-12 | 차량 움직임·배치·그래픽과 대교·도로 야경 다듬기: 차량이 건물 지붕으로 올라가거나 겹치던 문제를 고침. 지상 도로에서 터미널 출발층·다리 같은 높은 도로로 갈아타지 않게 하고, 주차장 출입 차량은 건물을 가로지르지 않는 빈 주차면으로만 들어가며, 주차타워 지붕 차량은 지붕 안에 온전히 들어갈 때만 배치. 전체 차량 수를 약 3분의 1 줄이고 고르게 배치했으며, 앞차와의 간격을 지키며 가감속하고 곡선에서는 속도를 줄이며, 교차로와 막다른 길에서는 방향이 부드럽게 돌아가게 함(막다른 길에서는 천천히 돌아섬). 터미널 앞 차량은 서서히 멈춰 승하차하고 서서히 출발. 주차장은 점유율을 낮추고 구역별로 차고 비는 정도를 달리해 색도 실제 주차장처럼 흰색·회색·검은색 위주로 바꿈. 차량 그래픽은 더 먼 배율부터 상세 모델(바퀴·유리·지붕 장비)을 쓰고, 그 아래 배율에서도 차체와 유리 캐빈을 나눠 그림. 밤에는 헤드라이트·테일라이트가 쌍으로 보이고 전조등 빛이 앞을 비춤. 인천대교·영종대교는 상판 가장자리 조명띠와 가로등 행렬, 케이블 조명, 주탑 투광과 수면 반사로 밤에도 또렷하게 이어져 보이고, 일반 도로는 가로등 빛 웅덩이가 더 넓고 따뜻해졌으며 일부 구간은 차가운 LED 색으로 구분. 터미널 앞 도로는 연속된 조명선으로 표시. |
| v47 | 2026-12-12 | 구름·야간 조명·활주로·호텔 그래픽과 도로·차량·실시간 끊김 다듬기: 날씨 구름이 공항 보기 배율에서도 보이고 흐린 날은 더 회색으로, 구름 그림자도 또렷하게 함. 밤에는 계류장 투광등 번짐을 줄이고 유도로 중심선등을 밝히며, 활주로 중심선등 색(흰색→적백→적색)과 시단 녹색·말단 적색 등, PAPI를 실제 규칙대로 넣음. 파라다이스시티·인스파이어·그랜드 하얏트·네스트호텔 등 주요 호텔은 낮에 유리 지붕 결과 따뜻한 테두리, 밤에 창문 불빛과 지붕 테두리·간판 빛(씨메르 청록, 아레나 청백)으로 구분. 활주로 접지 구간 타이어 자국과 콘크리트 구간 줄눈, 아스팔트 질감을 더함. 공항 작업 차량(토잉카·급유·기내식·팔로미·계류장 버스)이 공항 밖 호텔·주차장·마을 서비스 도로를 다니던 문제를 고쳐 비행장 구역 안 서비스 도로와 계류장 차로에서만 다니게 하고, 차량이 막다른 길에서 다른 곳으로 순간이동하던 것을 멈춰 돌아서게 바꿈. 주변 도로와 공항 연결로는 전수 점검해 몇 m 모자라 끊긴 구간을 이어 붙이고, 도로 등급이 바뀌는 교차로에서 폭이 튀지 않게 하며, 지역·서비스 도로가 더 먼 배율까지 이어져 보이게 함. 실시간 데이터가 끊겼을 때 항공기가 하늘·활주로 중간에 멈추거나 순간이동하던 문제를 개선: 자체 경로를 만들지 못하면 유령을 따라가며 다시 시도하고, 큰 위치 차이는 순간이동 대신 따라잡으며, 주기 중 위치 흔들림은 무시하고, 저고도 도착기는 더 빨리 착륙 경로로 넘김. |
| v46 | 2026-12-12 | 그래픽·UI/UX 다듬기: 바다·겨울 잔디·콘크리트·아스팔트 색 대비와 해안 거품, 잔디 줄무늬, 계류장·유도로 콘크리트 줄눈을 또렷하게 하고, 유도로 중심선에 어두운 테두리를 둘러 밝은 포장면에서도 읽히게 함. 항공기 궤적은 상태별 색으로, 선택한 항공기는 맥동하는 고리와 고도 점선·지면 위치로 표시하고, 항공기·건물·게이트 이름표는 겹침을 피하고 어두운 판을 깔아 가독성을 높임. 목록에 편명·항공사·노선·기종·게이트 검색과 도착·출발·지상·주기 필터, 결과 수 표시를 넣고(주기장 탭도 검색 가능), 선택 카드에 따라가기·선택 해제 버튼, 지도 위 따라가기 표시와 나침반(북쪽은 오른쪽 위, 누르면 공항 중심), 마우스 미리보기, 첫 방문 안내와 도움말을 추가. 단축키는 / 검색, +/- 확대·축소, 0 공항 중심, f 따라가기, ? 도움말, Esc 선택 해제. 목록·주기장 항목을 키보드로 고를 수 있는 버튼으로 바꾸고, 휴대폰 시트에서도 검색·필터를 쓸 수 있게 함. |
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
