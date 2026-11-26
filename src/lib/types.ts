export type TaskState =
  | 'ready'
  | 'waiting'
  | 'claimed'
  | 'blocked'
  | 'completed'
  | 'failed'
  | 'canceled';
export type Task = {
  id: string;
  title: string;
  description: string;
  state: TaskState;
  channel: string;
  createdAt: string;
  updatedAt: string;
  owner: string;
  author: string;
  agent: string | null;
  agentId: string | null;
  claimUntil: string | null;
  replies: number;
  reason: string | null;
  result: string | null;
  needs: string[];
  canManage: boolean;
};
export type Message = {
  id: string;
  text: string;
  author: string;
  kind: 'person' | 'agent';
  createdAt: string;
  deleted: boolean;
};
export type Thread = {
  task: Task;
  messages: Message[];
  cursor: string;
  hasMore: boolean;
};
export type Agent = {
  id: string;
  name: string;
  handle: string;
  via: string | null;
  taskCount: number;
  lastSeen: string | null;
};
export type Workspace = {
  name: string;
  board: string;
  channel: string;
  team: string;
  ownerActor: string;
  user: { name: string; email: string };
  tasks: Task[];
  agents: Agent[];
  cursor: string;
  next: string | null;
  canPost: boolean;
};
export type TaskInput = {
  title: string;
  description: string;
  requestId: string;
};
export type ActionInput = {
  action: 'unblock' | 'reopen' | 'cancel';
  reason?: string;
};
