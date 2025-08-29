import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { GitHubTools } from './tools/GitHubTools';
import { JiraTools } from './tools/JiraTools';

export class DeveloperToolsMCPServer {
  private server: Server;
  private tools: Map<string, Tool> = new Map();
  private githubTools: GitHubTools;
  private jiraTools: JiraTools;

  constructor() {
    this.server = new Server(
      {
        name: 'developer-tools-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.githubTools = new GitHubTools();
    this.jiraTools = new JiraTools();
    
    this.registerTools();
    this.setupHandlers();
  }

  private registerTools(): void {
    // Register GitHub tools
    const githubToolList = this.githubTools.getToolList();
    githubToolList.forEach((tool: Tool) => {
      this.tools.set(tool.name, tool);
    });

    // Register Jira tools
    const jiraToolList = this.jiraTools.getToolList();
    jiraToolList.forEach((tool: Tool) => {
      this.tools.set(tool.name, tool);
    });

    console.log(`🔧 Registered ${this.tools.size} MCP tools`);
  }

  private setupHandlers(): void {
    // Handle list tools requests
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: Array.from(this.tools.values()),
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;
      
      try {
        const tool = this.tools.get(name);
        if (!tool) {
          throw new Error(`Tool '${name}' not found`);
        }

        console.log(`🔧 Executing tool: ${name}`, args);
        
        let result;
        if (name.startsWith('github_')) {
          result = await this.githubTools.executeTool(name, args);
        } else if (name.startsWith('jira_')) {
          result = await this.jiraTools.executeTool(name, args);
        } else {
          throw new Error(`Unknown tool category: ${name}`);
        }

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (error) {
        console.error(`❌ Error executing tool ${name}:`, error);
        throw error;
      }
    });
  }

  public async start(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.log('🚀 MCP Server started and ready to handle requests');
  }

  public getAvailableTools(): Tool[] {
    return Array.from(this.tools.values());
  }

  public async stop(): Promise<void> {
    await this.server.close();
    console.log('🛑 MCP Server stopped');
  }
}
