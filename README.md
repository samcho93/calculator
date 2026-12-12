# PWA 전자계산기 웹앱

오프라인 동작 및 홈 화면 설치(PWA)를 지원하는 전자계산기 웹 애플리케이션입니다.

## 포함 파일
- `index.html`: 계산기 UI 마크업
- `style.css`: 반응형 다크 테마 스타일
- `app.js`: 사칙연산, 계산 기록(LocalStorage), 키보드 입력, PWA 설치 및 서비스 워커 등록 로직
- `manifest.json`: PWA 앱 메타데이터 및 아이콘 설정
- `sw.js`: 오프라인 캐싱을 위한 Service Worker
- `icons/`: 192x192, 512x512 PNG 아이콘 및 SVG 아이콘

## 실행 방법
PWA의 Service Worker는 보안 정책(`https://` 또는 `localhost`) 환경에서 정상 작동합니다.

1. 압축을 해제한 폴더에서 로컬 웹 서버를 실행합니다.
   - Python: `python -m http.server 8080`
   - Node.js: `npx serve .`
2. 브라우저에서 `http://localhost:8080`에 접속합니다.
3. 주소창 우측 또는 앱 상단의 **설치** 버튼을 눌러 데스크톱/모바일 앱으로 설치할 수 있습니다.
