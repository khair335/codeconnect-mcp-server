import { DeveloperToolsMCPServer } from './mcp/MCPServer';

async function testMCPServer() {
  console.log('🧪 Testing MCP Server...\n');

  try {
    // Create MCP server instance
    const mcpServer = new DeveloperToolsMCPServer();
    
    // Test tool registration
    console.log('📋 Available Tools:');
    const tools = mcpServer.getAvailableTools();
    tools.forEach((tool, index) => {
      console.log(`  ${index + 1}. ${tool.name}`);
      console.log(`     Description: ${tool.description}`);
      const required = (tool.inputSchema as any).required;
      console.log(`     Required params: ${JSON.stringify(required)}`);
      console.log('');
    });

    // Test tool execution (GitHub)
    console.log('🔧 Testing GitHub Tools:');
    const githubTools = tools.filter(tool => tool.name.startsWith('github_'));
    
    for (const tool of githubTools) {
      console.log(`\n  Testing: ${tool.name}`);
      try {
        const result = await mcpServer['githubTools'].executeTool(tool.name, {
          owner: 'testuser',
          repo: 'testrepo',
          title: 'Test Issue',
          body: 'This is a test issue',
        });
        console.log(`    ✅ Success: ${result.message}`);
      } catch (error: any) {
        console.log(`    ❌ Error: ${error?.message || 'Unknown error'}`);
      }
    }

    // Test tool execution (Jira)
    console.log('\n🔧 Testing Jira Tools:');
    const jiraTools = tools.filter(tool => tool.name.startsWith('jira_'));
    
    for (const tool of jiraTools) {
      console.log(`\n  Testing: ${tool.name}`);
      try {
        const result = await mcpServer['jiraTools'].executeTool(tool.name, {
          jql: 'project = TEST',
          issueKey: 'TEST-123',
          status: 'In Progress',
          summary: 'Test Ticket',
        });
        console.log(`    ✅ Success: ${result.message}`);
      } catch (error: any) {
        console.log(`    ❌ Error: ${error?.message || 'Unknown error'}`);
      }
    }

    console.log('\n🎉 MCP Server test completed successfully!');
    console.log(`📊 Total tools registered: ${tools.length}`);
    console.log(`   - GitHub tools: ${githubTools.length}`);
    console.log(`   - Jira tools: ${jiraTools.length}`);

  } catch (error: any) {
    console.error('❌ MCP Server test failed:', error?.message || 'Unknown error');
    process.exit(1);
  }
}

// Run the test
testMCPServer();
