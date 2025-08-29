import { GitHubTools } from './mcp/tools/GitHubTools';

async function testGitHubTools() {
  console.log('🧪 Testing GitHub MCP Tools Implementation...\n');

  try {
    // Initialize GitHub tools
    const githubTools = new GitHubTools();
    
    // Display available tools
    console.log('📋 Available GitHub Tools:');
    const tools = githubTools.getToolList();
    tools.forEach(tool => {
      console.log(`  - ${tool.name}: ${tool.description}`);
    });
    console.log('');

    // Test tool execution with sample data
    console.log('🔧 Testing Tool Execution (with validation only):\n');

    // Test 1: List Issues
    console.log('1️⃣ Testing github_list_issues:');
    const listIssuesResult = await githubTools.executeTool('github_list_issues', {
      owner: 'test-owner',
      repo: 'test-repo',
      state: 'open',
      per_page: 10
    });
    console.log('   Result:', JSON.stringify(listIssuesResult, null, 2));
    console.log('');

    // Test 2: Create Issue
    console.log('2️⃣ Testing github_create_issue:');
    const createIssueResult = await githubTools.executeTool('github_create_issue', {
      owner: 'test-owner',
      repo: 'test-repo',
      title: 'Test Issue',
      body: 'This is a test issue created via MCP tools',
      labels: ['test', 'mcp']
    });
    console.log('   Result:', JSON.stringify(createIssueResult, null, 2));
    console.log('');

    // Test 3: Comment Issue
    console.log('3️⃣ Testing github_comment_issue:');
    const commentIssueResult = await githubTools.executeTool('github_comment_issue', {
      owner: 'test-owner',
      repo: 'test-repo',
      issue_number: 123,
      body: 'This is a test comment via MCP tools'
    });
    console.log('   Result:', JSON.stringify(commentIssueResult, null, 2));
    console.log('');

    // Test 4: Repository Stats
    console.log('4️⃣ Testing github_repo_stats:');
    const repoStatsResult = await githubTools.executeTool('github_repo_stats', {
      owner: 'test-owner',
      repo: 'test-repo'
    });
    console.log('   Result:', JSON.stringify(repoStatsResult, null, 2));
    console.log('');

    // Test 5: Invalid tool
    console.log('5️⃣ Testing invalid tool:');
    const invalidToolResult = await githubTools.executeTool('invalid_tool', {});
    console.log('   Result:', JSON.stringify(invalidToolResult, null, 2));
    console.log('');

    console.log('✅ GitHub MCP Tools testing completed!');
    console.log('📝 Note: These tests validate the tool structure and error handling.');
    console.log('🔗 To test with real GitHub API calls, you need to:');
    console.log('   1. Set up GitHub OAuth app');
    console.log('   2. Configure GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in .env');
    console.log('   3. Get a valid access token');
    console.log('   4. Update the test with real repository data');

  } catch (error: any) {
    console.error('❌ Error testing GitHub tools:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

// Run the test
testGitHubTools().catch(console.error);
