import { describe, expect, it } from "vitest";

import { createDmChartData, recommendDmChart } from "./data";

type SalesRow = {
  id: number;
  region: string;
  revenue: number;
};

describe("createDmChartData", () => {
  it("creates chart data from selected rows", () => {
    const rows: SalesRow[] = [
      { id: 1, region: "Seoul", revenue: 1200 },
      { id: 2, region: "Busan", revenue: 860 },
    ];

    expect(
      createDmChartData(rows, {
        labelField: "region",
        valueField: "revenue",
        selectedRowIds: [2],
        getRowId: (row) => row.id,
      }),
    ).toEqual([{ label: "Busan", value: 860 }]);
  });

  it("uses all rows when no selected row ids are provided", () => {
    const rows: SalesRow[] = [
      { id: 1, region: "Seoul", revenue: 1200 },
      { id: 2, region: "Busan", revenue: 860 },
    ];

    expect(
      createDmChartData(rows, {
        labelField: "region",
        valueField: "revenue",
      }),
    ).toEqual([
      { label: "Seoul", value: 1200 },
      { label: "Busan", value: 860 },
    ]);
  });
});

describe("recommendDmChart", () => {
  it("recommends label and value fields from string and number columns", () => {
    const rows: SalesRow[] = [
      { id: 1, region: "Seoul", revenue: 1200 },
      { id: 2, region: "Busan", revenue: 860 },
    ];

    expect(
      recommendDmChart(rows, [
        { field: "region", headerName: "Region" },
        { field: "revenue", headerName: "Revenue" },
      ]),
    ).toEqual({
      type: "bar",
      labelField: "region",
      valueField: "revenue",
    });
  });

  it("returns null when rows do not contain a string and number field pair", () => {
    expect(
      recommendDmChart(
        [{ id: 1, enabled: true }],
        [
          { field: "id", headerName: "ID" },
          { field: "enabled", headerName: "Enabled" },
        ],
      ),
    ).toBeNull();
  });
});
