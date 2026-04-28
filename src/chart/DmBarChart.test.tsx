import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DmBarChart } from "./DmBarChart";

describe("DmBarChart", () => {
  it("renders an accessible bar chart", () => {
    render(
      <DmBarChart
        ariaLabel="Revenue chart"
        data={[
          { label: "Q1", value: 120 },
          { label: "Q2", value: 180 },
        ]}
      />,
    );

    expect(screen.getByRole("img", { name: "Revenue chart" })).toBeInTheDocument();
    expect(screen.getByText("Q1")).toBeInTheDocument();
    expect(screen.getByText("180")).toBeInTheDocument();
  });

  it("shows a tooltip when a bar is hovered", () => {
    render(
      <DmBarChart
        ariaLabel="Revenue chart"
        data={[
          { label: "Q1", value: 120 },
          { label: "Q2", value: 180 },
        ]}
      />,
    );

    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    fireEvent.mouseEnter(screen.getByLabelText("Q2: 180"));

    expect(screen.getByRole("tooltip")).toHaveTextContent("Q2: 180");
  });

  it("renders a legend when a legend label is provided", () => {
    render(
      <DmBarChart
        ariaLabel="Revenue chart"
        legendLabel="Revenue"
        data={[{ label: "Q1", value: 120 }]}
      />,
    );

    expect(screen.getByRole("list", { name: "Chart legend" })).toBeInTheDocument();
    expect(screen.getByRole("listitem", { name: "Revenue" })).toBeInTheDocument();
  });

  it("applies chart theme colors", () => {
    render(
      <DmBarChart
        ariaLabel="Revenue chart"
        theme={{ primaryColor: "#0f766e", axisColor: "#64748b", textColor: "#111827" }}
        data={[{ label: "Q1", value: 120 }]}
      />,
    );

    expect(document.querySelector(".dm-chart")).toHaveStyle({
      "--dm-chart-primary-color": "#0f766e",
      "--dm-chart-axis-color": "#64748b",
      "--dm-chart-text-color": "#111827",
    });
  });
});
