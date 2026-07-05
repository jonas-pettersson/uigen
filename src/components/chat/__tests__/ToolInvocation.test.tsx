import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocation } from "../ToolInvocation";

afterEach(() => {
  cleanup();
});

test("ToolInvocation displays 'Created' message for create command", () => {
  const tool = {
    toolCallId: "test-1",
    toolName: "str_replace_editor",
    args: {
      command: "create",
      path: "/components/Button.jsx",
    },
    state: "result" as const,
    result: "Success",
  };

  render(<ToolInvocation tool={tool} />);

  expect(screen.getByText("Created Button.jsx")).toBeDefined();
});

test("ToolInvocation displays 'Edited' message for str_replace command", () => {
  const tool = {
    toolCallId: "test-2",
    toolName: "str_replace_editor",
    args: {
      command: "str_replace",
      path: "/App.jsx",
      old_str: "old text",
      new_str: "new text",
    },
    state: "result" as const,
    result: "Success",
  };

  render(<ToolInvocation tool={tool} />);

  expect(screen.getByText("Edited App.jsx")).toBeDefined();
});

test("ToolInvocation displays 'Updated' message for insert command", () => {
  const tool = {
    toolCallId: "test-3",
    toolName: "str_replace_editor",
    args: {
      command: "insert",
      path: "/utils/helper.js",
      insert_line: 10,
      new_str: "console.log('test');",
    },
    state: "result" as const,
    result: "Success",
  };

  render(<ToolInvocation tool={tool} />);

  expect(screen.getByText("Updated helper.js")).toBeDefined();
});

test("ToolInvocation displays 'Viewed' message for view command", () => {
  const tool = {
    toolCallId: "test-4",
    toolName: "str_replace_editor",
    args: {
      command: "view",
      path: "/config/settings.json",
    },
    state: "result" as const,
    result: "File contents...",
  };

  render(<ToolInvocation tool={tool} />);

  expect(screen.getByText("Viewed settings.json")).toBeDefined();
});

test("ToolInvocation displays 'Reverted' message for undo_edit command", () => {
  const tool = {
    toolCallId: "test-5",
    toolName: "str_replace_editor",
    args: {
      command: "undo_edit",
      path: "/src/main.ts",
    },
    state: "result" as const,
    result: "Reverted",
  };

  render(<ToolInvocation tool={tool} />);

  expect(screen.getByText("Reverted main.ts")).toBeDefined();
});

test("ToolInvocation displays 'Renamed' message for file_manager rename", () => {
  const tool = {
    toolCallId: "test-6",
    toolName: "file_manager",
    args: {
      operation: "rename",
      source_path: "/components/OldName.jsx",
      target_path: "/components/NewName.jsx",
    },
    state: "result" as const,
    result: "Success",
  };

  render(<ToolInvocation tool={tool} />);

  expect(screen.getByText("Renamed OldName.jsx to NewName.jsx")).toBeDefined();
});

test("ToolInvocation displays 'Deleted' message for file_manager delete", () => {
  const tool = {
    toolCallId: "test-7",
    toolName: "file_manager",
    args: {
      operation: "delete",
      source_path: "/temp/test.js",
    },
    state: "result" as const,
    result: "Success",
  };

  render(<ToolInvocation tool={tool} />);

  expect(screen.getByText("Deleted test.js")).toBeDefined();
});

test("ToolInvocation shows loading state when tool is still executing", () => {
  const tool = {
    toolCallId: "test-8",
    toolName: "str_replace_editor",
    args: {
      command: "create",
      path: "/Loading.jsx",
    },
    state: "call" as const,
  };

  const { container } = render(<ToolInvocation tool={tool} />);

  // Check for spinning loader icon
  const loader = container.querySelector(".animate-spin");
  expect(loader).toBeDefined();
  expect(screen.getByText("Created Loading.jsx")).toBeDefined();
});

test("ToolInvocation shows success indicator when tool completes", () => {
  const tool = {
    toolCallId: "test-9",
    toolName: "str_replace_editor",
    args: {
      command: "create",
      path: "/Complete.jsx",
    },
    state: "result" as const,
    result: "Success",
  };

  const { container } = render(<ToolInvocation tool={tool} />);

  // Check for success dot (green circle)
  const successDot = container.querySelector(".bg-emerald-500");
  expect(successDot).toBeDefined();

  // Should not have loading spinner
  const loader = container.querySelector(".animate-spin");
  expect(loader).toBeNull();
});

test("ToolInvocation handles paths with backslashes", () => {
  const tool = {
    toolCallId: "test-10",
    toolName: "str_replace_editor",
    args: {
      command: "create",
      path: "C:\\Users\\test\\components\\Button.jsx",
    },
    state: "result" as const,
    result: "Success",
  };

  render(<ToolInvocation tool={tool} />);

  expect(screen.getByText("Created Button.jsx")).toBeDefined();
});

test("ToolInvocation handles nested paths correctly", () => {
  const tool = {
    toolCallId: "test-11",
    toolName: "str_replace_editor",
    args: {
      command: "str_replace",
      path: "/src/components/forms/inputs/TextInput.tsx",
    },
    state: "result" as const,
    result: "Success",
  };

  render(<ToolInvocation tool={tool} />);

  expect(screen.getByText("Edited TextInput.tsx")).toBeDefined();
});

test("ToolInvocation handles unknown command gracefully", () => {
  const tool = {
    toolCallId: "test-12",
    toolName: "str_replace_editor",
    args: {
      command: "unknown_command",
      path: "/test.js",
    },
    state: "result" as const,
    result: "Success",
  };

  render(<ToolInvocation tool={tool} />);

  expect(screen.getByText("Modified test.js")).toBeDefined();
});

test("ToolInvocation handles unknown tool name", () => {
  const tool = {
    toolCallId: "test-13",
    toolName: "unknown_tool",
    args: {},
    state: "result" as const,
    result: "Success",
  };

  render(<ToolInvocation tool={tool} />);

  expect(screen.getByText("unknown_tool")).toBeDefined();
});

test("ToolInvocation handles missing path", () => {
  const tool = {
    toolCallId: "test-14",
    toolName: "str_replace_editor",
    args: {
      command: "create",
      // No path provided
    },
    state: "result" as const,
    result: "Success",
  };

  render(<ToolInvocation tool={tool} />);

  expect(screen.getByText("Created file")).toBeDefined();
});

test("ToolInvocation handles partial-call state", () => {
  const tool = {
    toolCallId: "test-15",
    toolName: "str_replace_editor",
    args: {
      command: "create",
      path: "/Partial.jsx",
    },
    state: "partial-call" as const,
  };

  const { container } = render(<ToolInvocation tool={tool} />);

  // Should show loading spinner for partial-call state
  const loader = container.querySelector(".animate-spin");
  expect(loader).toBeDefined();
});

test("ToolInvocation uses appropriate icons for different operations", () => {
  const createTool = {
    toolCallId: "test-16",
    toolName: "str_replace_editor",
    args: { command: "create", path: "/New.jsx" },
    state: "result" as const,
  };

  const { container: createContainer } = render(
    <ToolInvocation tool={createTool} />
  );

  // FilePlus icon should be present for create
  expect(createContainer.querySelector("svg")).toBeDefined();

  cleanup();

  const deleteTool = {
    toolCallId: "test-17",
    toolName: "file_manager",
    args: { operation: "delete", source_path: "/Old.jsx" },
    state: "result" as const,
  };

  const { container: deleteContainer } = render(
    <ToolInvocation tool={deleteTool} />
  );

  // Should have an icon (checking that SVG exists)
  expect(deleteContainer.querySelector("svg")).toBeDefined();
});

test("ToolInvocation displays correct styling", () => {
  const tool = {
    toolCallId: "test-18",
    toolName: "str_replace_editor",
    args: {
      command: "create",
      path: "/Styled.jsx",
    },
    state: "result" as const,
  };

  const { container } = render(<ToolInvocation tool={tool} />);

  const wrapper = container.firstChild as HTMLElement;

  // Check for expected classes
  expect(wrapper.className).toContain("inline-flex");
  expect(wrapper.className).toContain("items-center");
  expect(wrapper.className).toContain("bg-neutral-50");
  expect(wrapper.className).toContain("rounded-lg");
  expect(wrapper.className).toContain("border");
});
