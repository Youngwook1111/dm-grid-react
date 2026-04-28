import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DmLineChart } from "./DmLineChart";

describe("DmLineChart", () => {
  it("renders an accessible line chart with labels and values", () => {
    render(
      <DmLineChart
        ariaLabel="Revenue trend"
        data={[
          { label: "Q1", value: 120 },
          { label: "Q2", value: 180 },
          { label: "Q3", value: 150 },
        ]}
      />,
    );

    expect(screen.getByRole("img", { name: "Revenue trend" })).toBeInTheDocument();
    expect(screen.getByText("Q1")).toBeInTheDocument();
    expect(screen.getByText("180")).toBeInTheDocument();
    expect(document.querySelector(".dm-chart__line")).toBeInTheDocument();
    expect(document.querySelectorAll(".dm-chart__point")).toHaveLength(3);
  });

  it("shows a tooltip when a point is focused", () => {
    render(
      <DmLineChart
        ariaLabel="Revenue trend"
        data={[
          { label: "Q1", value: 120 },
          { label: "Q2", value: 180 },
        ]}
      />,
    );

    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    fireEvent.focus(screen.getByLabelText("Q1: 120"));

    expect(screen.getByRole("tooltip")).toHaveTextContent("Q1: 120");
  });

  it("renders a legend when a legend label is provided", () => {
    render(
      <DmLineChart
        ariaLabel="Revenue trend"
        legendLabel="Revenue"
        data={[{ label: "Q1", value: 120 }]}
      />,
    );

    expect(screen.getByRole("list", { name: "Chart legend" })).toBeInTheDocument();
    expect(screen.getByRole("listitem", { name: "Revenue" })).toBeInTheDocument();
  });

  it("applies chart theme colors", () => {
    render(
      <DmLineChart
        ariaLabel="Revenue trend"
        theme={{ primaryColor: "#7c3aed", axisColor: "#475569", textColor: "#020617" }}
        data={[{ label: "Q1", value: 120 }]}
      />,
    );

    expect(document.querySelector(".dm-chart")).toHaveStyle({
      "--dm-chart-primary-color": "#7c3aed",
      "--dm-chart-axis-color": "#475569",
      "--dm-chart-text-color": "#020617",
    });
  });
});
