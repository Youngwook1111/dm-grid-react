# API 문서 초안

## Grid

### `DmGrid`

```tsx
<DmGrid columns={columns} rows={rows} />
```

주요 props:

| Prop                    | Type                               | 설명                          |
| ----------------------- | ---------------------------------- | ----------------------------- |
| `columns`               | `DmColumnDef<TRow>[]`              | 컬럼 정의 목록                |
| `rows`                  | `TRow[]`                           | 렌더링할 행 데이터            |
| `getRowId`              | `(row, index) => string \| number` | 행 고유 ID 생성 함수          |
| `emptyMessage`          | `string`                           | 행이 없을 때 표시할 문구      |
| `filterText`            | `string`                           | 전체 컬럼 대상 텍스트 필터    |
| `selectedRowId`         | `string \| number`                 | 선택된 행 ID                  |
| `onSelectedRowIdChange` | `(rowId, row) => void`             | 행 선택 변경 콜백             |
| `columnReorderable`     | `boolean`                          | 헤더 드래그 기반 컬럼 이동    |
| `pagination`            | `boolean`                          | 클라이언트 페이징 활성화      |
| `pageSize`              | `number`                           | 페이지당 행 수                |
| `pageSizeOptions`       | `number[]`                         | 페이지 크기 선택 옵션         |
| `virtualized`           | `boolean`                          | 가상 스크롤 활성화            |
| `height`                | `number`                           | 가상 스크롤 컨테이너 높이     |
| `rowHeight`             | `number`                           | 가상 스크롤용 고정 행 높이    |
| `overscan`              | `number`                           | 화면 밖에 추가 렌더링할 행 수 |

### `DmColumnDef`

| Field        | Type                        | 설명                            |
| ------------ | --------------------------- | ------------------------------- |
| `field`      | `keyof TRow`                | 행 데이터에서 읽을 필드         |
| `headerName` | `string`                    | 컬럼 헤더 표시명                |
| `width`      | `number`                    | 초기 컬럼 너비                  |
| `minWidth`   | `number`                    | 리사이즈 최소 너비              |
| `sortable`   | `boolean`                   | 헤더 클릭 정렬 활성화           |
| `filterable` | `boolean`                   | 컬럼 텍스트/값 검색 필터 활성화 |
| `resizable`  | `boolean`                   | 컬럼 리사이즈 활성화            |
| `renderCell` | `(value, row) => ReactNode` | 셀 커스텀 렌더러                |

## Charts

### `DmBarChart`

```tsx
<DmBarChart data={data} ariaLabel="Revenue by region" legendLabel="Revenue" />
```

### `DmLineChart`

```tsx
<DmLineChart data={data} ariaLabel="Revenue trend" legendLabel="Revenue" />
```

공통 chart props:

| Prop          | Type                                 | 설명                          |
| ------------- | ------------------------------------ | ----------------------------- |
| `data`        | `{ label: string; value: number }[]` | 차트 데이터                   |
| `height`      | `number`                             | SVG viewBox 높이              |
| `ariaLabel`   | `string`                             | 접근성 label                  |
| `showTooltip` | `boolean`                            | hover/focus tooltip 표시 여부 |
| `showLegend`  | `boolean`                            | legend 표시 여부              |
| `legendLabel` | `string`                             | 단일 시리즈 legend label      |
| `theme`       | `DmChartTheme`                       | 차트 색상 테마                |

## Grid-Chart Helpers

### `createDmChartData`

Grid 행 데이터를 chart 데이터로 변환합니다.

```ts
const data = createDmChartData(rows, {
  labelField: "region",
  valueField: "revenue",
  selectedRowIds: [selectedRowId],
  getRowId: (row) => row.id,
});
```

### `recommendDmChart`

행 데이터와 컬럼 정의를 보고 문자열 컬럼을 label, 숫자 컬럼을 value 후보로 추천합니다.

```ts
const recommendation = recommendDmChart(rows, columns);
```

반환값:

```ts
{
  type: "bar" | "line";
  labelField: keyof TRow;
  valueField: keyof TRow;
}
```

추천할 수 없는 데이터 구조면 `null`을 반환합니다.
