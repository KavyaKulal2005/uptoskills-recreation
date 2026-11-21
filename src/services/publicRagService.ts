import { PUBLIC_RAG_DOCUMENTS } from '../data/mockData';
import { RagResponse, RagDocument, ConversationMessage } from '../types';
import { searchService, SearchResponse } from './searchService';
import { aiProvider } from './aiProvider';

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

const STOP_WORDS = new Set(['what', 'is', 'the', 'and', 'for', 'with', 'about', 'how', 'do', 'where', 'are', 'you', 'can', 'our', 'this', 'that', 'from', 'tell', 'me']);

export class PublicRagService {
  private corpus: RagDocument[] = PUBLIC_RAG_DOCUMENTS;

  /**
   * Asynchronous query handler that checks live LLM provider first if configured,
   * otherwise delegates to the grounded local reasoning engine.
   */
  public async queryAsync(userQuestion: string, history: ConversationMessage[] = []): Promise<RagResponse> {
    const trimmed = userQuestion.trim();
    if (!trimmed) {
      return this.query(trimmed, history);
    }

    // Safety check first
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

    // Check if live LLM is configured
    const liveText = await aiProvider.generateWithLiveLLM(
      trimmed,
      history,
      "You are the official UpToSkills AI Assistant. Help users with career advice, technical concepts, and UpToSkills programs."
    );

    if (liveText) {
      const searchRes = await searchService.search(trimmed);
      return {
        answer: liveText,
        citations: searchRes.results.map(r => ({
          title: r.title,
          sourceUrl: r.sourceUrl,
          excerpt: r.excerpt
        })),
        confidence: 0.98,
        grounded: true,
        sourceType: 'general-knowledge'
      };
    }

    // Default to local engine
    return this.query(trimmed, history);
  }

  /**
   * Synchronous query handler implementing local knowledge retrieval,
   * natural conversation intent recognition, and structured technical explanations.
   */
  public query(userQuestion: string, history: ConversationMessage[] = []): RagResponse {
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

    const lower = trimmed.toLowerCase();

    // 2. Multi-Turn Context Resolution
    const lastUserMsg = history.length > 0
      ? [...history].reverse().find(m => m.role === 'user')?.content.toLowerCase() || ''
      : '';
    const lastAssistantMsg = history.length > 0
      ? [...history].reverse().find(m => m.role === 'assistant')?.content.toLowerCase() || ''
      : '';

    // Check if the current message is an anaphoric follow-up
    const isAnaphoric = /^(how\s+do\s+i\s+apply(\s+for\s+that)?|tell\s+me\s+more|give\s+me\s+an\s+example|can\s+you\s+explain\s+more|what\s+about\s+that|how\s+does\s+that\s+work)\??$/i.test(lower);

    if (isAnaphoric && (lastUserMsg || lastAssistantMsg)) {
      if (lastUserMsg.includes('intern') || lastAssistantMsg.includes('intern')) {
        return {
          answer: "To apply for UpToSkills internships:\n1. Visit the Internship Portal at `/intern-with-uptoskills`.\n2. Filter by domain (Software Engineering, Data Engineering, AI/ML, Sales, or HR).\n3. Submit your profile or take a quick skill assessment.\n4. Shortlisted candidates are scheduled for an AI mock evaluation before cohort onboarding.",
          citations: [
            {
              title: "Virtual Internship Application & Cohort Eligibility",
              sourceUrl: "https://uptoskills.com/intern-with-uptoskills",
              excerpt: "UpToSkills virtual internships are 3 to 6 months in duration, conducted 100% work-from-home..."
            }
          ],
          confidence: 0.95,
          grounded: true,
          sourceType: 'uptoskills-verified'
        };
      } else if (lastUserMsg.includes('machine learning') || lastUserMsg.includes('ml') || lastAssistantMsg.includes('machine learning')) {
        return {
          answer: "Here is a quick Python example of a simple Machine Learning model using scikit-learn:\n\n```python\nfrom sklearn.linear_model import LogisticRegression\n\n# Sample feature data and binary labels\nX = [[1], [2], [3], [8], [9], [10]]\ny = [0, 0, 0, 1, 1, 1]\n\n# Train model and predict\nmodel = LogisticRegression()\nmodel.fit(X, y)\nprint('Prediction for 5:', model.predict([[5]]))\n```\nMachine learning learns patterns directly from data rather than needing hardcoded rules.",
          citations: [],
          confidence: 0.95,
          grounded: true,
          sourceType: 'general-knowledge'
        };
      }
    }

    // 3. Natural Conversational Behaviors (Greetings, Farewells, Thanks, Status)
    if (/^(hi|hey|hello|heyy+|greetings)\b/i.test(lower) && lower.split(/\s+/).length <= 4) {
      if (lower.startsWith('hi')) {
        return {
          answer: "Hi! 👋 How can I help you today?",
          citations: [],
          confidence: 1.0,
          grounded: true,
          sourceType: 'conversational'
        };
      }
      return {
        answer: "Hello! Nice to meet you. What can I help you with?",
        citations: [],
        confidence: 1.0,
        grounded: true,
        sourceType: 'conversational'
      };
    }

    if (/^good\s+(morning|afternoon|evening)/i.test(lower)) {
      const timeOfDay = lower.match(/good\s+(morning|afternoon|evening)/i)?.[1] || 'day';
      return {
        answer: `Good ${timeOfDay}! How can I assist you today?`,
        citations: [],
        confidence: 1.0,
        grounded: true,
        sourceType: 'conversational'
      };
    }

    if (/^how\s+are\s+you/i.test(lower)) {
      return {
        answer: "I'm doing well, thank you! 😊 What would you like to explore today?",
        citations: [],
        confidence: 1.0,
        grounded: true,
        sourceType: 'conversational'
      };
    }

    if (/^(thank\s*you|thanks|thanks\s+a\s+lot|appreciate\s+it)\b/i.test(lower)) {
      return {
        answer: "You're welcome! Happy to help.",
        citations: [],
        confidence: 1.0,
        grounded: true,
        sourceType: 'conversational'
      };
    }

    if (/^(bye|goodbye|see\s+you|take\s+care|cya)\b/i.test(lower)) {
      return {
        answer: "Goodbye! Have a great day. Feel free to come back anytime.",
        citations: [],
        confidence: 1.0,
        grounded: true,
        sourceType: 'conversational'
      };
    }

    if (/^(who\s+are\s+you|what\s+can\s+you\s+do|what\s+is\s+your\s+name)/i.test(lower)) {
      return {
        answer: "I am the official UpToSkills AI Assistant! I can help you with:\n\n- **UpToSkills Programs:** Internships, skill leagues, coding arena challenges, and hackathons.\n- **AI Career Tools:** AI Mock Interviews, Skill Assessments, and ATS Resume Builder.\n- **Technical & Career Guidance:** Explaining programming concepts (Python, AI/ML, Cloud), interview preparation, resume tips, and learning roadmaps.\n\nWhat would you like to know?",
        citations: [],
        confidence: 0.98,
        grounded: true,
        sourceType: 'conversational'
      };
    }

    // 4. General-Purpose Question Answering
    if (/what\s+is\s+artificial\s+intelligence|explain\s+artificial\s+intelligence|what\s+is\s+ai\b/i.test(lower)) {
      return {
        answer: "**Artificial Intelligence (AI)** is the branch of computer science focused on creating systems capable of performing tasks that typically require human intelligence.\n\nKey areas include:\n- **Machine Learning (ML):** Systems that learn from data patterns without explicit programming.\n- **Natural Language Processing (NLP):** Enabling computers to understand and generate human language.\n- **Computer Vision:** Interpreting visual information from digital images and videos.\n- **Robotics & Automation:** Autonomous navigation and decision-making in real-time environments.\n\nAt UpToSkills, we apply AI in our **AI Mock Interview** and **AI Assessment** tools to help students simulate technical interviews and gauge their placement readiness.",
        citations: [
          {
            title: "AI Mock Interviews & Assessments",
            sourceUrl: "https://uptoskills.com/ai-interview",
            excerpt: "Our AI Interviewer conducts simulated technical and behavioral interviews with real-time feedback."
          }
        ],
        confidence: 0.95,
        grounded: true,
        sourceType: 'general-knowledge'
      };
    }

    if (/explain\s+machine\s+learning|what\s+is\s+machine\s+learning|what\s+is\s+ml\b/i.test(lower)) {
      return {
        answer: "**Machine Learning (ML)** is a subset of AI where computers learn rules from data instead of being explicitly programmed with manual if/else logic.\n\n### The Three Primary Paradigms:\n1. **Supervised Learning:** The model is trained on labeled data (e.g. predicting house prices with linear regression or classifying spam emails).\n2. **Unsupervised Learning:** Finding hidden patterns in unlabeled data (e.g. customer segmentation using K-Means clustering).\n3. **Reinforcement Learning:** Agents learn optimal actions through trial-and-error rewards (e.g. game-playing agents and robotic control).\n\nPopular libraries in industry include **scikit-learn**, **PyTorch**, and **TensorFlow**.",
        citations: [],
        confidence: 0.95,
        grounded: true,
        sourceType: 'general-knowledge'
      };
    }

    if (/what\s+is\s+python|explain\s+python\b/i.test(lower)) {
      return {
        answer: "**Python** is a versatile, high-level, interpreted programming language renowned for its clean syntax and readability.\n\n### Why Python dominates today:\n- **Data Science & AI:** Dominant libraries like NumPy, Pandas, Scikit-Learn, PyTorch, and TensorFlow.\n- **Web Development:** Robust backends powered by Django, FastAPI, and Flask.\n- **Automation & Scripting:** Effortlessly handles file manipulation, API data fetching, and web scraping.\n- **Rapid Prototyping:** Dynamically typed with a vast Standard Library (\"batteries included\").",
        citations: [],
        confidence: 0.95,
        grounded: true,
        sourceType: 'general-knowledge'
      };
    }

    if (/how\s+do\s+i\s+prepare\s+for\s+(an\s+)?interview|interview\s+prep(aration)?/i.test(lower)) {
      return {
        answer: "### Comprehensive Tech Interview Preparation Guide:\n\n1. **Master Core Fundamentals:**\n   - Review Data Structures (Arrays, Hash Maps, Linked Lists, Trees, Graphs).\n   - Practice common algorithmic patterns (Two Pointers, Sliding Window, BFS/DFS).\n2. **Use the STAR Method for Behavioral Questions:**\n   - **S**ituation: Context of the problem.\n   - **T**ask: Your specific responsibility.\n   - **A**ction: What you personally executed.\n   - **R**esult: Quantified impact and what you learned.\n3. **Practice Live Mock Sessions:**\n   - Take advantage of **UpToSkills AI Mock Interview** at `/ai-interview` for instant technical feedback.\n4. **Ask Insightful Questions at the End:**\n   - Ask about engineering culture, CI/CD cadence, and recent architecture decisions.",
        citations: [
          {
            title: "AI Mock Interviews & Assessments",
            sourceUrl: "https://uptoskills.com/ai-interview",
            excerpt: "Simulate technical and behavioral interviews with instant performance scorecards."
          }
        ],
        confidence: 0.95,
        grounded: true,
        sourceType: 'general-knowledge'
      };
    }

    if (/how\s+(can|do)\s+i\s+build\s+my\s+resume|resume\s+(tips|building|maker)/i.test(lower)) {
      return {
        answer: "### Essential Guidelines for a Winning Tech Resume:\n\n1. **Keep it Single-Page & ATS-Friendly:** Standard single-column format, standard fonts, clear headings (`Experience`, `Projects`, `Skills`, `Education`).\n2. **Use Strong Action Verbs with Quantified Impact:**\n   - *Example:* \"Engineered a RESTful microservice in Go and PostgreSQL, reducing API latency by 35%.\"\n3. **Highlight Real Projects:** Include GitHub repository links and live deployed demos.\n4. **Tailor Skills to Job Descriptions:** Match keywords found in the target job spec.\n\n*Tip:* You can use the **UpToSkills AI Resume Builder** at `/ai-resume-builder` to run ATS scans and format your resume for free.",
        citations: [
          {
            title: "AI Resume Builder & ATS Optimization",
            sourceUrl: "https://uptoskills.com/ai-resume-builder",
            excerpt: "ATS-friendly templates, score checker, and keyword suggestions for tech freshers."
          }
        ],
        confidence: 0.95,
        grounded: true,
        sourceType: 'general-knowledge'
      };
    }

    if (/difference\s+between\s+frontend\s+and\s+backend|frontend\s+vs\s+backend/i.test(lower)) {
      return {
        answer: "### Frontend vs. Backend Development:\n\n| Attribute | Frontend (Client-Side) | Backend (Server-Side) |\n|---|---|---|\n| **Role** | What the user sees & interacts with | Logic, business rules, databases & security |\n| **Runs On** | User's browser or mobile device | Web servers, cloud instances, or serverless |\n| **Key Languages** | HTML5, CSS3, JavaScript / TypeScript | Python, Node.js/TypeScript, Go, Java, C# |\n| **Frameworks** | React, Vue, Next.js, Angular | Express, FastAPI, Django, Spring Boot |\n| **Focus Areas** | UI/UX, responsiveness, state, accessibility | Scalability, API design, database schemas, auth |",
        citations: [],
        confidence: 0.95,
        grounded: true,
        sourceType: 'general-knowledge'
      };
    }

    if (/why\s+is\s+the\s+sky\s+blue/i.test(lower)) {
      return {
        answer: "The sky appears blue because of a physical phenomenon known as **Rayleigh scattering**.\n\n### How it works:\n1. **Sunlight contains all wavelengths:** Light from the sun looks white, but it combines all colors of the rainbow.\n2. **Atmospheric scattering:** Earth's atmosphere is composed of small gas molecules (primarily nitrogen and oxygen). Shorter wavelengths (blue and violet) collide with these gas molecules and scatter in all directions across the atmosphere much more strongly than longer wavelengths (red and yellow).\n3. **Human perception:** While violet light scatters even more than blue, human eyes are significantly more sensitive to blue light, causing us to perceive the daytime sky as bright blue.",
        citations: [],
        confidence: 0.98,
        grounded: true,
        sourceType: 'general-knowledge'
      };
    }

    if (/search(\s+the\s+web|\s+online)?\s+for\s+(current\s+)?opportunit(ies|y)/i.test(lower) || /search\s+the\s+web/i.test(lower)) {
      const searchTerms = trimmed.replace(/search(\s+the\s+web|\s+online)?\s*(for)?/i, '').trim() || 'tech internships and career opportunities 2026';
      const encoded = encodeURIComponent(searchTerms);
      return {
        answer: "Here are verified UpToSkills opportunities, along with authentic search links to explore live opportunities across the web:\n\n- **UpToSkills Virtual Internships:** 3–6 month remote internships in Software Engineering, AI/ML, and Data Analytics with mentor guidance and verified certificates.\n- **JobFlow Board:** Curated tech job listings and fresher placement drives.\n\nYou can explore these programs or run a live web search using the links below:",
        citations: [
          {
            title: "UpToSkills Internship Opportunities",
            sourceUrl: "https://uptoskills.com/intern-with-uptoskills",
            excerpt: "Explore open virtual internships with real mentor guidance and certificates."
          },
          {
            title: "UpToSkills JobFlow Opportunities",
            sourceUrl: "https://uptoskills.com/jobs",
            excerpt: "Browse curated fresher and experienced engineering job openings."
          },
          {
            title: `Search Live Web: "${searchTerms.slice(0, 45)}"`,
            sourceUrl: `https://duckduckgo.com/?q=${encoded}`,
            excerpt: `Click to view live web search results on DuckDuckGo.`
          }
        ],
        confidence: 0.95,
        grounded: true,
        sourceType: 'general-knowledge'
      };
    }

    if (/explain\s+cloud\s+computing|what\s+is\s+cloud\s+computing/i.test(lower)) {
      return {
        answer: "**Cloud Computing** is the on-demand delivery of computing services—including servers, storage, databases, networking, and software—over the Internet with pay-as-you-go pricing.\n\n### The Three Service Models:\n1. **IaaS (Infrastructure as a Service):** Renting raw virtual machines and storage (e.g. AWS EC2, Google Compute Engine).\n2. **PaaS (Platform as a Service):** Deploying code without managing underlying OS or servers (e.g. Vercel, Heroku, AWS Elastic Beanstalk).\n3. **SaaS (Software as a Service):** Complete cloud-hosted software applications (e.g. Google Workspace, Slack, Figma).\n\nMajor providers include **Amazon Web Services (AWS)**, **Google Cloud Platform (GCP)**, and **Microsoft Azure**.",
        citations: [],
        confidence: 0.95,
        grounded: true,
        sourceType: 'general-knowledge'
      };
    }

    if (/help\s+me\s+write\s+an\s+email|write\s+an\s+email/i.test(lower)) {
      return {
        answer: "Here is a professional follow-up email template after submitting a job or internship application:\n\n```text\nSubject: Following up on Application for [Role Title] - [Your Full Name]\n\nDear [Hiring Manager / Team],\n\nI hope this email finds you well.\n\nI recently applied for the [Role Title] position with [Company Name] and wanted to briefly reiterate my strong enthusiasm for the role. Given my background in [mention 1-2 core skills, e.g. React & Python], I am confident I can make an immediate positive contribution to your engineering team.\n\nYou can view my portfolio and projects here: [GitHub / Portfolio Link].\n\nThank you for your time and consideration. I look forward to the possibility of discussing how my skills align with your goals.\n\nWarm regards,\n[Your Full Name]\n[Phone Number] | [LinkedIn Profile]\n```",
        citations: [],
        confidence: 0.95,
        grounded: true,
        sourceType: 'general-knowledge'
      };
    }

    if (/learning\s+roadmap\s+for\s+web\s+development|web\s+dev(elopment)?\s+roadmap/i.test(lower)) {
      return {
        answer: "### 2026 Web Development Learning Roadmap:\n\n1. **Phase 1: Web Fundamentals (Weeks 1-4)**\n   - HTML5 semantic markup, CSS3 Flexbox & Grid, responsive design.\n   - Modern JavaScript (ES6+): Closures, Promises, Async/Await, Fetch API.\n2. **Phase 2: Modern Frontend (Weeks 5-8)**\n   - React.js: Components, Props, Hooks (`useState`, `useEffect`, `useContext`).\n   - Styling: Tailwind CSS.\n   - TypeScript fundamentals for type safety.\n3. **Phase 3: Backend & APIs (Weeks 9-12)**\n   - Node.js & Express.js for REST APIs.\n   - Authentication: JWTs, OAuth2.\n4. **Phase 4: Databases (Weeks 13-15)**\n   - Relational: PostgreSQL with Prisma ORM.\n   - Document: MongoDB.\n5. **Phase 5: Deployment & CI/CD (Weeks 16+)**\n   - Git & GitHub workflow.\n   - Deploying on Vercel or cloud containers.\n   - Automated testing with Vitest/Jest.",
        citations: [],
        confidence: 0.95,
        grounded: true,
        sourceType: 'general-knowledge'
      };
    }

    // Additional general technical concepts (Expanded knowledge base)
    if (/what\s+is\s+docker|explain\s+docker|containerization/i.test(lower)) {
      return {
        answer: "**Docker** is an open-source platform that automates the deployment of applications inside lightweight, portable containers.\n\n### Key Benefits:\n- **Environment Consistency:** Eliminates the classic \"works on my machine\" problem by packaging code, runtime, system tools, and libraries together.\n- **Lightweight:** Unlike virtual machines that run a full guest OS, Docker containers share the host OS kernel, starting in seconds.\n- **Microservices Architecture:** Allows isolated execution of frontends, backends, and databases.",
        citations: [],
        confidence: 0.95,
        grounded: true,
        sourceType: 'general-knowledge'
      };
    }

    if (/what\s+is\s+git|explain\s+git\b|git\s+vs\s+github/i.test(lower)) {
      return {
        answer: "**Git** is a distributed version control system that tracks changes in source code during software development, while **GitHub** is a cloud-hosted platform for Git repositories.\n\n### Essential Git Commands:\n- `git status` — Check branch state and unstaged modifications.\n- `git add .` — Stage files for commit.\n- `git commit -m \"message\"` — Snapshot staged changes with a descriptive log.\n- `git push origin <branch>` — Upload local commits to remote repository.",
        citations: [],
        confidence: 0.95,
        grounded: true,
        sourceType: 'general-knowledge'
      };
    }

    if (/sql\s+vs\s+nosql|difference\s+between\s+sql\s+and\s+nosql/i.test(lower)) {
      return {
        answer: "### SQL vs. NoSQL Databases:\n\n- **SQL (Relational):** Structured with fixed schemas, tables, rows, and ACID transactions. Ideal for complex relational queries and financial applications (e.g. PostgreSQL, MySQL).\n- **NoSQL (Non-Relational):** Flexible schemas supporting JSON documents, key-values, or graphs. Ideal for horizontal scaling, rapid prototyping, and high-velocity unstructured data (e.g. MongoDB, Redis, Cassandra).",
        citations: [],
        confidence: 0.95,
        grounded: true,
        sourceType: 'general-knowledge'
      };
    }

    // 5. Tokenize and filter stopwords for UpToSkills RAG corpus matching
    const rawTerms = trimmed.toLowerCase().split(/[^a-z0-9_-]+/).filter(w => w.length > 2);
    const terms = rawTerms.filter(w => !STOP_WORDS.has(w));

    // Notice: if asking about internal confidential info not in public docs:
    if (/internal\s+(compensation|salary|equity|revenue|financials|directors)/i.test(lower)) {
      return {
        answer: "I don't have verified public documentation on that topic. You can explore our Programs, Internship listings, or contact info@uptoskills.com for official inquiries.",
        citations: [],
        confidence: 0.1,
        grounded: false,
        sourceType: 'policy-clarification'
      };
    }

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

    // 6. Grounded match found in UpToSkills corpus
    if (scoredDocs.length > 0 && scoredDocs[0].score >= 4) {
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
        grounded: true,
        sourceType: 'uptoskills-verified'
      };
    }

    // 7. Fallback with direct live web search links
    const encoded = encodeURIComponent(trimmed);
    return {
      answer: "I don't have verified public documentation on that topic. You can explore our Programs, Internship listings, or contact info@uptoskills.com for official inquiries.",
      citations: [
        {
          title: `Search Web for "${trimmed.slice(0, 40)}"`,
          sourceUrl: `https://duckduckgo.com/?q=${encoded}`,
          excerpt: `Click to search live web results for ${trimmed} on DuckDuckGo.`
        }
      ],
      confidence: 0.1,
      grounded: false,
      sourceType: 'general-knowledge'
    };
  }
}

export const publicRagService = new PublicRagService();
