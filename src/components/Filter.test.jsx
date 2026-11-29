import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import Filter from "./Filter";

test("allows multiple level selections", () => {
  const handleClick = jest.fn();
  render(<Filter handleClick={handleClick} />);

  fireEvent.click(screen.getByRole("checkbox", {name: "Cantrips"}));
  fireEvent.click(screen.getByRole("checkbox", {name: "Level 3"}));

  expect(screen.getByRole("checkbox", {name: "Cantrips"})).toBeChecked();
  expect(screen.getByRole("checkbox", {name: "Level 3"})).toBeChecked();
  expect(handleClick).toHaveBeenLastCalledWith({
    levels: [0, 3],
    classes: []
  });
});

test("allows multiple class selections", () => {
  const handleClick = jest.fn();
  render(<Filter handleClick={handleClick} />);

  fireEvent.click(screen.getByRole("checkbox", {name: "Wizard"}));
  fireEvent.click(screen.getByRole("checkbox", {name: "Cleric"}));

  expect(screen.getByRole("checkbox", {name: "Wizard"})).toBeChecked();
  expect(screen.getByRole("checkbox", {name: "Cleric"})).toBeChecked();
  expect(handleClick).toHaveBeenLastCalledWith({
    levels: [],
    classes: ["wizard", "cleric"]
  });
});
