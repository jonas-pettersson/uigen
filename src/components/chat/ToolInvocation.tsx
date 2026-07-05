"use client";

import { Loader2, FileEdit, FilePlus, Eye, Trash2 } from "lucide-react";

interface ToolInvocationArgs {
  command?: string;
  path?: string;
  file_text?: string;
  old_str?: string;
  new_str?: string;
  operation?: string;
  source_path?: string;
  target_path?: string;
  [key: string]: unknown;
}

interface ToolInvocationData {
  toolCallId: string;
  toolName: string;
  args: ToolInvocationArgs;
  state: "call" | "result" | "partial-call";
  result?: unknown;
}

interface ToolInvocationProps {
  tool: ToolInvocationData;
}

/**
 * Formats a file path for display by extracting the filename
 */
function getFileName(path: string): string {
  const normalized = path.replace(/\\/g, "/");
  const parts = normalized.split("/");
  return parts[parts.length - 1] || path;
}

/**
 * Generates a user-friendly message for str_replace_editor tool calls
 */
function getStrReplaceMessage(args: ToolInvocationArgs): {
  icon: React.ReactNode;
  message: string;
} {
  const fileName = args.path ? getFileName(args.path) : "file";

  switch (args.command) {
    case "create":
      return {
        icon: <FilePlus className="w-3 h-3 text-emerald-600" />,
        message: `Created ${fileName}`,
      };

    case "str_replace":
      return {
        icon: <FileEdit className="w-3 h-3 text-blue-600" />,
        message: `Edited ${fileName}`,
      };

    case "insert":
      return {
        icon: <FileEdit className="w-3 h-3 text-blue-600" />,
        message: `Updated ${fileName}`,
      };

    case "view":
      return {
        icon: <Eye className="w-3 h-3 text-neutral-600" />,
        message: `Viewed ${fileName}`,
      };

    case "undo_edit":
      return {
        icon: <FileEdit className="w-3 h-3 text-amber-600" />,
        message: `Reverted ${fileName}`,
      };

    default:
      return {
        icon: <FileEdit className="w-3 h-3 text-neutral-600" />,
        message: `Modified ${fileName}`,
      };
  }
}

/**
 * Generates a user-friendly message for file_manager tool calls
 */
function getFileManagerMessage(args: ToolInvocationArgs): {
  icon: React.ReactNode;
  message: string;
} {
  const sourceName = args.source_path ? getFileName(args.source_path) : "";
  const targetName = args.target_path ? getFileName(args.target_path) : "";

  switch (args.operation) {
    case "rename":
      return {
        icon: <FileEdit className="w-3 h-3 text-blue-600" />,
        message: `Renamed ${sourceName} to ${targetName}`,
      };

    case "delete":
      return {
        icon: <Trash2 className="w-3 h-3 text-red-600" />,
        message: `Deleted ${sourceName}`,
      };

    default:
      return {
        icon: <FileEdit className="w-3 h-3 text-neutral-600" />,
        message: `File operation: ${args.operation || "unknown"}`,
      };
  }
}

/**
 * Gets the appropriate icon and message for a tool invocation
 */
function getToolMessage(
  toolName: string,
  args: ToolInvocationArgs
): { icon: React.ReactNode; message: string } {
  switch (toolName) {
    case "str_replace_editor":
      return getStrReplaceMessage(args);

    case "file_manager":
      return getFileManagerMessage(args);

    default:
      return {
        icon: <FileEdit className="w-3 h-3 text-neutral-600" />,
        message: toolName,
      };
  }
}

/**
 * Displays a user-friendly representation of an AI tool invocation
 */
export function ToolInvocation({ tool }: ToolInvocationProps) {
  const { icon, message } = getToolMessage(tool.toolName, tool.args);
  const isLoading = tool.state !== "result";

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs border border-neutral-200">
      {isLoading ? (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      ) : (
        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
      )}
      {icon}
      <span className="text-neutral-700">{message}</span>
    </div>
  );
}
