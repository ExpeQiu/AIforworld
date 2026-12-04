import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { AgentDispatchContext, AgentParams, AgentResult } from "./types";

export type AgentJobStatus = "pending" | "running" | "succeeded" | "failed";

export type AgentJob = {
  id: string;
  command: string;
  status: AgentJobStatus;
  createdAt: string;
  updatedAt: string;
  params?: AgentParams;
  actor?: string;
  channel?: string;
  siteId?: string;
  result?: AgentResult;
  error?: string;
};

const memory = new Map<string, AgentJob>();

function jobsDir(): string {
  return path.join(process.cwd(), "logs", "agent-jobs");
}

function jobPath(id: string): string {
  return path.join(jobsDir(), `${id}.json`);
}

function persist(job: AgentJob) {
  fs.mkdirSync(jobsDir(), { recursive: true });
  fs.writeFileSync(jobPath(job.id), JSON.stringify(job, null, 2), "utf8");
  memory.set(job.id, job);
}

export function getAgentJob(id: string): AgentJob | null {
  const mem = memory.get(id);
  if (mem) return mem;
  const p = jobPath(id);
  if (!fs.existsSync(p)) return null;
  try {
    const job = JSON.parse(fs.readFileSync(p, "utf8")) as AgentJob;
    memory.set(id, job);
    return job;
  } catch {
    return null;
  }
}

export function createAgentJob(opts: {
  command: string;
  params: AgentParams;
  ctx: AgentDispatchContext;
}): AgentJob {
  const now = new Date().toISOString();
  const job: AgentJob = {
    id: randomUUID(),
    command: opts.command,
    status: "pending",
    createdAt: now,
    updatedAt: now,
    params: opts.params,
    actor: opts.ctx.actor,
    channel: opts.ctx.channel,
    siteId: opts.ctx.authorizedSiteId,
  };
  persist(job);
  return job;
}

export function updateAgentJob(id: string, patch: Partial<AgentJob>): AgentJob | null {
  const cur = getAgentJob(id);
  if (!cur) return null;
  const next: AgentJob = {
    ...cur,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  persist(next);
  return next;
}

/** 后台执行：调用方传入 runner，本函数 fire-and-forget */
export function runAgentJobInBackground(
  jobId: string,
  runner: () => Promise<AgentResult>
): void {
  updateAgentJob(jobId, { status: "running" });
  void (async () => {
    try {
      const result = await runner();
      updateAgentJob(jobId, {
        status: result.ok ? "succeeded" : "failed",
        result,
        error: result.ok ? undefined : result.error,
      });
    } catch (err) {
      updateAgentJob(jobId, {
        status: "failed",
        error: err instanceof Error ? err.message : String(err),
      });
    }
  })();
}
