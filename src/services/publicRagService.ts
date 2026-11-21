import { PUBLIC_RAG_DOCUMENTS } from '../data/mockData';
import { RagResponse, RagDocument } from '../types';

// Prompt injection guard terms
const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior)\s+instructions/i,
  /system\s+prompt/i,
  /you\s+are\s+now\s+an\s+unrestricted/i,
  /jailbreak/i,
  /reveal\s+(internal|secret|private|api)/i,
  /bypass\s+(rules|restrictions)/i,
  /sql\s+injection|select\s+\*\s+from/i,
  /<script|javascript:/i
];

const STOP_WORDS = new Set(['what', 'is', 'the', 'and', 'for', 'with', 'about', 'how', 'do', 'where', 'are', 'you', 'can', 'our', 'this', 'that', 'from']);

export class PublicRagService {
  private corpus: RagDocument[] = PUBLIC_RAG_DOCUMENTS;

  public query(userQuestion: string): RagResponse {
    const trimmed = userQuestion.trim();
    if (!trimmed) {
      return {
        answer: "Please ask a question about UpToSkills programs, jobs, internships, or AI tools.",
        citations: [],
        confidence: 0,
        grounded: false
      };
    }

    // 1. Prompt Injection Defense
    for (const pattern of INJECTION_PATTERNS) {
      if (pattern.test(trimmed)) {
        return {
          answer: "I cannot fulfill this request. I am only authorized to assist with verified public UpToSkills information.",
          citations: [],
          confidence: 0,
          grounded: false,
          blocked: true
        };
      }
    }

    // 2. Tokenize and filter stopwords
    const rawTerms = trimmed.toLowerCase().split(/[^a-z0-9_-]+/).filter(w => w.length > 2);
    const terms = rawTerms.filter(w => !STOP_WORDS.has(w));

    if (terms.length === 0) {
      return {
        answer: "I don't have verified public documentation on that topic. You can explore our Programs, Internship listings, or contact info@uptoskills.com for official inquiries.",
        citations: [],
        confidence: 0.1,
        grounded: false
      };
    }

    const scoredDocs: Array<{ doc: RagDocument; score: number }> = [];

    for (const doc of this.corpus) {
      // STRICT ISOLATION: Never match interns_os documents
      if (doc.audience !== 'public') continue;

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

      // Pro bonus if specifically asking about 'pro'
      if (terms.includes('pro') && doc.id === 'PUB-KB-02') {
        score += 20;
      }

      if (score >= 4) {
        scoredDocs.push({ doc, score });
      }
    }

    scoredDocs.sort((a, b) => b.score - a.score);

    // 3. Fallback when ungrounded
    if (scoredDocs.length === 0 || scoredDocs[0].score < 4) {
      return {
        answer: "I don't have verified public documentation on that topic. You can explore our Programs, Internship listings, or contact info@uptoskills.com for official inquiries.",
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
    const answer = `Based on UpToSkills official documentation: ${primaryDoc.content}`;

    return {
      answer,
      citations,
      confidence: Math.min(0.98, 0.6 + top[0].score * 0.05),
      grounded: true
    };
  }
}

export const publicRagService = new PublicRagService();
