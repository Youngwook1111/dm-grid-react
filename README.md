# dm-grid-react

React + TypeScript 환경에서 사용할 그리드와 차트 컴포넌트 라이브러리입니다. 데이터 그리드, 기본 차트, 그리드-차트 연동을 작고 예측 가능한 API로 제공하는 것을 목표로 합니다.

## 빠른 시작

```bash
npm install dm-grid-react
```

스타일을 함께 불러옵니다.

```tsx
import { DmBarChart, DmGrid, createDmChartData } from "dm-grid-react";
import "dm-grid-react/style.css";
```

기본 Grid 사용 예시:

```tsx
type SalesRow = {
  id: number;
  region: string;
  product: string;
  revenue: number;
};

const rows: SalesRow[] = [
  { id: 1, region: "Seoul", product: "Grid", revenue: 1200 },
  { id: 2, region: "Busan", product: "Chart", revenue: 860 },
];

export function SalesGrid() {
  return (
    <DmGrid
      columns={[
        {
          field: "region",
          headerName: "Region",
          sortable: true,
          filterable: true,
          resizable: true,
        },
        { field: "product", headerName: "Product", filterable: true },
        { field: "revenue", headerName: "Revenue", sortable: true },
      ]}
      rows={rows}
      getRowId={(row) => row.id}
      columnReorderable
      pagination
      pageSize={25}
      virtualized
      height={360}
      rowHeight={40}
    />
  );
}
```

Grid 데이터로 Chart를 생성하는 예시:

```tsx
const chartData = createDmChartData(rows, {
  labelField: "region",
  valueField: "revenue",
});

export function SalesChart() {
  return (
    <DmBarChart ariaLabel="Revenue by region" data={chartData} legendLabel="Revenue" />
  );
}
```

## 로컬 개발

```bash
npm install
npm run dev
```

예제 앱은 기본적으로 `http://127.0.0.1:5173/`에서 실행됩니다.

## 문서

- [사용 가이드](./docs/USAGE.md)
- [API 문서](./docs/API.md)
- [테마 커스터마이징](./docs/THEMING.md)
- [개발 및 릴리즈 가이드](./docs/DEVELOPMENT.md)

## 검증

```bash
npm test
npm run build
npm run lint
npm run format:check
```
