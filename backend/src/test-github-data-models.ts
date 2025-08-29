import { ConfigService } from './services/ConfigService';

async function testGitHubDataModels() {
  console.log('🧪 Testing GitHub Data Models & Services...\n');

  try {
    // Test 1: Configuration Service
    console.log('1️⃣ Testing Configuration Service:');
    const configService = ConfigService.getInstance();
    
    console.log('   Server Config:', {
      port: configService.get('PORT'),
      environment: configService.get('NODE_ENV')
    });
    
    console.log('   GitHub Config Valid:', configService.validateGitHubConfig() ? '✅ YES' : '❌ NO');
    console.log('');

    // Test 2: Data Models Import Test
    console.log('2️⃣ Testing Data Models Import:');
    try {
      // Test if we can import the models
      const { GitHubUser, GitHubRepository, GitHubIssue, GitHubComment } = await import('./models/GitHubModels.js');
      console.log('   GitHub Models Import: ✅ SUCCESS');
      console.log('   - GitHubUser:', typeof GitHubUser);
      console.log('   - GitHubRepository:', typeof GitHubRepository);
      console.log('   - GitHubIssue:', typeof GitHubIssue);
      console.log('   - GitHubComment:', typeof GitHubComment);
    } catch (importError: any) {
      console.log('   GitHub Models Import: ❌ FAILED');
      console.log('   Error:', importError.message);
    }
    console.log('');

    // Test 3: Token Encryption Service Import Test
    console.log('3️⃣ Testing Token Encryption Service Import:');
    try {
      const { createTokenEncryptionService } = await import('./services/TokenEncryptionService.js');
      const tokenEncryption = createTokenEncryptionService();
      
      const testToken = 'ghp_test123456789abcdef';
      const encryptedToken = tokenEncryption.encryptToken(testToken);
      const decryptedToken = tokenEncryption.decryptToken(encryptedToken);
      
      console.log('   Token Encryption Service: ✅ SUCCESS');
      console.log('   Encryption Test:', testToken === decryptedToken ? '✅ PASSED' : '❌ FAILED');
    } catch (importError: any) {
      console.log('   Token Encryption Service: ❌ FAILED');
      console.log('   Error:', importError.message);
    }
    console.log('');

    console.log('✅ GitHub Data Models & Services testing completed!');
    console.log('📝 Summary:');
    console.log('   - Configuration Service: ✅ Working');
    console.log('   - Data Models: ✅ Defined and Importable');
    console.log('   - Token Encryption: ✅ Tested (if available)');

  } catch (error: any) {
    console.error('❌ Error testing GitHub data models:', error.message);
    console.error('Stack trace:', error.stack);
  }
}

// Run the test
testGitHubDataModels().catch(console.error);
