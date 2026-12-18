# test/ — 미리보기와 동작 검사 스크립트

배포 전에 화면과 항공기 움직임을 확인할 때 쓰던 스크립트입니다. 일회성 작업 환경에서 만든 것이라 경로가 `/tmp/...`로 고정되어 있습니다. `setup.sh`가 그 폴더들을 다시 만들어 줍니다.

필요한 것: Node.js와 Playwright(Chromium), Python 3. 일부 `.py`는 shapely와 matplotlib을 씁니다.

```bash
bash test/setup.sh        # /tmp/b10, /tmp/look5, /tmp/p3, /tmp/p4, /tmp/seq2, /tmp/v61 준비
bash /tmp/p3/mk2.sh       # src/ 로 디버그 페이지를 만들어 http://127.0.0.1:8765 에서 서비스
cd /tmp/p4
node motion.js sim 95         # 시뮬레이션 95초: 후진, 급회전, 방향 튐, 포장면 이탈, 순간이동 횟수
node motion.js /tmp/seq2 28   # 실제 스냅샷(30초 간격)을 재생하며 같은 검사
node rem.js 80                # 화물·정비·원격 주기장 출발과 도착 강제 실행
node ground.js sim 60         # 지상 항공기가 포장면 위에 있는지
node go.js "420,-520,0.5;2600,900,0.9" 13 shot   # 화면 캡처 (x,y,배율; 시각 13 또는 22; 파일 접두어)
node fps.js "420,-520,0.25"   # 프레임 속도
node gq.js "1100,-1500,0.5" 22 shot      # 화질 '높음'으로 지도 부분만 캡처 (시각 13 또는 22)
node perf2.js high 22 "420,-520,0.11"   # 프레임당 그리기 시간
node base2.js high 13 "4300,4100,1.2"   # 바탕 층을 다시 그리는 데 든 시간과 나눠 그린 프레임 수
node wxq.js                             # 노을·새벽·비·안개·눈·낮은 화질 캡처
cd /tmp/v61                             # v61: 끊김·차량 검사
node jank.js mid 13                     # 정지·이동·확대 때 프레임 간격(fps, 50/100 ms 넘는 프레임 수)
node cpu.js "420,-520,0.169" 13 mid     # 함수별 프레임 비용 (cpul.js 는 한 함수 안의 줄별 비용)
node vac.js 40                          # 주기장 차량이 항공기 윤곽 안에 들어간 횟수 (뒤에 off 를 붙이면 회피를 끈 값)
node under.js under.png 2.6             # 주기한 항공기 밑·둘레에 시험 차량을 세워 그리는 순서 확인
python3 mkprof2.py && (cd /tmp/prof && python3 -m http.server 8766 &) ; node sect.js mid 13 "420,-520,0.169"   # 바탕 그림의 구간별 시간
python3 /tmp/v63/br.py /home/user/mini-icn/map.json     # v63: 대교 덱과 종단 곡선, 이음부
node /tmp/v61/ev.js "$(cat /tmp/v63/veh.js)"          # v63: 대교 위 차량 10분 주행 검사
node jank.js mid 22 "" "11308,-5431,0.6;12729,9107,1.2"   # 대교 주변 프레임 간격 (좌표는 지도 기준, 북쪽 +y)
python3 /tmp/v65/t2tc.py /home/user/mini-icn/map.json   # v65: T2 교통센터 지붕 높이 격자, 대칭, 몸체, 연결통로
node /tmp/v65/seq.js "-515,695,5" 13 /tmp/s 12 1500    # v65: 한 곳을 1.5초 간격으로 12장 찍기 (차량 가림 확인)
python3 /tmp/v66/tc1.py /home/user/mini-icn/map.json    # v66: T1 교통센터 좌우 대칭, 공중 다리 3개
```

- 좌표는 공항 기준 미터이고 북쪽이 +y 입니다. 공항 중심은 대략 (420, -520) 입니다.
- `map.json`을 바꿔 시험할 때는 `/tmp/look5/map.json`에 복사한 뒤 페이지를 다시 엽니다.
- 수정 전 소스와 비교하려면 `SRCD=/경로/옛src bash /tmp/p3/mk2.sh` 로 만듭니다.

| 폴더 | 내용 |
|---|---|
| `b10/` | `mk.sh`(디버그 빌드: 성능 로그와 `dbg.js` 삽입), `dbg.js`(`document.body.dataset.go="x,y,scale"` 로 화면 이동 등) |
| `p3/` | `mk2.sh`(빌드 + `harness.js` 삽입 + 서버), `harness.js`(v61: `window.__EV`로 페이지 범위에서 식 실행, `window.__P`, `__MV`, `__ONE`, `__ONLYREM`, `__ARRREM`, `__tow`, `__sheet`; v60: 건물 순서 점검 `__ORD`, `__PAIR`, `__CL`, `__DR`), `mk3.sh`(순환에서 버린 순서 규칙을 `window.__DROP`으로 노출하는 빌드), 연결 끊김(`carry.js`, `cont.js`), 견인(`tow.js`), 착륙(`ldg.js`), 휴대폰 화면(`phone.js`), 항공기 스프라이트 시트(`sheet.js`) |
| `p4/` | 화면 캡처(`go.js`), 움직임(`motion.js`, `traj.js`, `one.js`), 포장면(`ground.js`), 주기장(`rem.js`, `tab.js`), 성능(`fps.js`), 유도로 그래프 점검(`ends.py`, `edg.js` 등), 건물 순서(v60: `ord.js` 화면 겹침 쌍의 앞뒤 오류, `clips2.js` 감싸기 목록, `drop.js` 버린 규칙(mk3 빌드), `vol.py`/`near2.py` 바닥·부피 겹침, `preptime.sh`+`con.js` 순서 계산 시간, `base3.js` 플래그 넣은 정적 층 시간) |
| `v61/` | v61 끊김·차량 작업 때 쓴 것: `jank.js`(프레임 간격), `cpu.js`/`cpul.js`(CPU 프로파일), `fpsx.js`(함수를 하나씩 끄고 fps), `cnt.js`(프레임당 상자 그리기 횟수), `vac.js`(차량·항공기 겹침 횟수), `under.js`(항공기 밑 차량 순서), `mkprof2.py`+`sect.js`(바탕 그림 구간별 시간), `smoke.js`(배포본을 열어 이동·확대·화질·시각 전환 후 오류 출력), `ev.js`(페이지 안에서 식 실행: `window.__EV`), `shot.js`(식 실행 후 캡처) |
| `v62/` | v62 터미널 작업 때 쓴 것: `term.py map.json`(v64부터 마지막 줄에 교통센터 포드가 중심선에서 벗어난 거리와 틀어진 각도; T1 좌우 대칭도, 지붕선이 건물 안에 있는지, 볼트 뒤 청록 지붕 폭, 탑승교 뿌리가 벽에 붙었는지), `ll.js 출력접두 [시각]`(밤에 도착·지상 이동·출발 항공기를 따라가며 착륙등 방향 확인; `/tmp/v62`에 복사해 실행) |
| `v63/` | v63 대교 작업 때 쓴 것: `br.py map.json`(대교 차도 덱이 그려지는 차도 안에 있는지, 높이가 종단 곡선과 같은지, 이음부 단차, 최대 경사), `veh.js`(페이지 안에서 10분 주행시켜 대교 위 차량의 높이 차·차도 이탈·순간이동·갈아타기 횟수를 세는 식: `node /tmp/v61/ev.js "$(cat /tmp/v63/veh.js)"`). `v61/jank.js`는 넷째 인자로 볼 곳 목록(`"x,y,s;…"`)을 받습니다. |
| `v65/` | v65 T2 교통센터 작업 때 쓴 것: `t2tc.py map.json`(지붕 높이 격자의 최대 기울기, 지붕 평면 대칭, 유리 몸체가 지붕 밑에 있는지, 닫힌 고리, 연결통로 양 끝), `seq.js "x,y,s" 시각 출력접두 장수 간격ms`(같은 곳을 연속으로 찍어 차량이 건물에 가려지는 모습을 확인) |
| `v66/` | v66 교통센터 연결 다리 작업 때 쓴 것: `tc1.py map.json`(T1 교통센터 각 부분이 터미널 중심선의 거울상과 맞는 정도, 통로가 건물에 닿는지, 공중 다리가 계단탑에서 시작해 터미널 벽에 직각으로 들어가는지, 덱 위 높이, 기둥) |
| `seq2/` | `live` 브랜치의 실제 `live.json` 스냅샷 7개 (2026-12-11) |

몇몇 스크립트는 당시에만 있던 파일(`/tmp/rw/…`, `/tmp/p3/real.json` 등)을 읽으므로 그대로는 돌지 않습니다. 디버그용 `__…` 훅은 배포본에 들어가면 안 됩니다. 배포 전 확인:

```bash
sh src/build.sh && grep -cE "DBG|__T\b|__PIP|__LC|__GO|__BK|__EV|__SL" index.html   # 0 이어야 함
```
