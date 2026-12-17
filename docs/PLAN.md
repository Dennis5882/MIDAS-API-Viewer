# MIDAS API Manual Viewer — 계획

v0.1 · 2026-12-17

## 목표

MIDAS-API 매뉴얼을 인터넷 없이 검색·열람하는 Windows exe. 공개 배포(GitHub Releases).

| 항목 | 결정 |
| --- | --- |
| 범위 | 오프라인 검색·열람. MIDAS NX에 직접 API를 호출하는 기능은 넣지 않는다(SDK 영역). |
| 스택 | Tauri 2, 순수 HTML/CSS/ES 모듈, marked + DOMPurify |
| 데이터 | 빌드 시 MIDAS-API에서 `site.json`, `docs/manual/*.md`를 복사해 exe에 포함 |
| 배포 | 공개 저장소, GitHub Actions에서 Windows 빌드, NSIS 설치본 + 단일 exe |
| 고지 | 비공식 참조본, 원문 권리 MIDASIT, 공식 매뉴얼 링크. 로고·브랜드 미사용 |

## 단계

| 단계 | 내용 | 상태 |
| --- | --- | --- |
| 0. 기반 | 폴더 구조, 데이터 동기화, 검색·챕터 열람 UI, Tauri 설정, 점검·테스트, CI | 완료(로컬 Rust 빌드 미검증) |
| 1. 첫 빌드 | Rust/MSVC 설치 또는 CI로 exe 생성, 실제 창에서 검색·링크·앵커 확인 | 대기 |
| 2. v0.1 공개 | GitHub 저장소 생성, 태그 빌드에서 Releases 업로드, 릴리스 노트 4개 언어 | 대기 |
| 3. 편의 기능 | 챕터 내 목차(헤딩 목록), 페이지 내 찾기, 최근 본 항목, 요청 JSON 복사 버튼 | 제안 |
| 4. 데이터 갱신 | 앱 재설치 없이 최신 `site.json`·매뉴얼을 받는 선택적 업데이트(온라인일 때만) | 제안 |

## 열린 질문

- 코드 서명: 서명 없는 exe는 SmartScreen 경고가 뜬다. 공개 배포 시 서명 여부.
- 자동 업데이트(Tauri updater) 도입 여부. 도입하면 서명 키 관리가 필요하다.

## 변경 이력

- v0.1 (2026-12-17): 초안. 범위·스택·배포 결정, 0단계 완료.
