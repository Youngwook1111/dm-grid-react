# 사용 가이드

이 문서는 `dm-grid-react`를 React 애플리케이션에 붙여서 그리드, 차트, 그리드-차트 연동을 구성하는 방법을 설명합니다. 전체 prop 목록은 [API 문서](./API.md)를 함께 확인하세요.

## 설치와 스타일

```bash
npm install dm-grid-react
```

컴포넌트와 기본 스타일을 함께 불러옵니다.

```tsx
import { DmBarChart, DmGrid, createDmChartData } from "dm-grid-react";
import "dm-grid-react/style.css";
```

## Grid 기본 구성

`DmGrid`는 `columns`와 `rows`를 기준으로 렌더링됩니다. 안정적인 선택 상태와 차트 연동을 위해 `getRowId`를 지정하는 것을 권장합니다.

```tsx
type SalesRow = {
  id: number;
  region: string;
  product: string;
  revenue: number;
  growth: number;
};

const columns = [
  { field: "region", headerName: "Region", sortable: true, filterable: true },
  { field: "product", headerName: "Product", filterable: true },
  { field: "revenue", headerName: "Revenue", sortable: true, resizable: true },
] satisfies Array<DmColumnDef<SalesRow>>;

export function SalesGrid({ rows }: { rows: SalesRow[] }) {
  return <DmGrid columns={columns} rows={rows} getRowId={(row) => row.id} />;
}
```

컬럼은 다음 옵션을 주로 사용합니다.

| 옵션         | 설명                                  |
| ------------ | ------------------------------------- |
| `field`      | row 객체에서 표시할 필드입니다.       |
| `headerName` | 헤더에 표시할 이름입니다.             |
| `width`      | 컬럼 초기 너비입니다.                 |
| `minWidth`   | 리사이즈 시 유지할 최소 너비입니다.   |
| `sortable`   | 헤더 클릭 정렬을 활성화합니다.        |
| `filterable` | 엑셀 스타일 컬럼 필터를 활성화합니다. |
| `resizable`  | 컬럼 너비 조절 핸들을 표시합니다.     |
| `renderCell` | 셀 표시 방식을 직접 정의합니다.       |

## 정렬

`sortable: true`인 컬럼 헤더를 클릭하면 정렬 상태가 바뀝니다.

1. 내림차순
2. 오름차순
3. 정렬 취소

현재 정렬 방향은 헤더의 화살표 아이콘과 `aria-sort` 속성으로 표시됩니다. 사용자는 숫자 컬럼과 문자 컬럼 모두 같은 방식으로 정렬할 수 있습니다.

## 필터

그리드는 전체 텍스트 검색과 컬럼별 필터를 함께 지원합니다. 여러 필터를 동시에 적용하면 모든 조건을 만족하는 row만 표시됩니다.

### 전체 텍스트 검색

앱에서 검색어 상태를 관리하고 `filterText`로 전달합니다.

```tsx
const [searchText, setSearchText] = useState("");

return (
  <>
    <input value={searchText} onChange={(event) => setSearchText(event.target.value)} />
    <DmGrid columns={columns} rows={rows} filterText={searchText} />
  </>
);
```

`filterText`는 row의 모든 셀 값을 대상으로 대소문자 구분 없이 검색합니다.

### 컬럼 필터

컬럼에 `filterable: true`를 지정하면 헤더에 필터 버튼이 표시됩니다. 필터 메뉴에는 두 종류의 검색이 있습니다.

- `Filter {Column} text`: 해당 컬럼 값 자체를 텍스트로 필터링합니다.
- `Search {Column} values`: 체크박스 값 목록 안에서만 검색합니다.

`Select all` 체크박스는 현재 컬럼의 전체 값 선택과 해제를 담당합니다. 별도의 clear 버튼 없이 전체 선택으로 필터를 초기 상태에 가깝게 되돌릴 수 있습니다.

## 선택과 키보드 이동

row 선택 상태를 외부에서 관리하려면 `selectedRowId`와 `onSelectedRowIdChange`를 함께 사용합니다.

```tsx
const [selectedRowId, setSelectedRowId] = useState<string | number>();

<DmGrid
  columns={columns}
  rows={rows}
  getRowId={(row) => row.id}
  selectedRowId={selectedRowId}
  onSelectedRowIdChange={(rowId) => setSelectedRowId(rowId)}
/>;
```

row를 클릭하면 선택 상태가 변경됩니다. 그리드에 포커스가 있을 때 `ArrowUp`, `ArrowDown` 키로 선택 row를 이동할 수 있습니다.

## 가상 스크롤과 고정 헤더

많은 row를 다룰 때는 `virtualized`를 사용합니다.

```tsx
<DmGrid
  columns={columns}
  rows={rows}
  virtualized
  height={360}
  rowHeight={40}
  overscan={6}
/>
```

`height`는 그리드 뷰포트 높이를 고정합니다. 필터 결과가 비어도 그리드의 세로 길이는 유지됩니다. 스크롤을 내릴 때 컬럼 헤더는 상단에 고정되어 현재 컬럼 구조를 계속 확인할 수 있습니다.

## 페이징

`pagination`을 켜면 필터와 정렬이 적용된 결과를 페이지 단위로 나눠 보여줍니다.

```tsx
<DmGrid
  columns={columns}
  rows={rows}
  pagination
  pageSize={25}
  pageSizeOptions={[10, 25, 50]}
/>
```

하단 컨트롤에서 이전/다음 페이지로 이동할 수 있고, `Rows per page` 선택으로 페이지 크기를 바꿀 수 있습니다. 페이지 크기를 바꾸거나 컬럼 필터 조건이 달라지면 첫 페이지로 돌아갑니다.

페이징과 가상 스크롤을 함께 사용할 수 있습니다. 이 경우 먼저 전체 결과를 페이지로 나눈 뒤, 현재 페이지 안에서만 가상 스크롤이 적용됩니다.

## 컬럼 리사이즈

컬럼에 `resizable: true`를 지정하면 헤더 오른쪽에 리사이즈 핸들이 표시됩니다.

```tsx
{ field: "revenue", headerName: "Revenue", width: 140, minWidth: 96, resizable: true }
```

사용자가 드래그한 너비는 현재 그리드 인스턴스 상태로 유지됩니다.

## 컬럼 이동

`columnReorderable`을 켜면 헤더를 드래그해서 컬럼 순서를 바꿀 수 있습니다.

```tsx
<DmGrid columns={columns} rows={rows} columnReorderable />
```

드래그할 컬럼 헤더를 잡고 원하는 위치의 헤더 위에 놓으면 컬럼 순서가 즉시 변경됩니다. row 셀 순서도 헤더 순서와 함께 바뀝니다.

## 셀 커스텀 렌더링

`renderCell`로 값 표시 방식을 바꿀 수 있습니다.

```tsx
{
  field: "growth",
  headerName: "Growth",
  sortable: true,
  renderCell: (value) => (
    <strong style={{ color: Number(value) >= 0 ? "#047857" : "#b91c1c" }}>
      {Number(value).toFixed(1)}%
    </strong>
  ),
}
```

## Chart 기본 구성

차트는 `DmBarChart`, `DmLineChart`를 제공합니다. `data`는 `label`과 `value`를 가진 배열입니다.

```tsx
const chartData = [
  { label: "Seoul", value: 1200 },
  { label: "Busan", value: 860 },
];

<DmBarChart data={chartData} legendLabel="Revenue" ariaLabel="Revenue by region" />;
```

라인 차트도 동일한 데이터 구조를 사용합니다.

```tsx
<DmLineChart data={chartData} legendLabel="Revenue" ariaLabel="Revenue trend" />
```

## Grid와 Chart 연동

`createDmChartData`를 사용하면 그리드 row에서 바로 차트 데이터를 만들 수 있습니다.

```tsx
const chartData = createDmChartData(rows, {
  labelField: "region",
  valueField: "revenue",
  selectedRowIds: selectedRowId ? [selectedRowId] : undefined,
  getRowId: (row) => row.id,
});
```

`selectedRowIds`를 전달하면 선택된 row만 차트 데이터에 반영할 수 있습니다. 그리드 선택과 차트를 연결할 때는 그리드의 `getRowId`와 차트 데이터 생성의 `getRowId`를 같은 기준으로 맞추세요.

`recommendDmChart`는 데이터 개수와 값의 흐름을 기준으로 막대 차트 또는 라인 차트 추천값을 반환합니다.

## 테마 적용

기본 스타일은 CSS 변수로 커스터마이징할 수 있습니다. 그리드 컨테이너나 상위 래퍼에 변수를 지정하면 해당 범위 안의 그리드에만 테마가 적용됩니다.

```css
.executive-grid {
  --dm-grid-header-bg: #111827;
  --dm-grid-header-color: #f9fafb;
  --dm-grid-selected-bg: #dbeafe;
}
```

차트는 `theme` prop으로 색상과 스타일을 조정합니다. 자세한 변수와 차트 테마 옵션은 [테마 문서](./THEMING.md)를 확인하세요.
