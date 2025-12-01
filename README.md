# INDL Homepage

주식회사 인들(INDL) 공식 홈페이지 시스템

## 주요 기능

### 메인 페이지
- 회사 소개
- 서비스 소개 (AI 트레이딩, 블록체인/코인 개발, 주식 트레이딩)
- 기술 스택 소개
- 문의하기 폼
- 반응형 디자인 (모바일 최적화)
- 페이지 전환 애니메이션

### 관리자 페이지 (/admin)
- 문의사항 관리 (조회, 상태 변경, 삭제)
- 텔레그램 광고 발송
- 티스토리 블로그 포스팅
- 설정 관리 (API 키, 알림 설정)

## 설치 및 실행

### 요구사항
- Node.js 14.0 이상

### 설치
```bash
npm install
```

### 실행
```bash
npm start
```

또는 Windows에서:
```
start-server.bat 더블클릭
```

### 접속
- 메인 페이지: http://localhost:3000
- 관리자 페이지: http://localhost:3000/admin

### 기본 관리자 계정
- Username: admin
- Password: indl2024!

## 설정 가이드

### 텔레그램 설정
1. @BotFather에서 봇 생성
2. Bot Token 획득
3. 채널/그룹의 Chat ID 확인
4. 관리자 Settings에서 입력

### 티스토리 설정
1. 티스토리 Open API에서 앱 등록
2. Access Token 획득
3. 관리자 Settings에서 입력

## 파일 구조

```
indl-homepage/
├── server.js           # Express 서버
├── package.json        # 프로젝트 설정
├── start-server.bat    # Windows 시작 스크립트
├── start-server.sh     # Linux/Mac 시작 스크립트
├── public/
│   ├── index.html      # 메인 페이지
│   └── admin.html      # 관리자 페이지
└── data/
    ├── inquiries.json  # 문의사항 데이터
    ├── config.json     # 설정 데이터
    └── admin.json      # 관리자 계정
```

## 퍼스널 컬러

- Primary: #FF9D5C (연한 주황색)
- Primary Light: #FFCBA4
- Primary Dark: #E87D3E
- Dark: #1A1A2E
- Darker: #0F0F1A

## 기술 스택

- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: Node.js, Express
- Database: JSON File Storage
- External APIs: Telegram Bot API, Tistory API

## 라이선스

Copyright (c) 2024 INDL Inc. All rights reserved.
