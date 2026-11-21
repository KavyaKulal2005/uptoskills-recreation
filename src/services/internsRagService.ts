import { INTERNS_OS_RAG_DOCUMENTS } from '../data/mockData';
import { RagResponse, RagDocument } from '../types';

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

  public answerInternQuery(internQuery: string): RagResponse {
    return this.query(internQuery);
  }

  public query(internQuery: string): RagResponse {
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

    // 2. Tokenize and search Interns OS knowledge base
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

      if (score >= 4) {
        scoredDocs.push({ doc, score });
      }
    }

    scoredDocs.sort((a, b) => b.score - a.score);

    // 3. Fallback when ungrounded
    if (scoredDocs.length === 0 || scoredDocs[0].score < 4) {
      return {
        answer: "I do not find a documented workflow for that specific query in the Interns OS handbook. Please consult your Team Lead or raise an inquiry in the Requests tab.",
        citations: [],
        confidence: 0.1,
        grounded: false
      };
    }

    // 4. Grounded response with citations
    const top = scoredDocs.slice(0, 2);
    const citations = top.map(item => ({
      title: item.doc.title,
      sourceUrl: item.doc.sourceUrl,
      excerpt: item.doc.content.slice(0, 140) + '...'
    }));

    const primaryDoc = top[0].doc;
    const answer = `[Interns OS Workflow Guide] ${primaryDoc.content}`;

    return {
      answer,
      citations,
      confidence: Math.min(0.98, 0.6 + top[0].score * 0.05),
      grounded: true
    };
  }
}

export const internsRagService = new InternsRagService();
