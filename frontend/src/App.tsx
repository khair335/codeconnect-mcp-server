import React from 'react';

function App() {
  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent">
            MCP Server
          </h1>
          <p className="text-xl text-gray-300">
            Model Context Protocol Server for Developer Tools Integration
          </p>
        </header>
        
        <main className="space-y-8">
          <section className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-4">🚀 Project Status</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-medium text-green-400">Phase 1</h3>
                <p className="text-sm text-gray-300">Project Setup & Foundation</p>
                <span className="text-xs text-green-400">✅ Complete</span>
              </div>
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-medium text-yellow-400">Phase 2</h3>
                <p className="text-sm text-gray-300">MCP Server Core</p>
                <span className="text-xs text-yellow-400">🔄 Next</span>
              </div>
              <div className="bg-gray-700 p-4 rounded-lg">
                <h3 className="font-medium text-gray-400">Phase 3</h3>
                <p className="text-sm text-gray-300">GitHub Integration</p>
                <span className="text-xs text-gray-400">⏳ Pending</span>
              </div>
            </div>
          </section>
          
          <section className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-4">🔧 Available Tools</h2>
            <p className="text-gray-300 mb-4">
              MCP tools will be available here once the server is implemented in Phase 2.
            </p>
            <div className="bg-gray-700 p-4 rounded-lg">
              <p className="text-sm text-gray-400">
                <strong>Coming Soon:</strong> GitHub issues, Jira tickets, repository stats, and more!
              </p>
            </div>
          </section>
          
          <section className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-2xl font-semibold mb-4">📚 Next Steps</h2>
            <ol className="list-decimal list-inside space-y-2 text-gray-300">
              <li>Complete Phase 1 setup and configuration</li>
              <li>Implement MCP server core in Phase 2</li>
              <li>Add GitHub API integration in Phase 3</li>
              <li>Add Jira API integration in Phase 4</li>
              <li>Build Express.js backend in Phase 5</li>
              <li>Set up MongoDB database in Phase 6</li>
              <li>Complete frontend demo in Phase 7</li>
              <li>Add testing and deployment in Phases 8-9</li>
            </ol>
          </section>
        </main>
        
        <footer className="text-center mt-12 text-gray-400">
          <p>Built with React, TypeScript, and Tailwind CSS</p>
          <p className="text-sm mt-2">MCP Server Project - Phase 1 Complete ✅</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
