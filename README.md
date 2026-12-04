# Pair Studio · 페어틀 메이커

일러스트를 올리고 텍스트를 고쳐서 나만의 페어틀을 PNG 이미지로 저장하는 사이트예요.

## 기능
- 1920×1080 가로 한 장짜리 페어틀
- 편집창은 카테고리마다 펼치기/접기: 메인, 캐릭터 A, 캐릭터 B, 노래, 키워드, 테마·배경, 크레딧
- 일러스트: 미리보기에서 드래그로 이동, 휠(트랙패드 핀치)로 확대/축소, 더블클릭으로 원위치. 편집창 슬라이더로도 조정
- 테마 4종(크림 핑크 · 라일락 · 미드나잇 · 모노) + 강조색, 배경 이미지(흐림 조절)
- PNG 저장(1x/2x/3x), 작업 파일(.json) 저장/불러오기, 브라우저 자동 저장

## 구조
빌드 과정이 없는 정적 사이트예요.

```
dist/index.html   화면 뼈대
dist/style.css    편집 화면 + 페어틀 카드 디자인
dist/app.js       데이터, 렌더링, 편집, 저장 기능
```

PNG 저장은 [html-to-image](https://github.com/bubkoo/html-to-image)를 CDN으로 불러와요.

## 배포
- **Vercel:** vercel.com → Add New… → Project → 이 저장소 Import → 그대로 Deploy (`vercel.json`이 `dist` 폴더를 지정해 둠). 이후 main에 푸시할 때마다 자동 재배포.
- **GitHub Pages:** `.github/workflows/pages.yml`이 main 푸시 때 `dist`를 배포.

## 로컬에서 보기
`dist/index.html`을 브라우저로 열거나 `npx serve dist` 실행.
