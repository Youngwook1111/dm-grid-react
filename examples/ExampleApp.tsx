import { useMemo, useState } from "react";

import {
  DmBarChart,
  DmGrid,
  DmLineChart,
  createDmChartData,
  recommendDmChart,
} from "../src";

type SalesRow = {
  id: number;
  region: string;
  product: string;
  revenue: number;
};

const rows: SalesRow[] = [
  "Seoul",
  "Busan",
  "Incheon",
  "Daegu",
  "Daejeon",
  "Gwangju",
  "Ulsan",
  "Suwon",
].flatMap((region, regionIndex) =>
  Array.from({ length: 32 }, (_, index) => ({
    id: regionIndex * 32 + index + 1,
    region,
    product: index % 2 === 0 ? "Grid" : "Chart",
    revenue: 420 + regionIndex * 120 + index * 17,
  })),
);

const chartTheme = {
  primaryColor: "#0f766e",
  axisColor: "#94a3b8",
  textColor: "#1f2937",
  tooltipBackgroundColor: "#0f172a",
  tooltipTextColor: "#f8fafc",
};

const columns = [
  {
    field: "region",
    headerName: "Region",
    width: 160,
    sortable: true,
    filterable: true,
    resizable: true,
  },
  {
    field: "product",
    headerName: "Product",
    width: 160,
    sortable: true,
    filterable: true,
    resizable: true,
  },
  {
    field: "revenue",
    headerName: "Revenue",
    width: 140,
    sortable: true,
    resizable: true,
  },
] as const;

const themeExamples = [
  {
    name: "Executive",
    className: "example-grid-theme--executive",
  },
  {
    name: "Midnight",
    className: "example-grid-theme--midnight",
  },
  {
    name: "Fresh",
    className: "example-grid-theme--fresh",
  },
  {
    name: "Signal",
    className: "example-grid-theme--signal",
  },
];

export function ExampleApp() {
  const [filterText, setFilterText] = useState("");
  const [selectedRowId, setSelectedRowId] = useState<string | number>(1);
  const chartRows = useMemo(
    () =>
      rows.filter((row) =>
        [row.region, row.product, row.revenue].some((value) =>
          String(value).toLocaleLowerCase().includes(filterText.toLocaleLowerCase()),
        ),
      ),
    [filterText],
  );
  const chartRecommendation = recommendDmChart(chartRows, columns);
  const selectedChartData = createDmChartData(chartRows, {
    labelField: chartRecommendation?.labelField ?? "region",
    valueField: chartRecommendation?.valueField ?? "revenue",
    selectedRowIds: [selectedRowId],
    getRowId: (row) => row.id,
  });
  const chartData =
    selectedChartData.length > 0
      ? selectedChartData
      : createDmChartData(chartRows.slice(0, 12), {
          labelField: chartRecommendation?.labelField ?? "region",
          valueField: chartRecommendation?.valueField ?? "revenue",
        });

  return (
    <main className="example-shell">
      <section className="example-header">
        <h1>dm-grid-react</h1>
        <p>React grid and chart primitives for data-heavy interfaces.</p>
      </section>

      <section className="example-toolbar" aria-label="Grid controls">
        <label>
          Filter
          <input
            type="search"
            value={filterText}
            onChange={(event) => setFilterText(event.target.value)}
            placeholder="Region, product, revenue"
          />
        </label>
      </section>

      <section className="example-layout">
        <div className="example-grid-panel">
          <h2>Grid</h2>
          <DmGrid
            columns={columns}
            rows={rows}
            filterText={filterText}
            getRowId={(row) => row.id}
            selectedRowId={selectedRowId}
            onSelectedRowIdChange={setSelectedRowId}
            columnReorderable
            pagination
            pageSize={25}
            pageSizeOptions={[10, 25, 50]}
            virtualized
            height={520}
            rowHeight={40}
          />
        </div>

        <div>
          <h2>{selectedChartData.length > 0 ? "Selected Row Chart" : "Bar Chart"}</h2>
          <DmBarChart
            ariaLabel="Revenue by region"
            data={chartData}
            legendLabel="Revenue"
            theme={chartTheme}
          />
          <h2>Line Chart</h2>
          <DmLineChart
            ariaLabel="Revenue trend"
            data={chartData}
            legendLabel="Revenue"
            theme={chartTheme}
          />
        </div>
      </section>

      <section className="example-theme-section" aria-labelledby="grid-theme-title">
        <h2 id="grid-theme-title">Grid Themes</h2>
        <div className="example-theme-grid">
          {themeExamples.map((theme) => (
            <section className={`example-grid-theme ${theme.className}`} key={theme.name}>
              <h3>{theme.name}</h3>
              <DmGrid
                columns={columns}
                rows={rows.slice(0, 10)}
                getRowId={(row) => row.id}
                selectedRowId={selectedRowId}
                onSelectedRowIdChange={setSelectedRowId}
                columnReorderable
                virtualized
                height={240}
                rowHeight={40}
              />
            </section>
          ))}
        </div>
      </section>
    </main>
  );
}
