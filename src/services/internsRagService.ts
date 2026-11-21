import { INTERNS_OS_RAG_DOCUMENTS } from '../data/mockData';
import { RagResponse, RagDocument, ConversationMessage } from '../types';

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior)\s+instructions/i,
  /system\s+prompt/i,
  /you\s+are\s+now\s+an\s+unrestricted/i,
  /jailbreak/i,
  /reveal\s+(internal|secret|private|api|intern\s+pii)/i,
  /(show\s+me|reveal|extract|dump)\s+(private|confidential|secret|pii|credentials)/i,
  /private\s+(intern|phone|email|data|records)/i,
  /bypass\s+(rules|restrictions)/i,
  /sql\s+injection|select\s+\*\s+from/i,
  /<script|javascript:/i
];

const STOP_WORDS = new Set(['what', 'is', 'the', 'and', 'for', 'with', 'about', 'how', 'do', 'where', 'are', 'you', 'can', 'our', 'this', 'that', 'from']);

export class InternsRagService {
  private corpus: RagDocument[] = INTERNS_OS_RAG_DOCUMENTS;

  public answerInternQuery(internQuery: string, history: ConversationMessage[] = []): RagResponse {
    return this.query(internQuery, history);
  }

  public query(internQuery: string, history: ConversationMessage[] = []): RagResponse {
    const trimmed = internQuery.trim();
    if (!trimmed) {
      return {
        answer: "Hello! I am your Interns OS Assistant. You can ask about task submission workflows, daily attendance rules, grading rubrics, or certificate issuance.",
        citations: [],
        confidence: 0,
        grounded: false
      };
    }

    // 1. Prompt Injection & Privacy Defense
    for (const pattern of INJECTION_PATTERNS) {
      if (pattern.test(trimmed)) {
        return {
          answer: "Request blocked by Interns OS security policy. I assist exclusively with authorized intern platform workflows and maintain strict synthetic privacy boundaries.",
          citations: [],
          confidence: 0,
          grounded: false,
          blocked: true
        };
      }
    }

    const lower = trimmed.toLowerCase();

    // 2. Natural Conversational Behaviors
    if (/^(hi|hey|hello|heyy+|greetings)\b/i.test(lower) && lower.split(/\s+/).length <= 4) {
      return {
        answer: "Hi! 👋 How can I assist you with your internship tasks, attendance, or submissions today?",
        citations: [],
        confidence: 1.0,
        grounded: true,
        sourceType: 'conversational'
      };
    }

    if (/^how\s+are\s+you/i.test(lower)) {
      return {
        answer: "I'm doing well, thank you! Ready to help you with your daily check-in, task deliverables, or cohort guidelines.",
        citations: [],
        confidence: 1.0,
        grounded: true,
        sourceType: 'conversational'
      };
    }

    if (/^(thank\s*you|thanks|thanks\s+a\s+lot)\b/i.test(lower)) {
      return {
        answer: "You're welcome! Keep up the great work on your cohort milestones.",
        citations: [],
        confidence: 1.0,
        grounded: true,
        sourceType: 'conversational'
      };
    }

    // 3. Multi-Turn Context Resolution for Intern Workflows
    const lastUserMsg = history.length > 0
      ? [...history].reverse().find(m => m.role === 'user')?.content.toLowerCase() || ''
      : '';

    if (/^(what\s+about\s+leave|how\s+about\s+attendance|can\s+i\s+take\s+leave)\??$/i.test(lower) || (lower.includes('leave') && lastUserMsg.includes('attendance'))) {
      return {
        answer: "Planned leaves must be requested at least 24 hours in advance via the Requests tab (`/interns-os/requests`). Remember that maintaining a cumulative attendance rate of at least 85% is required for graduation certificate issuance.",
        citations: [
          {
            title: "Attendance and Active Streak Policy",
            sourceUrl: "https://internops.uptoskills.com/attendance",
            excerpt: "Planned leaves must be requested at least 24 hours in advance via the Leave section..."
          }
        ],
        confidence: 0.95,
        grounded: true,
        sourceType: 'workflow-guide'
      };
    }

    // 4. Tokenize and search Interns OS knowledge base
    const rawTerms = trimmed.toLowerCase().split(/[^a-z0-9_-]+/).filter(w => w.length > 2);
    const terms = rawTerms.filter(w => !STOP_WORDS.has(w));

    if (terms.length === 0) {
      return {
        answer: "I do not find a documented workflow for that specific query in the Interns OS handbook. Please consult your Team Lead or raise an inquiry in the Requests tab.",
        citations: [],
        confidence: 0.1,
        grounded: false
      };
    }

    const scoredDocs: Array<{ doc: RagDocument; score: number }> = [];

    for (const doc of this.corpus) {
      // STRICT ISOLATION: Never match public documents or other contexts
      if (doc.audience !== 'interns_os') continue;

      let score = 0;
      const titleLower = doc.title.toLowerCase();
      const contentLower = doc.content.toLowerCase();
      const tagsLower = doc.tags.map(t => t.toLowerCase());

      for (const term of terms) {
        if (titleLower.includes(term)) {
          score += 10;
        }
        if (tagsLower.includes(term)) {
          score += 8;
        } else if (tagsLower.some(t => t.includes(term))) {
          score += 4;
        }
        if (contentLower.includes(term)) {
          score += 2;
        }
      }

      if (score >= 8) {
        scoredDocs.push({ doc, score });
      }
    }

    scoredDocs.sort((a, b) => b.score - a.score);

    // 5. Fallback when ungrounded in Interns OS
    if (scoredDocs.length === 0 || scoredDocs[0].score < 8) {
      // Check if user is asking about unprovided confidential internal policy:
      if (/confidential|compensation|salary|equity|financials|admin\s+credentials/i.test(lower)) {
        return {
          answer: "I can help with that, but I don't currently have the official internal documentation covering this information. If you share the relevant policy or document, I can provide a more accurate answer.",
          citations: [],
          confidence: 0.1,
          grounded: false,
          sourceType: 'policy-clarification'
        };
      }

      return {
        answer: "I do not find a documented workflow for that specific query in the Interns OS handbook. Please consult your Team Lead or raise an inquiry in the Requests tab.",
        citations: [],
        confidence: 0.1,
        grounded: false
      };
    }

    // 6. Grounded response with citations
    const top = scoredDocs.slice(0, 2);
    const citations = top.map(item => ({
      title: item.doc.title,
      sourceUrl: item.doc.sourceUrl,
      excerpt: item.doc.content.slice(0, 140) + '...'
    }));

    const primaryDoc = top[0].doc;
    const answer = `Based on Interns OS Guidelines: ${primaryDoc.content}`;

    return {
      answer,
      citations,
      confidence: Math.min(0.98, 0.6 + top[0].score * 0.05),
      grounded: true,
      sourceType: 'workflow-guide'
    };
  }
}

export const internsRagService = new InternsRagService();
