# MES 프로젝트 (JWT 제거 최종본)

문서 기준으로 4개 저장소를 정리한 결과물입니다.

## 구성

- `mes_final_260106/` — Spring Boot 백엔드 (인증 없음, Gradle 프로젝트)
- `mes-react-final/` — React 프론트엔드 중 이번 작업으로 변경된 파일만 포함 (`App.js`, `api/MesApi.js`).
  `DashboardPage.js`, `WorkOrderPage.js`, `MaterialPage.js`, `MesLayout.js` 등은 원본 저장소에서
  변경 사항이 없으므로 이 패키지에는 포함하지 않았습니다. 기존 파일을 그대로 두시면 됩니다.
- `mes_equipment/` — L2 수집기 (.NET 콘솔, JWT/로그인/죽은 코드 제거)
- `mes_machine/` — L1 장비 시뮬레이터 (.NET 콘솔, TCP 서버, 변경 없음)

## 빌드 / 실행

**백엔드**
```
cd mes_final_260106
./gradlew bootRun
```
DB는 `sql/init_data.sql`을 먼저 MySQL 클라이언트로 실행해 스키마와 초기 데이터를 넣어주세요.
`DB_PASSWORD` 환경변수를 설정하지 않으면 기본값 `changeme`가 사용됩니다.

**L1 장비 시뮬레이터**
```
cd mes_machine
dotnet run
```

**L2 수집기**
```
cd mes_equipment
dotnet run
```
L1을 먼저 띄운 뒤 L2를 실행해야 TCP 연결이 정상적으로 이뤄집니다.

**프론트엔드**
기존 `mes-react-final` 저장소에 `src/App.js`, `src/api/MesApi.js`만 교체하고
`LoginPage.js`, `SignUpPage.js`, `AxiosInstance.js`, `utils/Common.js`는 삭제하면 됩니다.

## 참고 사항

- `CustomException` / `GlobalExceptionHandler`는 원본 문서에 상세 구현이 없어 자재 부족(SHORTAGE)
  처리 흐름과 일치하도록 새로 작성했습니다. L2의 `ApiService.ReportProductionAsync`가 응답 바디에
  `SHORTAGE` 문자열이 포함되어 있는지로 분기하므로, 예외 메시지에 반드시 해당 문자열이 남도록
  구성했습니다.
- `build.gradle`의 `spring-boot-starter-webmvc` / `spring-boot-starter-data-jpa-test` /
  `spring-boot-starter-webmvc-test`는 실제 존재하지 않는 아티팩트라 `spring-boot-starter-web`,
  `spring-boot-starter-test`로 정정했습니다.
- Man(작업자) 축은 문서에 명시된 대로 이번 버전에서 추적하지 않습니다.
