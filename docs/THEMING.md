# 테마 커스터마이징

그리드와 차트는 각각 다른 방식으로 테마를 적용할 수 있습니다. 그리드는 CSS 변수, 차트는 `theme` prop을 기본 확장 지점으로 사용합니다.

## Grid CSS 변수

그리드는 감싸는 요소에 CSS 변수를 선언해서 테마를 바꿀 수 있습니다.

```css
.my-grid-theme {
  --dm-grid-accent-color: #0f766e;
  --dm-grid-bg: #ffffff;
  --dm-grid-border-color: #b8c4d2;
  --dm-grid-cell-color: #1f2937;
  --dm-grid-header-bg: #e9eef5;
  --dm-grid-header-color: #243447;
  --dm-grid-hover-bg: #edfdfa;
  --dm-grid-selected-bg: #ccfbf1;
}
```

```tsx
<div className="my-grid-theme">
  <DmGrid columns={columns} rows={rows} />
</div>
```

주요 grid 변수:

| CSS variable                     | 설명                        |
| -------------------------------- | --------------------------- |
| `--dm-grid-accent-color`         | 정렬 아이콘, 포커스 색상    |
| `--dm-grid-bg`                   | 셀 배경색                   |
| `--dm-grid-border-color`         | 외곽선 색상                 |
| `--dm-grid-cell-color`           | 셀 텍스트 색상              |
| `--dm-grid-control-bg`           | 필터 버튼과 검색 입력 배경  |
| `--dm-grid-control-border-color` | 필터 버튼, 검색 입력 테두리 |
| `--dm-grid-header-bg`            | 헤더 배경색                 |
| `--dm-grid-header-color`         | 헤더 텍스트 색상            |
| `--dm-grid-hover-bg`             | 행 hover 배경색             |
| `--dm-grid-menu-bg`              | 필터 메뉴 배경색            |
| `--dm-grid-muted-color`          | 보조 텍스트 색상            |
| `--dm-grid-row-border-color`     | 행 구분선 색상              |
| `--dm-grid-selected-bg`          | 선택된 행 배경색            |
| `--dm-grid-shadow`               | 그리드 그림자               |

## Chart Theme

차트 컴포넌트는 `theme` prop으로 색상을 커스터마이징할 수 있습니다.

```tsx
const chartTheme = {
  primaryColor: "#0f766e",
  axisColor: "#94a3b8",
  textColor: "#1f2937",
  tooltipBackgroundColor: "#0f172a",
  tooltipTextColor: "#f8fafc",
};

<DmBarChart
  ariaLabel="Revenue by region"
  data={data}
  legendLabel="Revenue"
  theme={chartTheme}
/>;
```

## `DmChartTheme`

| Field                    | 설명                                        |
| ------------------------ | ------------------------------------------- |
| `primaryColor`           | bar, line, point, legend marker의 주요 색상 |
| `axisColor`              | 축 색상                                     |
| `textColor`              | label, value, legend text 색상              |
| `tooltipBackgroundColor` | tooltip 배경색                              |
| `tooltipTextColor`       | tooltip 텍스트 색상                         |

## CSS 변수

내부적으로 chart theme은 CSS 변수로 적용됩니다.

| CSS variable               | 기본값    |
| -------------------------- | --------- |
| `--dm-chart-primary-color` | `#2563eb` |
| `--dm-chart-axis-color`    | `#a7b0bd` |
| `--dm-chart-text-color`    | `#334155` |
| `--dm-chart-tooltip-bg`    | `#111827` |
| `--dm-chart-tooltip-text`  | `#ffffff` |

전역 CSS로 직접 덮어쓸 수도 있습니다.

```css
.my-chart-scope .dm-chart {
  --dm-chart-primary-color: #7c3aed;
  --dm-chart-axis-color: #94a3b8;
  --dm-chart-text-color: #111827;
}
```
