export { GitHubTools } from './GitHubTools';
export { JiraTools } from './JiraTools';

// Export tool schemas for validation
export const GITHUB_TOOL_NAMES = [
  'github_list_issues',
  'github_create_issue',
  'github_comment_issue',
  'github_repo_stats',
] as const;

export const JIRA_TOOL_NAMES = [
  'jira_list_tickets',
  'jira_create_ticket',
  'jira_update_status',
  'jira_get_ticket',
] as const;

export const ALL_TOOL_NAMES = [...GITHUB_TOOL_NAMES, ...JIRA_TOOL_NAMES] as const;

export type GitHubToolName = typeof GITHUB_TOOL_NAMES[number];
export type JiraToolName = typeof JIRA_TOOL_NAMES[number];
export type ToolName = typeof ALL_TOOL_NAMES[number];
