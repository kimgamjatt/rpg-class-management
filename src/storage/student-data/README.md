# 학생 개별 저장공간

이 폴더는 각 학생의 개별 데이터를 저장하는 공간입니다.

## 폴더 구조
```
/storage/student-data/
├── student-1/
│   ├── wallet.json (경험치, 메소, 다이아)
│   ├── inventory.json (보유 아이템)
│   ├── praise-cards.json (받은 칭찬카드)
│   ├── mission-history.json (완료한 미션 기록)
│   ├── achievements.json (성취 기록)
│   └── preferences.json (개인 설정)
├── student-2/
│   └── ...
└── ...
```

## 데이터 구조
- wallet.json: 경험치, 메소, 다이아 등 재화 정보
- inventory.json: 획득한 아이템과 장비
- praise-cards.json: 받은 칭찬카드 목록
- mission-history.json: 완료한 모든 미션 기록
- achievements.json: 달성한 성취와 업적
- preferences.json: 개인 설정과 취향