#!/usr/bin/env node

import { DeveloperToolsMCPServer } from './mcp/MCPServer';

async function main() {
  console.log('🚀 Starting MCP Developer Tools Server...\n');
  
  try {
    const mcpServer = new DeveloperToolsMCPServer();
    
    // Display available tools
    const tools = mcpServer.getAvailableTools();
    console.log('📋 Available MCP Tools:');
    tools.forEach((tool, index) => {
      console.log(`  ${index + 1}. ${tool.name}`);
      console.log(`     ${tool.description}`);
    });
    
    console.log(`\n🔧 Total tools registered: ${tools.length}`);
    console.log('🚀 MCP Server is ready to handle requests via stdio transport');
    
    // Start the MCP server
    await mcpServer.start();
    
    // Keep the process running
    process.on('SIGINT', async () => {
      console.log('\n🛑 Received SIGINT, shutting down gracefully...');
      await mcpServer.stop();
      process.exit(0);
    });
    
    process.on('SIGTERM', async () => {
      console.log('\n🛑 Received SIGTERM, shutting down gracefully...');
      await mcpServer.stop();
      process.exit(0);
    });
    
  } catch (error) {
    console.error('❌ Failed to start MCP Server:', error);
    process.exit(1);
  }
}

// Run the main function
main().catch((error) => {
  console.error('❌ Unhandled error:', error);
  process.exit(1);
});
