const { Server } = require("@modelcontextprotocol/sdk/server/index.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const { CallToolRequestSchema, ListToolsRequestSchema } = require("@modelcontextprotocol/sdk/types.js");
const axios = require('axios');
require('dotenv').config({ quiet: true });

const API_BASE = process.env.API_BASE_URL || 'http://localhost:3000/api';
const api = axios.create({ baseURL: API_BASE });

const server = new Server(
  {
    name: "kanban-agent-manager",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "explore_workspaces",
        description: "Retrieves available workspaces and boards to orient the agent.",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "read_board_tasks",
        description: "Fetches active tasks for a specific board.",
        inputSchema: {
          type: "object",
          properties: {
            board_id: { type: "string", description: "The UUID of the board" },
            status_filter: { type: "string", enum: ["BACKLOG", "TODO", "IN_PROGRESS", "BLOCKED", "DONE"] },
          },
          required: ["board_id"],
        },
      },
      {
        name: "create_task",
        description: "Injects a new item into the 'TODO' queue.",
        inputSchema: {
          type: "object",
          properties: {
            board_id: { type: "string" },
            title: { type: "string" },
            description: { type: "string" },
          },
          required: ["board_id", "title"],
        },
      },
      {
        name: "update_task_progress",
        description: "Moves the card and appends the agent's log.",
        inputSchema: {
          type: "object",
          properties: {
            task_id: { type: "string" },
            new_status: { type: "string", enum: ["BACKLOG", "TODO", "IN_PROGRESS", "BLOCKED", "DONE"] },
            log_message: { type: "string", description: "The AI's thought process or progress log" },
          },
          required: ["task_id"],
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "explore_workspaces": {
        const res = await api.get('/workspaces/full/all');
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }

      case "read_board_tasks": {
        const res = await api.get('/tasks', { 
          params: { 
            board_id: args.board_id,
            status: args.status_filter
          } 
        });
        return { content: [{ type: "text", text: JSON.stringify(res.data, null, 2) }] };
      }

      case "create_task": {
        const res = await api.post('/tasks', {
          board_id: args.board_id,
          title: args.title,
          description: args.description,
          status: 'TODO'
        });
        return { content: [{ type: "text", text: `Task created: ${JSON.stringify(res.data)}` }] };
      }

      case "update_task_progress": {
        const res = await api.patch(`/tasks/${args.task_id}`, {
          status: args.new_status,
          log_message: args.log_message
        });
        return { content: [{ type: "text", text: `Task updated: ${JSON.stringify(res.data)}` }] };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMsg = error.response?.data?.error || error.message;
    return {
      content: [{ type: "text", text: `Error: ${errorMsg}` }],
      isError: true,
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Kanban MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});
