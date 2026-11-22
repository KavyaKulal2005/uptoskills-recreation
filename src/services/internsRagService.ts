import { kdOrchestrator } from './ai/agents/kdOrchestrator';
import { RagResponse, ConversationMessage } from '../types';

export class InternsRagService {
  public answerInternQuery(internQuery: string, history: ConversationMessage[] = []): RagResponse {
    return this.query(internQuery, history);
  }

  public query(internQuery: string, history: ConversationMessage[] = []): RagResponse {
    return kdOrchestrator.querySync(internQuery, history, 'interns_os');
  }

  public async queryAsync(internQuery: string, history: ConversationMessage[] = []): Promise<RagResponse> {
    return kdOrchestrator.query(internQuery, history, 'interns_os');
  }
}

export const internsRagService = new InternsRagService();
