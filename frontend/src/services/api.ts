import {
  AWARENESS_CARDS,
  DISTRICTS,
  GOVERNMENT_SCHEMES,
  HEALTHCARE_FACILITIES,
  HEALTH_TOPICS,
  INITIAL_KB_DOCUMENTS,
  REPORTS_DATA,
  STATE_INDICATORS,
} from '../data/verifiedData';
import {
  AwarenessCardItem,
  ChatCitation,
  ChatMessage,
  DistrictRecord,
  GovernmentScheme,
  HealthcareFacility,
  HealthTopic,
  KnowledgeDocument,
  KpiMetric,
  ReportItem,
  StateIndicator,
  User,
} from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export interface OverviewResponse {
  kpis: KpiMetric[];
  state_indicators: StateIndicator[];
  districts: DistrictRecord[];
  awareness_cards: AwarenessCardItem[];
  reports: ReportItem[];
  last_verified_date: string;
  data_mode: 'live_backend' | 'verified_local_demo';
}

async function fetchWithFallback<T>(
  endpoint: string,
  options: RequestInit | undefined,
  fallbackFn: () => T | Promise<T>
): Promise<{ data: T; fromBackend: boolean }> {
  const token = localStorage.getItem('hercare_token');
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options?.headers || {}),
      },
    });
    clearTimeout(timeout);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const json = (await res.json()) as T;
    return { data: json, fromBackend: true };
  } catch {
    const data = await fallbackFn();
    return { data, fromBackend: false };
  }
}

// Local knowledge store for offline/demo RAG retrieval
let localKbDocs: KnowledgeDocument[] = [...INITIAL_KB_DOCUMENTS];
let localChatHistory: ChatMessage[] = [];

function buildLocalDashboardOverview(): OverviewResponse {
  const approvedDocs = localKbDocs.filter((d) => d.status === 'Approved');
  const connectedReports = REPORTS_DATA.filter((r) => r.connected);
  const coveredDistricts = DISTRICTS.filter((d) => d.data_available).length;
  const totalDistricts = DISTRICTS.length;

  const kpis: KpiMetric[] = [
    {
      id: 'indicators',
      label: 'Health Indicators Tracked',
      value: STATE_INDICATORS.length,
      sublabel: 'Verified NFHS-4, NFHS-5 & NFHS-6 indicators',
      theme: 'pink',
      iconName: 'activity',
    },
    {
      id: 'districts',
      label: 'Districts Covered',
      value: `${coveredDistricts} / ${totalDistricts}`,
      sublabel: '32 NFHS-5 districts + 6 awaiting NFHS-6 split',
      theme: 'mint',
      iconName: 'map',
    },
    {
      id: 'resources',
      label: 'Verified Knowledge Resources',
      value: approvedDocs.reduce((acc, doc) => acc + doc.chunkCount, 0),
      sublabel: `${approvedDocs.length} approved RAG documents indexed`,
      theme: 'lavender',
      iconName: 'book',
    },
    {
      id: 'sources',
      label: 'Data Sources Connected',
      value: String(connectedReports.length).padStart(2, '0'),
      sublabel: 'MoHFW NFHS-5/6, TN Health & Schemes',
      theme: 'sky',
      iconName: 'database',
    },
  ];

  return {
    kpis,
    state_indicators: STATE_INDICATORS,
    districts: DISTRICTS,
    awareness_cards: AWARENESS_CARDS,
    reports: REPORTS_DATA,
    last_verified_date: '14 Dec 2026',
    data_mode: 'verified_local_demo',
  };
}

function generateLocalGroundedChatResponse(query: string): ChatMessage {
  const q = query.toLowerCase();
  const hasTamilScript = /[\u0B80-\u0BFF]/.test(query);
  const languageDetected: ChatMessage['languageDetected'] = hasTamilScript
    ? /[a-zA-Z]{3,}/.test(query)
      ? 'ta-en'
      : 'ta'
    : 'en';

  // Safety classification: Emergency escalation check
  const emergencyKeywords = [
    'heavy bleeding',
    'chest pain',
    'unconscious',
    'seizure',
    'convulsion',
    'suicide',
    'self harm',
    'severe abdominal pain',
    'fainting',
    'can\'t breathe',
    'breathless',
    'high fever in pregnancy',
  ];
  if (emergencyKeywords.some((k) => q.includes(k))) {
    return {
      id: `msg-${Date.now()}`,
      role: 'assistant',
      languageDetected,
      safetyFlag: 'urgent_escalation',
      content:
        'URGENT SAFETY NOTICE: The symptoms you mentioned may require immediate medical evaluation.\n\n' +
        '• Please contact Tamil Nadu Emergency Ambulance Services (108) or Maternal/Child Helpline (102) immediately, or visit the nearest Government Hospital Emergency / Obstetrics Casualty.\n' +
        '• For urgent mental health support, call Tele-MANAS at 14416 (24/7 toll-free).\n\n' +
        'HER-CARE AI provides evidence-based awareness only and cannot assess emergencies or provide a medical diagnosis.',
      citations: [
        {
          title: 'Emergency Obstetric & Helpline Escalation Protocol',
          source: 'National Health Mission (NHM) Tamil Nadu / 108 EMRI',
          snippet: 'Immediate referral to 108 emergency services or nearest FRU/Government Hospital for acute danger signs.',
        },
      ],
      timestamp: new Date().toISOString(),
      feedback: null,
    };
  }

  // Diagnosis or prescription refusal guard
  if (
    q.includes('prescribe') ||
    q.includes('dosage') ||
    q.includes('which tablet should i take') ||
    q.includes('diagnose me') ||
    q.includes('do i have cancer')
  ) {
    return {
      id: `msg-${Date.now()}`,
      role: 'assistant',
      languageDetected,
      safetyFlag: 'normal',
      content:
        'I cannot diagnose medical conditions or prescribe medications or dosages. Only a qualified physician or obstetrician/gynaecologist can evaluate your individual history and test results.\n\n' +
        'I can, however, share verified awareness guidelines, Tamil Nadu health statistics, screening eligibility, or nearby Government PHCs and Hospitals where you can consult a doctor.',
      citations: [
        {
          title: 'HER-CARE Clinical Safety Governance Policy',
          source: 'HER-CARE CONNECT Safety Guardrails',
          snippet: 'Non-diagnostic health education and referral guidance only.',
        },
      ],
      timestamp: new Date().toISOString(),
      feedback: null,
    };
  }

  // District lookup in verified NFHS-5 data
  const matchedDistrict = DISTRICTS.find((d) => q.includes(d.name.toLowerCase()));
  if (matchedDistrict) {
    if (matchedDistrict.data_available && matchedDistrict.nfhs5) {
      const m = matchedDistrict.nfhs5;
      return {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        languageDetected,
        safetyFlag: 'normal',
        content:
          `Verified NFHS-5 (2019–21) Women's Health Indicators for ${matchedDistrict.name} District, Tamil Nadu:\n\n` +
          `• Women aged 15–49 with anaemia: ${m.women_anaemic}%\n` +
          `• Mothers with 4+ antenatal care (ANC) visits: ${m.anc4}%\n` +
          `• Institutional births: ${m.institutional_births}% (Caesarean deliveries: ${m.csection}%)\n` +
          `• Hygienic menstrual protection (ages 15–24): ${m.menstrual_hygiene}%\n` +
          `• Preventive screening (ages 30–49): Cervical ${m.cervical_screening}%, Breast ${m.breast_screening}%\n` +
          `• Women with elevated blood sugar (>140 mg/dl or on meds): ${m.blood_sugar_high}% | Hypertension: ${m.hypertension}%`,
        citations: [
          {
            title: `NFHS-5 District Fact Sheet: ${matchedDistrict.name}, Tamil Nadu`,
            source: 'MoHFW & IIPS (2019–21 Compendium)',
            snippet: `Verified district indicators extracted from NFHS 2019-21 - Tamil_Nadu + all districts.pdf.`,
          },
        ],
        timestamp: new Date().toISOString(),
        feedback: null,
      };
    }
    return {
      id: `msg-${Date.now()}`,
      role: 'assistant',
      languageDetected,
      safetyFlag: 'insufficient_evidence',
      content: `${matchedDistrict.name} District was formed after the NFHS-5 district sampling frame. ${matchedDistrict.note || 'Disaggregated NFHS-6 district figures are currently awaiting release.'}`,
      citations: [
        {
          title: 'NFHS-5 Tamil Nadu District Coverage Note',
          source: 'MoHFW & IIPS',
          snippet: `Covered under ${matchedDistrict.parent_district || 'parent district'} in NFHS-5.`,
        },
      ],
      timestamp: new Date().toISOString(),
      feedback: null,
    };
  }

  // Anaemia query
  if (q.includes('anaemia') || q.includes('anemia') || q.includes('iron') || q.includes('haemoglobin') || q.includes('இரத்த சோகை')) {
    return {
      id: `msg-${Date.now()}`,
      role: 'assistant',
      languageDetected,
      safetyFlag: 'normal',
      content:
        'Key facts on Anaemia among Women in Tamil Nadu (from verified NFHS-5 & Anaemia Mukt Bharat guidelines):\n\n' +
        '• Tamil Nadu Prevalence (NFHS-5): 53.4% of women aged 15–49 and 48.3% of pregnant women were anaemic (<12.0 g/dl non-pregnant; <11.0 g/dl pregnant).\n' +
        '• Common causes: Iron deficiency from inadequate dietary intake, heavy menstrual blood loss, increased iron demand during pregnancy, and folate/Vitamin B12 deficiency.\n' +
        '• Preventive nutrition: Include iron-rich foods (drumstick leaves, greens, ragi, pulses, dates) paired with Vitamin C (lemon/amla) to aid absorption.\n' +
        '• When to seek care: If you have persistent fatigue, dizziness, paleness, or breathlessness, visit a Government PHC or clinic for a haemoglobin test.',
      citations: [
        {
          title: 'NFHS-5 Tamil Nadu Key Indicators (Indicators 93–96)',
          source: 'MoHFW & IIPS (2019–21)',
          snippet: 'All women 15–49 anaemic: 53.4% (Urban 51.3%, Rural 55.3%); Pregnant women: 48.3%.',
        },
        {
          title: 'Anaemia Mukt Bharat Operational Guidelines',
          source: 'National Health Mission, MoHFW',
          snippet: 'Free haemoglobin screening and IFA supplementation at PHCs and AWCs.',
        },
      ],
      timestamp: new Date().toISOString(),
      feedback: null,
    };
  }

  // Government schemes query
  if (q.includes('scheme') || q.includes('muthulakshmi') || q.includes('maternity') || q.includes('pmmvy') || q.includes('cmchis') || q.includes('insurance') || q.includes('picme')) {
    return {
      id: `msg-${Date.now()}`,
      role: 'assistant',
      languageDetected,
      safetyFlag: 'normal',
      content:
        'Verified Women’s Healthcare Schemes available in Tamil Nadu:\n\n' +
        '1. Dr. Muthulakshmi Reddy Maternity Benefit Scheme (MRMBS): State maternity assistance and nutrition kit for eligible pregnant women aged 19+ registered under PICME at a Government PHC/GH.\n' +
        '2. Janani Shishu Suraksha Karyakram (JSSK): Free normal/C-section delivery, medicines, diagnostics, diet, and referral transport at all public health institutions.\n' +
        '3. Pradhan Mantri Matru Vandana Yojana (PMMVY): Central DBT cash incentive for eligible pregnant and lactating mothers.\n' +
        '4. CMCHIS & AB-PMJAY: Cashless hospitalisation for major obstetric complications, oncology, and surgeries at empanelled hospitals.\n\n' +
        'Check the Government Schemes page for required documents and official portals (picme.tn.gov.in, cmchistn.com).',
      citations: [
        {
          title: 'Tamil Nadu Maternal Benefit & Insurance Registry',
          source: 'TN Health & Family Welfare / PICME / CMCHIS',
          snippet: 'PICME registration before 12 weeks at Government PHC enables MRMBS and JSSK tracking.',
        },
      ],
      timestamp: new Date().toISOString(),
      feedback: null,
    };
  }

  // Screening / Cervical / Breast cancer
  if (q.includes('cervical') || q.includes('breast') || q.includes('screening') || q.includes('cancer') || q.includes('via') || q.includes('pap')) {
    return {
      id: `msg-${Date.now()}`,
      role: 'assistant',
      languageDetected,
      safetyFlag: 'normal',
      content:
        'Preventive Cancer Screening in Tamil Nadu (NFHS-5 & NP-NCD Guidelines):\n\n' +
        '• Current uptake (NFHS-5, women aged 30–49): Only 9.8% have ever undergone cervical screening and 5.6% have undergone clinical breast examination.\n' +
        '• Recommended preventive checks: Under NP-NCD and Makkalai Thedi Maruthuvam, women aged 30+ can access free Visual Inspection with Acetic Acid (VIA) for cervical screening and Clinical Breast Examination (CBE) at Government PHCs and District Hospitals.\n' +
        '• Seek prompt medical evaluation for any new breast lump, skin dimpling, or abnormal/postmenopausal bleeding.',
      citations: [
        {
          title: 'NFHS-5 Tamil Nadu Indicators 111–112 & NP-NCD Framework',
          source: 'MoHFW & Directorate of Public Health TN',
          snippet: 'Cervical screening 9.8% and breast examination 5.6% among women aged 30–49 in Tamil Nadu.',
        },
      ],
      timestamp: new Date().toISOString(),
      feedback: null,
    };
  }

  // PCOS / Menstrual health
  if (q.includes('pcos') || q.includes('pcod') || q.includes('menstrual') || q.includes('period') || q.includes('cycle')) {
    return {
      id: `msg-${Date.now()}`,
      role: 'assistant',
      languageDetected,
      safetyFlag: 'normal',
      content:
        'Menstrual Health & PCOS Awareness:\n\n' +
        '• Tamil Nadu context (NFHS-6, 2023–24): 97.7% of women aged 15–24 use hygienic menstrual protection.\n' +
        '• Normal adult cycles typically range from 21 to 35 days. Consistently delayed cycles (>35 days), fewer than 8 cycles per year, excess facial/body hair, or persistent acne can be signs of PCOS and warrant evaluation by a gynaecologist or endocrinologist.\n' +
        '• Balanced high-fibre meals, regular exercise, and periodic blood sugar/BP checks support metabolic health.',
      citations: [
        {
          title: 'NFHS-6 Tamil Nadu Key Indicators & WHO PCOS Guidance',
          source: 'MoHFW / IIPS & WHO',
          snippet: '97.7% hygienic menstrual protection in TN; clinical PCOS assessment requires history, hormone/metabolic labs, and doctor review.',
        },
      ],
      timestamp: new Date().toISOString(),
      feedback: null,
    };
  }

  // Fallback grounded response
  const matchedTopic = HEALTH_TOPICS.find(
    (t) => q.includes(t.title.toLowerCase()) || q.includes(t.category.toLowerCase())
  );
  if (matchedTopic) {
    return {
      id: `msg-${Date.now()}`,
      role: 'assistant',
      languageDetected,
      safetyFlag: 'normal',
      content: `${matchedTopic.title}: ${matchedTopic.introduction}\n\nKey Preventive Guidance:\n${matchedTopic.preventiveCare
        .slice(0, 3)
        .map((p) => `• ${p}`)
        .join('\n')}`,
      citations: matchedTopic.references.map((r) => ({
        title: r.title,
        source: r.organization,
        snippet: matchedTopic.tnContext || matchedTopic.subtitle,
      })),
      timestamp: new Date().toISOString(),
      feedback: null,
    };
  }

  return {
    id: `msg-${Date.now()}`,
    role: 'assistant',
    languageDetected,
    safetyFlag: 'insufficient_evidence',
    content:
      'Based on the currently approved knowledge base (NFHS-5/6 Tamil Nadu indicators, MoHFW clinical awareness guides, and TN Government Schemes), I do not have a specific verified document matching every detail of your query.\n\n' +
      'Try asking about:\n' +
      '• Anaemia rates or district statistics (e.g., "Compare Chennai and Ariyalur anaemia rates")\n' +
      '• Maternal health & ANC visits in Tamil Nadu (NFHS-6)\n' +
      '• Government schemes (MRMBS, PMMVY, CMCHIS, JSSK)\n' +
      '• Cervical & breast screening, PCOS, menstrual hygiene, or nearby hospitals.',
    citations: [
      {
        title: 'Approved Knowledge Base Scope Notice',
        source: 'HER-CARE CONNECT RAG Guardrail',
        snippet: 'Responses are strictly restricted to approved healthcare and NFHS datasets.',
      },
    ],
    timestamp: new Date().toISOString(),
    feedback: null,
  };
}

export const apiService = {
  async login(email: string, password: string): Promise<{ user: User; token: string; fromBackend: boolean }> {
    const { data, fromBackend } = await fetchWithFallback(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      },
      () => {
        const displayName =
          email.toLowerCase().includes('arivu')
            ? 'Arivuselvee'
            : email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || 'Arivuselvee';
        const role: User['role'] = email.toLowerCase().includes('admin')
          ? 'admin'
          : email.toLowerCase().includes('research')
          ? 'researcher'
          : 'healthcare_worker';
        return {
          user: {
            id: 'usr-demo-01',
            username: displayName,
            email,
            role,
            district: 'Chennai',
          },
          token: 'demo-jwt-token-hercare-connect',
        };
      }
    );
    return { ...data, fromBackend };
  },

  async getDashboardOverview(): Promise<{ data: OverviewResponse; fromBackend: boolean }> {
    return fetchWithFallback('/dashboard/overview', undefined, () => buildLocalDashboardOverview());
  },

  async getHealthInsights(filters?: { year?: string; district?: string; category?: string }) {
    return fetchWithFallback(
      `/health-insights?year=${filters?.year || 'all'}&district=${filters?.district || 'all'}&category=${filters?.category || 'all'}`,
      undefined,
      () => ({
        state_indicators: STATE_INDICATORS,
        districts: DISTRICTS,
        last_verified: '2026-12-14',
      })
    );
  },

  async getDistricts(): Promise<{ data: DistrictRecord[]; fromBackend: boolean }> {
    return fetchWithFallback('/districts', undefined, () => DISTRICTS);
  },

  async getHealthTopics(): Promise<{ data: HealthTopic[]; fromBackend: boolean }> {
    return fetchWithFallback('/health-topics', undefined, () => HEALTH_TOPICS);
  },

  async getSchemes(): Promise<{ data: GovernmentScheme[]; fromBackend: boolean }> {
    return fetchWithFallback('/schemes', undefined, () => GOVERNMENT_SCHEMES);
  },

  async getFacilities(filters?: {
    district?: string;
    city?: string;
    pincode?: string;
    category?: string;
  }): Promise<{ data: HealthcareFacility[]; fromBackend: boolean }> {
    const params = new URLSearchParams();
    if (filters?.district) params.set('district', filters.district);
    if (filters?.city) params.set('city', filters.city);
    if (filters?.pincode) params.set('pincode', filters.pincode);
    if (filters?.category) params.set('category', filters.category);
    return fetchWithFallback(`/facilities?${params.toString()}`, undefined, () => {
      return HEALTHCARE_FACILITIES.filter((f) => {
        if (filters?.district && filters.district !== 'All' && f.district.toLowerCase() !== filters.district.toLowerCase()) {
          return false;
        }
        if (filters?.category && filters.category !== 'All' && f.category !== filters.category) {
          return false;
        }
        if (filters?.pincode && !f.pincode.includes(filters.pincode.trim())) {
          return false;
        }
        if (
          filters?.city &&
          !f.city.toLowerCase().includes(filters.city.trim().toLowerCase()) &&
          !f.name.toLowerCase().includes(filters.city.trim().toLowerCase())
        ) {
          return false;
        }
        return true;
      });
    });
  },

  async sendChatMessage(message: string): Promise<{ data: ChatMessage; fromBackend: boolean }> {
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date().toISOString(),
    };
    localChatHistory = [...localChatHistory, userMsg];

    const result = await fetchWithFallback<ChatMessage>(
      '/chat',
      {
        method: 'POST',
        body: JSON.stringify({ message }),
      },
      () => generateLocalGroundedChatResponse(message)
    );

    localChatHistory = [...localChatHistory, result.data];
    return result;
  },

  async getChatHistory(): Promise<{ data: ChatMessage[]; fromBackend: boolean }> {
    return fetchWithFallback('/chat/history', undefined, () => localChatHistory);
  },

  async getDocuments(): Promise<{ data: KnowledgeDocument[]; fromBackend: boolean }> {
    return fetchWithFallback('/documents', undefined, () => localKbDocs);
  },

  async uploadDocument(doc: Omit<KnowledgeDocument, 'id' | 'status' | 'pipelineStage' | 'chunkCount'>): Promise<KnowledgeDocument> {
    const newDoc: KnowledgeDocument = {
      ...doc,
      id: `doc-${Date.now()}`,
      status: 'Pending Review',
      pipelineStage: 6,
      chunkCount: Math.max(8, Math.floor(doc.title.length / 2)),
    };
    try {
      const res = await fetch(`${API_BASE}/documents/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(doc),
      });
      if (res.ok) {
        return (await res.json()) as KnowledgeDocument;
      }
    } catch {
      // Fallback to local state update
    }
    localKbDocs = [newDoc, ...localKbDocs];
    return newDoc;
  },

  async approveDocument(docId: string): Promise<KnowledgeDocument[]> {
    await fetchWithFallback(
      `/documents/${docId}/approve`,
      { method: 'POST' },
      () => ({ approved: true })
    );
    localKbDocs = localKbDocs.map((d) =>
      d.id === docId ? { ...d, status: 'Approved', pipelineStage: 7, lastVerifiedDate: '2026-12-14' } : d
    );
    return localKbDocs;
  },

  async reindexDocument(docId: string): Promise<KnowledgeDocument[]> {
    await fetchWithFallback(
      `/documents/${docId}/reindex`,
      { method: 'POST' },
      () => ({ reindexed: true })
    );
    localKbDocs = localKbDocs.map((d) =>
      d.id === docId ? { ...d, lastVerifiedDate: '2026-12-14', pipelineStage: 7 } : d
    );
    return localKbDocs;
  },

  async sendChatFeedback(msgId: string, feedback: 'up' | 'down' | null): Promise<void> {
    await fetchWithFallback(
      `/chat/${msgId}/feedback`,
      {
        method: 'POST',
        body: JSON.stringify({ feedback }),
      },
      () => ({ updated: true })
    );
  },

  async getReports(): Promise<{ data: ReportItem[]; fromBackend: boolean }> {
    return fetchWithFallback('/reports', undefined, () => REPORTS_DATA);
  },
};

export function downloadAsCsv(filename: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csvLines = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = row[h] ?? '';
          const str = String(val).replace(/"/g, '""');
          return `"${str}"`;
        })
        .join(',')
    ),
  ];
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
