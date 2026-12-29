# CLAUDE.md

이 저장소에서 작업할 때 지켜야 할 규칙과 맥락입니다.

## 이 저장소는 무엇인가

형제 저장소 `MIDAS-API`(공개, MIDAS NX Open API JSON 매뉴얼)를 **오프라인으로 검색·열람하는
Windows 데스크톱 앱**입니다. Tauri 2 + 순수 HTML/CSS/ES 모듈(번들러 없음).

- **데이터는 MIDAS-API가 정본이다.** `npm run sync`가 `../MIDAS-API`(또는 `MIDAS_API_REPO`)의
  `docs/index/site.json`과 `docs/manual/*.md`를 `src/data/`로 복사한다. `src/data/`와
  `src/vendor/`는 생성물이며 gitignore 대상이다. 매뉴얼 내용의 오류는 여기서 고치지 않고
  MIDAS-API에서 고친다.
- 두 번째 매뉴얼 midas Civil Designer(중국어 간체만)는 `docs/civil-designer/`가 있으면
  `src/data/civil-designer/`로 따로 복사하고, 없으면 앱이 NX 매뉴얼만 보여준다. 매뉴얼별 차이는
  `src/manuals.js`에 모으며, 두 매뉴얼의 검색 결과·챕터·필터를 섞지 않는다.
- `src/slug.js`는 MIDAS-API `scripts/manual_sync/build_index.py`의 `slug()`·`anchor()`와 같은
  규칙이어야 한다. `site.json`의 `file#anchor` 링크가 이 규칙으로 만든 헤딩 id를 가리키기 때문이다.
  `npm run check`와 `scripts/render-anchors.test.mjs`가 어긋남을 잡는다.
- `src/search.js`의 점수 규칙은 MIDAS-API `index.html` 검색과 같게 유지한다.
- MIDAS-API와 MIDAS-API-NX-SDK는 별도 저장소다. 이 저장소 작업 중 그쪽을 수정하지 않는다.
  데이터 형식 변경이 필요하면 MIDAS-API 쪽 작업으로 제안한다.

## 점검 명령

```bash
npm ci
npm run sync    # 데이터 복사 (MIDAS-API 체크아웃 필요)
npm run check   # 챕터 파일 존재, 모든 엔드포인트 문서 링크의 앵커 해석
npm test        # 슬러그·검색·렌더링 앵커 테스트
npm run build   # Rust + MSVC 필요. 로컬에 없으면 CI 결과로 확인
```

## 규칙

- 공개 저장소다. 공식 매뉴얼에 없는 내용, 사내 정보, 티켓 번호, 라이브 검증 결과를 넣지 않는다.
- 화면과 README에 "비공식 참조본, 원문 권리 MIDASIT" 고지와 공식 매뉴얼 링크를 유지한다.
  MIDAS/MIDASIT 로고와 브랜드 디자인을 쓰지 않는다.
- 외부 링크는 `opener` 플러그인으로 브라우저에서 연다. 허용 URL은
  `src-tauri/capabilities/default.json`에 명시된 것만 둔다.
- UI 문구는 ko/en/zh-TW/zh-CN 4개 언어. 검색어와 엔드포인트 정보는 영어 그대로.
- 버전은 `package.json` 하나가 기준이다(`tauri.conf.json`이 참조). `src-tauri/Cargo.toml`의
  버전도 같이 올린다. 사용자에게 보이는 변경을 push할 때는 버전을 올리고
  `docs/release_notes/vX.Y.Z.md`에 ko/en/zh-TW/zh-CN 릴리스 노트를 같은 커밋에 쓴다.
- 커밋·푸시는 사용자가 명시적으로 지시했을 때만 한다.
- Python 대신 Node 스크립트를 쓴다(빌드 의존성을 Node·Rust로 한정).
