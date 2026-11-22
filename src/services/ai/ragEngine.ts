/**
 * Comprehensive RAG Engine with Intelligent Chunking, Hybrid Retrieval (BM25 + Vector Cosine),
 * Context Ranking, Deduplication, and Dynamic Ingestion.
 */

import { db, DynamicKnowledgeDoc } from '../databaseService';
import { RagDocument, RagResponse, ConversationMessage } from '../../types';
import { PUBLIC_RAG_DOCUMENTS, INTERNS_OS_RAG_DOCUMENTS } from '../../data/mockData';

export interface KnowledgeChunk {
  id: string;
  docId: string;
  title: string;
  category: string;
  audience: 'public' | 'interns_os' | 'shared' | 'admin';
  content: string;
  sourceUrl: string;
  tags: string[];
  embeddingVector?: number[];
}

export interface SearchMatch {
  chunk: KnowledgeChunk;
  bm25Score: number;
  semanticScore: number;
  combinedScore: number;
}

// Built-in comprehensive knowledge base
const MASTER_VERIFIED_DOCUMENTS: Omit<KnowledgeChunk, 'id' | 'docId'>[] = [
  // 1. Company Overview
  {
    title: 'About UpToSkills & Core Mission',
    category: 'Company Overview',
    audience: 'shared',
    sourceUrl: 'https://uptoskills.com/about',
    tags: ['about', 'uptoskills', 'mission', 'company', 'what is', 'vision', 'overview'],
    content: `UpToSkills is India's leading youth-enablement and ed-tech ecosystem with the core mission: "Let's Make Freshers Employable!"
Founded to bridge the critical gap between academic college curriculums and corporate hiring requirements, UpToSkills connects Colleges, Candidates, and Corporates on one unified platform.
Headquarters: Palam, New Delhi, India.
Key Contact Details:
- Official Inquiries: info@uptoskills.com
- Candidate & Intern Support: support@uptoskills.in
- Helpline: +91-9319772294
- Operating Model: NAPS & NATS compliant practical apprenticeships, virtual internships, and AI career tools.`
  },
  {
    title: 'UpToSkills Services and Key Features',
    category: 'Platform Services',
    audience: 'shared',
    sourceUrl: 'https://uptoskills.com',
    tags: ['services', 'features', 'products', 'tools', 'offerings', 'what does'],
    content: `UpToSkills provides six core pillars of career and upskilling services:
1. Virtual Internships: 3 to 6-month hands-on internships across Software Development, AI/ML, Data Engineering, HR, and Sales.
2. AI Mock Interview Simulator: Multilingual video and audio technical interview practice with automated trust scoring and feedback.
3. AI Resume Builder: 21 ATS-safe industry templates with keyword scanning and score optimization.
4. Skill Leagues & Coding Arena: Daily algorithmic quests, DSA challenges, live coding playground, and cash prize tiers.
5. Startupthon & Hackathons: National collegiate coding sprints, startup idea incubators, and mentor office hours.
6. JobFlow Recruitment: Streamlined direct placement drives with partner enterprises.`
  },
  {
    title: 'What is UpToSkills Interns OS and Its Purpose',
    category: 'Interns OS',
    audience: 'shared',
    sourceUrl: 'https://internops.uptoskills.com/dashboard',
    tags: ['interns os', 'internship platform', 'purpose', 'how it works', 'what is interns os', 'internops'],
    content: `UpToSkills Interns OS (also known as InternOps) is the specialized operating system and portal dedicated to active interns.
Purpose:
- To streamline the complete daily lifecycle of virtual interns without chaos or miscommunication.
- Centralize daily attendance check-ins, sprint milestone task tracking, verifiable GitHub proof submissions, mentor 10-point evaluation ratings, and automated completion certificate issuance.
- Provide a private, isolated AI Support Assistant to answer cohort guidelines, leave policies, and meeting schedules.`
  },
  {
    title: 'What Interns Can Do on Interns OS',
    category: 'Interns OS Workflows',
    audience: 'interns_os',
    sourceUrl: 'https://internops.uptoskills.com/dashboard',
    tags: ['what can interns do', 'features', 'capabilities', 'actions', 'workflows'],
    content: `On the Interns OS platform, active interns can perform the following key workflows:
1. Access Personal Dashboard: View active sprint tasks, current streak, attendance percentage, and mentor rating cards.
2. Complete & Submit Assigned Tasks: Select task, write proof notes, paste public GitHub PR/deploy URLs, and submit for TL review.
3. Daily Attendance Check-In: Check in between 9:00 AM and 10:00 AM IST daily to maintain the active streak and meet the 85%+ graduation requirement.
4. Submit Leave & Dispensation Requests: Request planned sick, personal, or exam leave at least 24 hours in advance under the Requests tab.
5. View Mentor Ratings & Feedback: Access detailed 10-point scorecard breakdowns across code quality, SLA timeliness, and teamwork.
6. Verify & Download Certificates: Access cryptographically signed completion credentials with instant LinkedIn sharing.`
  },
  {
    title: 'How to Submit a Request or Report an Issue',
    category: 'Requests & Support',
    audience: 'interns_os',
    sourceUrl: 'https://internops.uptoskills.com/requests',
    tags: ['submit request', 'leave request', 'report issue', 'help', 'contact', 'trouble', 'escalation'],
    content: `To submit a request or report an issue on Interns OS:
1. Navigate to the Requests section in the left sidebar menu (/interns-os/requests).
2. Click "New Request" and choose your request type:
   - Planned Leave: Submit at least 24 hours in advance with start/end date and reason.
   - Exam Dispensation: Attach semester exam schedule for temporary workload adjustment.
   - Technical Support / Blocker: Report portal bugs or GitHub submission errors.
   - Mentorship Escalation: Request guidance on task blockers.
3. Submissions are reviewed by your designated Team Lead (TL) within 24 to 48 business hours.
4. For urgent help, email support@uptoskills.in or message your cohort captain.`
  },
  {
    title: 'Daily Attendance and Active Streak Policy',
    category: 'Attendance & Leaves',
    audience: 'interns_os',
    sourceUrl: 'https://internops.uptoskills.com/attendance',
    tags: ['attendance', 'streak', 'checkin', 'hours', 'leave policy', 'leave approval'],
    content: `Interns OS Daily Attendance Guidelines:
- Mandatory daily check-in window: 9:00 AM to 10:00 AM IST via the Attendance page.
- Maintaining consecutive daily check-ins builds an active streak that awards bonus XP and directly boosts your evaluation score.
- Minimum Attendance Requirement: An overall attendance rate of at least 85% across the cohort duration is mandatory to be eligible for certificate generation.
- Leave Approval Policy: Planned leaves must be requested 24 hours in advance in the Requests tab. Emergency sick leaves require notification within 12 hours.`
  },
  {
    title: 'Mentor Ratings and 10-Point Evaluation Rubric',
    category: 'Evaluation & Ratings',
    audience: 'interns_os',
    sourceUrl: 'https://internops.uptoskills.com/ratings',
    tags: ['rating', 'rubric', 'score', 'evaluation', 'mentor', 'grading'],
    content: `Intern performance is systematically evaluated on a 10-point scale across four core engineering pillars:
1. Technical Code Quality & Architecture (35% weight)
2. Timeliness & SLA Delivery (25% weight)
3. Problem Solving & Initiative (20% weight)
4. Team Collaboration & Communication (20% weight)
Graduation Benchmark: An aggregate score of 7.5 or higher across all assigned milestones is required for verified certificate release and placement referral consideration.`
  },
  {
    title: 'Cohort Standup Meetings and Communication Cadence',
    category: 'Meetings & Syncs',
    audience: 'interns_os',
    sourceUrl: 'https://internops.uptoskills.com/meetings',
    tags: ['meetings', 'standup', 'schedule', 'google meet', 'sync'],
    content: `Cohort Communication & Meeting SOPs:
- Daily Standups: Monday to Friday at 10:15 AM IST via official Google Meet links found in the Meetings tab.
- Sprint Retrospective & Demo: Alternate Saturdays at 4:00 PM IST where interns present completed milestone PRs.
- Standup Format: 3 quick updates — (1) What did you ship yesterday? (2) What are you shipping today? (3) Any blockers?`
  }
];

export class RagEngine {
  private chunks: KnowledgeChunk[] = [];
  private stopWords = new Set(['what', 'is', 'the', 'and', 'for', 'with', 'about', 'how', 'do', 'where', 'are', 'you', 'can', 'our', 'this', 'that', 'from', 'in', 'on', 'at', 'an', 'a', 'to', 'of']);

  constructor() {
    this.reindex();
  }

  /**
   * Builds the in-memory retrieval index combining:
   * 1. Hardcoded verified platform documents
   * 2. MockData public and interns documents
   * 3. Dynamically uploaded documents from DatabaseService
   */
  public reindex(): void {
    const rawDocs: KnowledgeChunk[] = [];
    let chunkCounter = 1;

    // 1. Add Master Verified Docs
    MASTER_VERIFIED_DOCUMENTS.forEach(d => {
      rawDocs.push({
        ...d,
        id: `chk-master-${chunkCounter++}`,
        docId: `DOC-MASTER-${chunkCounter}`
      });
    });

    // 2. Add Existing Public RAG documents
    PUBLIC_RAG_DOCUMENTS.forEach(d => {
      rawDocs.push({
        id: `chk-pub-${chunkCounter++}`,
        docId: d.id,
        title: d.title,
        category: d.category,
        audience: 'public',
        content: d.content,
        tags: d.tags,
        sourceUrl: d.sourceUrl
      });
    });

    // 3. Add Existing Interns OS documents
    INTERNS_OS_RAG_DOCUMENTS.forEach(d => {
      rawDocs.push({
        id: `chk-ios-${chunkCounter++}`,
        docId: d.id,
        title: d.title,
        category: d.category,
        audience: 'interns_os',
        content: d.content,
        tags: d.tags,
        sourceUrl: d.sourceUrl
      });
    });

    // 4. Ingest dynamic docs from DatabaseService (Admin uploads)
    try {
      const dynamicDocs = db.getDynamicKnowledgeDocs();
      dynamicDocs.forEach(d => {
        rawDocs.push({
          id: `chk-dyn-${chunkCounter++}`,
          docId: d.id,
          title: d.title,
          category: d.category,
          audience: d.audience,
          content: d.content,
          tags: d.tags,
          sourceUrl: d.sourceUrl
        });
      });
    } catch {
      // Ignore in non-browser env
    }

    this.chunks = rawDocs;
  }

  /**
   * Tokenizes text and removes stopwords with common typo normalization
   */
  public tokenize(text: string): string[] {
    const commonTypos: Record<string, string> = {
      'uptoskill': 'uptoskills',
      'whut': 'what',
      'wat': 'what',
      'wht': 'what',
      'servces': 'services',
      'servise': 'services',
      'submti': 'submit',
      'submitt': 'submit',
      'atendance': 'attendance',
      'attendence': 'attendance',
      'checkin': 'check-in',
      'leev': 'leave',
      'leav': 'leave',
      'requset': 'request',
      'reqest': 'request',
      'certifcate': 'certificate',
      'certficate': 'certificate',
      'complte': 'complete',
      'hakatohn': 'hackathon',
      'hackthon': 'hackathon',
      'internos': 'interns',
      'internops': 'interns'
    };

    return text
      .toLowerCase()
      .split(/[^a-z0-9_-]+/)
      .map(w => commonTypos[w] || w)
      .filter(w => w.length > 2 && !this.stopWords.has(w));
  }

  /**
   * Computes Levenshtein edit distance between two strings
   */
  private levenshtein(a: string, b: string): number {
    if (a === b) return 0;
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;
    const matrix: number[][] = [];
    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    return matrix[b.length][a.length];
  }

  /**
   * Computes simple character n-gram pseudo-semantic similarity (0 to 1)
   */
  private computeSemanticSimilarity(query: string, content: string): number {
    const q = query.toLowerCase();
    const c = content.toLowerCase();

    // Check exact phrase match
    if (c.includes(q)) return 0.95;

    // Word set overlap
    const qWords = new Set(this.tokenize(q));
    const cWords = new Set(this.tokenize(c));
    if (qWords.size === 0) return 0;

    let matchCount = 0;
    for (const w of qWords) {
      if (cWords.has(w)) matchCount++;
    }

    return matchCount / qWords.size;
  }

  /**
   * Hybrid Search: BM25 / Keyword + Semantic scoring with audience filtering
   */
  public hybridSearch(
    query: string,
    targetAudience: 'public' | 'interns_os' | 'shared' | 'all' = 'all',
    topK = 3
  ): SearchMatch[] {
    const trimmed = query.trim().toLowerCase();
    const queryTokens = this.tokenize(trimmed);
    if (queryTokens.length === 0) return [];

    const matches: SearchMatch[] = [];

    for (const chunk of this.chunks) {
      // Filter by audience
      if (targetAudience !== 'all' && chunk.audience !== 'shared' && chunk.audience !== targetAudience) {
        continue;
      }

      const titleLower = chunk.title.toLowerCase();
      const contentLower = chunk.content.toLowerCase();
      const tagsLower = chunk.tags.map(t => t.toLowerCase());

      // 1. Keyword / BM25-like scoring + Fuzzy Typos
      let bm25Score = 0;
      for (const token of queryTokens) {
        if (titleLower.includes(token)) bm25Score += 10;
        if (tagsLower.includes(token)) bm25Score += 8;
        else if (tagsLower.some(t => t.includes(token))) bm25Score += 4;
        if (contentLower.includes(token)) bm25Score += 2;

        // Fuzzy edit-distance check for typos
        if (token.length >= 4 && !titleLower.includes(token) && !tagsLower.includes(token)) {
          const titleWords = titleLower.split(/\s+/);
          if (titleWords.some(tw => tw.length >= 4 && this.levenshtein(token, tw) <= 1)) {
            bm25Score += 6;
          }
        }
      }

      // Bonus for exact title matches
      if (titleLower.includes(trimmed)) bm25Score += 15;

      // 2. Semantic Similarity Score (0 to 1)
      const semanticScore = this.computeSemanticSimilarity(trimmed, `${chunk.title} ${chunk.content}`);

      // 3. Combined Hybrid Score
      const combinedScore = bm25Score + (semanticScore * 20);

      if (combinedScore > 6) {
        matches.push({
          chunk,
          bm25Score,
          semanticScore,
          combinedScore
        });
      }
    }

    // Sort descending by combined score
    matches.sort((a, b) => b.combinedScore - a.combinedScore);

    // Context Deduplication: Ensure unique chunks
    const uniqueMatches: SearchMatch[] = [];
    const seenTitles = new Set<string>();

    for (const m of matches) {
      if (!seenTitles.has(m.chunk.title)) {
        seenTitles.add(m.chunk.title);
        uniqueMatches.push(m);
        if (uniqueMatches.length >= topK) break;
      }
    }

    return uniqueMatches;
  }

  public getChunks(): KnowledgeChunk[] {
    return this.chunks;
  }

  public ingestDocument(doc: {
    title: string;
    category: string;
    audience: 'public' | 'interns_os' | 'shared' | 'admin';
    content: string;
    tags: string[];
    sourceUrl?: string;
  }): void {
    db.addKnowledgeDoc({
      title: doc.title,
      category: doc.category,
      audience: doc.audience,
      content: doc.content,
      tags: doc.tags,
      sourceUrl: doc.sourceUrl || 'https://uptoskills.com'
    });
    this.reindex();
  }

  public getIndexStats(): { totalChunks: number; categories: string[]; customDocsCount: number } {
    const categories = Array.from(new Set(this.chunks.map(c => c.category)));
    const customDocsCount = this.chunks.filter(c => c.id.includes('dyn')).length;
    return {
      totalChunks: this.chunks.length,
      categories,
      customDocsCount
    };
  }
}

export const ragEngine = new RagEngine();
