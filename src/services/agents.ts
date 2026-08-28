import { api } from './api'
import { AGENTS_SEED } from '@/data/mockProperties'
import type { Agent } from '@/types/property'

export type AgentInput = Omit<Agent, 'id'>

export const agentService = {
  async list(): Promise<Agent[]> {
    try {
      return await api.get<Agent[]>('/api/agents')
    } catch {
      return AGENTS_SEED as Agent[]
    }
  },
  create(input: AgentInput): Promise<Agent> {
    return api.post<Agent>('/api/agents', input)
  },
  update(id: number, input: Partial<AgentInput>): Promise<Agent> {
    return api.put<Agent>(`/api/agents/${id}`, input)
  },
  remove(id: number): Promise<void> {
    return api.delete<void>(`/api/agents/${id}`)
  },
}
