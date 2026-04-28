# 개발 및 릴리즈 가이드

이 문서는 `dm-grid-react`를 개발, 검증, 배포할 때 사용하는 절차를 정리합니다.

## 요구사항

- Node.js와 npm이 설치되어 있어야 합니다.
- 라이브러리는 React 18.2 이상, React 20 미만을 peer dependency로 사용합니다.
- 개발 환경에서는 Vite, Vitest, ESLint, Prettier, TypeScript를 사용합니다.

## 로컬 설치

```bash
npm install
```

## 예제 앱 실행

```bash
npm run dev
```

기본 주소는 `http://127.0.0.1:5173/`입니다. 예제 앱은 그리드, 컬럼 필터, 컬럼 이동, 테마, 차트 연동을 한 화면에서 확인하는 용도로 사용합니다.

## 주요 스크립트

| 명령어                 | 용도                                             |
| ---------------------- | ------------------------------------------------ |
| `npm run dev`          | Vite 예제 앱을 실행합니다.                       |
| `npm test`             | Vitest 테스트를 1회 실행합니다.                  |
| `npm run build`        | Vite 번들과 TypeScript 선언 파일을 빌드합니다.   |
| `npm run lint`         | ESLint 검사를 실행합니다.                        |
| `npm run format`       | Prettier로 전체 파일을 정리합니다.               |
| `npm run format:check` | Prettier 포맷 상태만 검사합니다.                 |
| `npm run verify`       | 테스트, 빌드, 린트, 포맷 검사를 순서대로 돕니다. |
| `npm run pack:dry`     | npm 패키지에 포함될 파일을 미리 확인합니다.      |

## 빌드 산출물

`npm run build`는 `dist/` 아래에 배포 파일을 생성합니다.

| 파일              | 설명                       |
| ----------------- | -------------------------- |
| `dist/index.js`   | ESM 번들입니다.            |
| `dist/index.cjs`  | CommonJS 번들입니다.       |
| `dist/index.d.ts` | TypeScript 선언입니다.     |
| `dist/style.css`  | 라이브러리 기본 CSS입니다. |

`dist/`는 Git에는 올리지 않지만 npm 패키지에는 포함됩니다.

## 검증 절차

기능 변경이나 문서 변경 후 기본적으로 다음 명령어를 실행합니다.

```bash
npm run verify
```

배포 전에는 패키지 포함 파일도 확인합니다.

```bash
npm run pack:dry
```

`npm run pack:dry` 출력에서 `dist/`, `README.md`, `LICENSE`, `CHANGELOG.md`, `docs/`가 포함되는지 확인합니다. `src/`, `examples/`, 테스트 파일, 로컬 설정 파일은 배포 패키지에 포함하지 않습니다.

## 배포 체크리스트

1. `CHANGELOG.md`에 배포 버전과 변경 사항을 기록합니다.
2. `package.json`의 `version`을 SemVer 기준에 맞게 변경합니다.
3. `npm run verify`를 실행합니다.
4. `npm run pack:dry`로 패키지 파일 목록을 확인합니다.
5. npm 로그인 상태를 확인합니다.
6. `npm publish`를 실행합니다.

## 버전 정책

- `patch`: 버그 수정, 문서 보강, 내부 구현 개선처럼 기존 API를 깨지 않는 변경입니다.
- `minor`: 하위 호환되는 새 기능 추가입니다.
- `major`: 기존 API나 동작을 깨는 변경입니다.

초기 `0.x` 버전에서는 API가 빠르게 바뀔 수 있으므로, breaking change는 `CHANGELOG.md`에 명확히 기록합니다.

## Git과 npm 패키지 관리

- `AGENTS.md`는 로컬 작업 지침 파일로 Git에 올리지 않습니다.
- `node_modules/`, `dist/`, `coverage/`, `*.tgz`는 Git에 올리지 않습니다.
- npm 패키지는 `package.json`의 `files` 목록을 기준으로 필요한 파일만 포함합니다.
- `.npmignore`는 패키지에 들어가지 않아야 하는 개발용 파일을 한 번 더 제외하는 안전장치입니다.
