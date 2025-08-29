import mongoose, { Document, Schema } from 'mongoose';

// GitHub User Interface
export interface IGitHubUser extends Document {
  githubId: number;
  login: string;
  name?: string;
  email?: string;
  avatarUrl: string;
  type: string;
  company?: string;
  location?: string;
  bio?: string;
  publicRepos: number;
  followers: number;
  following: number;
  createdAt: Date;
  updatedAt: Date;
  lastSyncAt: Date;
}

// GitHub Repository Interface
export interface IGitHubRepository extends Document {
  githubId: number;
  name: string;
  fullName: string;
  owner: {
    login: string;
    type: 'User' | 'Organization';
  };
  description?: string;
  language?: string;
  stargazersCount: number;
  forksCount: number;
  openIssuesCount: number;
  size: number;
  homepage?: string;
  htmlUrl: string;
  createdAt: Date;
  updatedAt: Date;
  lastSyncAt: Date;
}

// GitHub Issue Interface
export interface IGitHubIssue extends Document {
  githubId: number;
  number: number;
  repositoryId: mongoose.Types.ObjectId;
  title: string;
  body?: string;
  state: 'open' | 'closed';
  user: {
    login: string;
    avatarUrl: string;
  };
  assignees: Array<{
    login: string;
    avatarUrl: string;
  }>;
  labels: Array<{
    name: string;
    color: string;
  }>;
  milestone?: {
    id: number;
    title: string;
    state: string;
  };
  locked: boolean;
  comments: number;
  closedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  lastSyncAt: Date;
}

// GitHub Comment Interface
export interface IGitHubComment extends Document {
  githubId: number;
  issueId: mongoose.Types.ObjectId;
  repositoryId: mongoose.Types.ObjectId;
  body: string;
  user: {
    login: string;
    avatarUrl: string;
  };
  createdAt: Date;
  updatedAt: Date;
  lastSyncAt: Date;
}

// GitHub Token Interface (for secure storage)
export interface IGitHubToken extends Document {
  userId: mongoose.Types.ObjectId;
  accessToken: string; // Encrypted
  tokenType: string;
  scope: string;
  expiresAt?: Date;
  refreshToken?: string; // Encrypted
  isActive: boolean;
  lastUsedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

// GitHub Sync Log Interface
export interface IGitHubSyncLog extends Document {
  entityType: 'user' | 'repository' | 'issue' | 'comment';
  entityId: mongoose.Types.ObjectId;
  syncType: 'create' | 'update' | 'delete' | 'full';
  status: 'success' | 'failed' | 'partial';
  recordsProcessed: number;
  errorMessage?: string;
  startedAt: Date;
  completedAt: Date;
  duration: number; // in milliseconds
}

// GitHub User Schema
const GitHubUserSchema = new Schema<IGitHubUser>({
  githubId: { type: Number, required: true, unique: true, index: true },
  login: { type: String, required: true, index: true },
  name: { type: String },
  email: { type: String },
  avatarUrl: { type: String, required: true },
  type: { type: String, required: true },
  company: { type: String },
  location: { type: String },
  bio: { type: String },
  publicRepos: { type: Number, default: 0 },
  followers: { type: Number, default: 0 },
  following: { type: Number, default: 0 },
  createdAt: { type: Date, required: true },
  updatedAt: { type: Date, required: true },
  lastSyncAt: { type: Date, default: Date.now },
}, {
  timestamps: true,
  collection: 'github_users'
});

// GitHub Repository Schema
const GitHubRepositorySchema = new Schema<IGitHubRepository>({
  githubId: { type: Number, required: true, unique: true, index: true },
  name: { type: String, required: true },
  fullName: { type: String, required: true, index: true },
  owner: {
    login: { type: String, required: true },
    type: { type: String, enum: ['User', 'Organization'], required: true }
  },
  description: { type: String },
  language: { type: String },
  stargazersCount: { type: Number, default: 0 },
  forksCount: { type: Number, default: 0 },
  openIssuesCount: { type: Number, default: 0 },
  size: { type: Number, default: 0 },
  homepage: { type: String },
  htmlUrl: { type: String, required: true },
  createdAt: { type: Date, required: true },
  updatedAt: { type: Date, required: true },
  lastSyncAt: { type: Date, default: Date.now },
}, {
  timestamps: true,
  collection: 'github_repositories'
});

// GitHub Issue Schema
const GitHubIssueSchema = new Schema<IGitHubIssue>({
  githubId: { type: Number, required: true, unique: true, index: true },
  number: { type: Number, required: true },
  repositoryId: { type: Schema.Types.ObjectId, ref: 'GitHubRepository', required: true, index: true },
  title: { type: String, required: true },
  body: { type: String },
  state: { type: String, enum: ['open', 'closed'], required: true, index: true },
  user: {
    login: { type: String, required: true },
    avatarUrl: { type: String, required: true }
  },
  assignees: [{
    login: { type: String, required: true },
    avatarUrl: { type: String, required: true }
  }],
  labels: [{
    name: { type: String, required: true },
    color: { type: String, required: true }
  }],
  milestone: {
    id: { type: Number },
    title: { type: String },
    state: { type: String }
  },
  locked: { type: Boolean, default: false },
  comments: { type: Number, default: 0 },
  closedAt: { type: Date },
  createdAt: { type: Date, required: true },
  updatedAt: { type: Date, required: true },
  lastSyncAt: { type: Date, default: Date.now },
}, {
  timestamps: true,
  collection: 'github_issues'
});

// GitHub Comment Schema
const GitHubCommentSchema = new Schema<IGitHubComment>({
  githubId: { type: Number, required: true, unique: true, index: true },
  issueId: { type: Schema.Types.ObjectId, ref: 'GitHubIssue', required: true, index: true },
  repositoryId: { type: Schema.Types.ObjectId, ref: 'GitHubRepository', required: true, index: true },
  body: { type: String, required: true },
  user: {
    login: { type: String, required: true },
    avatarUrl: { type: String, required: true }
  },
  createdAt: { type: Date, required: true },
  updatedAt: { type: Date, required: true },
  lastSyncAt: { type: Date, default: Date.now },
}, {
  timestamps: true,
  collection: 'github_comments'
});

// GitHub Token Schema (with encryption)
const GitHubTokenSchema = new Schema<IGitHubToken>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  accessToken: { type: String, required: true }, // Will be encrypted
  tokenType: { type: String, required: true },
  scope: { type: String, required: true },
  expiresAt: { type: Date },
  refreshToken: { type: String }, // Will be encrypted
  isActive: { type: Boolean, default: true, index: true },
  lastUsedAt: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, {
  timestamps: true,
  collection: 'github_tokens'
});

// GitHub Sync Log Schema
const GitHubSyncLogSchema = new Schema<IGitHubSyncLog>({
  entityType: { type: String, enum: ['user', 'repository', 'issue', 'comment'], required: true, index: true },
  entityId: { type: Schema.Types.ObjectId, required: true, index: true },
  syncType: { type: String, enum: ['create', 'update', 'delete', 'full'], required: true },
  status: { type: String, enum: ['success', 'failed', 'partial'], required: true },
  recordsProcessed: { type: Number, default: 0 },
  errorMessage: { type: String },
  startedAt: { type: Date, required: true },
  completedAt: { type: Date },
  duration: { type: Number }, // in milliseconds
}, {
  timestamps: true,
  collection: 'github_sync_logs'
});

// Create indexes for better performance
GitHubUserSchema.index({ login: 1, githubId: 1 });
GitHubRepositorySchema.index({ fullName: 1, owner: 1 });
GitHubIssueSchema.index({ repositoryId: 1, state: 1, number: 1 });
GitHubCommentSchema.index({ issueId: 1, createdAt: -1 });
GitHubTokenSchema.index({ userId: 1, isActive: 1 });
GitHubSyncLogSchema.index({ entityType: 1, entityId: 1, createdAt: -1 });

// Export models
export const GitHubUser = mongoose.model<IGitHubUser>('GitHubUser', GitHubUserSchema);
export const GitHubRepository = mongoose.model<IGitHubRepository>('GitHubRepository', GitHubRepositorySchema);
export const GitHubIssue = mongoose.model<IGitHubIssue>('GitHubIssue', GitHubIssueSchema);
export const GitHubComment = mongoose.model<IGitHubComment>('GitHubComment', GitHubCommentSchema);
export const GitHubToken = mongoose.model<IGitHubToken>('GitHubToken', GitHubTokenSchema);
export const GitHubSyncLog = mongoose.model<IGitHubSyncLog>('GitHubSyncLog', GitHubSyncLogSchema);

// Export interfaces for use in other modules
export type {
  IGitHubUser,
  IGitHubRepository,
  IGitHubIssue,
  IGitHubComment,
  IGitHubToken,
  IGitHubSyncLog
};
