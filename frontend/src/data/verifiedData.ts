import nfhsRaw from './nfhs_tn_verified.json';
import {
  AwarenessCardItem,
  DistrictRecord,
  GovernmentScheme,
  HealthcareFacility,
  HealthTopic,
  KnowledgeDocument,
  PreventiveReminder,
  ReportItem,
  StateIndicator,
} from '../types';

export const NFHS_METADATA = nfhsRaw.metadata;
export const STATE_INDICATORS: StateIndicator[] = nfhsRaw.state_indicators as StateIndicator[];
export const DISTRICTS: DistrictRecord[] = nfhsRaw.districts as DistrictRecord[];

export const AWARENESS_CARDS: AwarenessCardItem[] = [
  {
    id: 'aw-anaemia',
    topicSlug: 'anaemia',
    title: 'Anaemia Awareness',
    summary:
      'In NFHS-5 (2019–21), 53.4% of women aged 15–49 in Tamil Nadu were anaemic (<12.0 g/dl non-pregnant; <11.0 g/dl pregnant). Early screening and iron-folic acid intake help prevent fatigue and pregnancy complications.',
    keyFact: 'State prevalence: 53.4% (NFHS-5); highest district rate: 66.1% in Perambalur.',
    source: 'NFHS-5 Tamil Nadu State & District Compendium (MoHFW / IIPS)',
    theme: 'pink',
  },
  {
    id: 'aw-menstrual',
    topicSlug: 'menstrual-health',
    title: 'Menstrual Health Awareness',
    summary:
      '97.7% of young women aged 15–24 in Tamil Nadu use hygienic methods of menstrual protection (NFHS-6, 2023–24). Understanding cycle regularity, hygiene, and warning signs supports timely care.',
    keyFact: 'NFHS-6 State rate: 97.7% (Urban 98.2%, Rural 97.4%).',
    source: 'NFHS-6 Tamil Nadu Key Indicators (2023–24) & NHM Menstrual Hygiene Guidelines',
    theme: 'lavender',
  },
  {
    id: 'aw-screening',
    topicSlug: 'cervical-cancer',
    title: 'Preventive Health Screening',
    summary:
      'While maternal care uptake is high in Tamil Nadu (99.7% institutional births in NFHS-6), preventive cancer screening remains low: only 9.8% of women aged 30–49 had ever undergone cervical screening and 5.6% breast examination in NFHS-5.',
    keyFact: 'Screening gap: 9.8% cervical & 5.6% breast screening (NFHS-5, ages 30–49).',
    source: 'NFHS-5 Tamil Nadu Fact Sheet & NP-NCD Screening Framework (MoHFW)',
    theme: 'mint',
  },
];

export const HEALTH_TOPICS: HealthTopic[] = [
  {
    slug: 'menstrual-health',
    title: 'Menstrual Health',
    subtitle: 'Cycle literacy, hygienic practices, and identifying abnormal bleeding patterns',
    category: 'Menstrual Health',
    theme: 'pink',
    tnContext:
      'According to NFHS-6 (2023–24), 97.7% of women aged 15–24 in Tamil Nadu use hygienic methods of menstrual protection (locally prepared napkins, sanitary napkins, tampons, or menstrual cups).',
    introduction:
      'Menstruation is a normal biological process. Tracking cycle length (typically 21–35 days in adults), flow duration, and associated symptoms helps women recognise early signs of hormonal imbalance, anaemia, or gynaecological conditions.',
    commonSymptoms: [
      'Typical menstrual bleeding lasting 3–7 days',
      'Mild lower abdominal cramping during the first 1–2 days',
      'Warning signs: soaking through a pad/tampon every 1–2 hours, cycles shorter than 21 days or longer than 35 days, or severe pain disrupting daily activities',
    ],
    preventiveCare: [
      'Change sanitary pads every 4–6 hours (or clean menstrual cups as directed) to prevent reproductive tract infections',
      'Wash hands with soap before and after changing menstrual products',
      'Maintain a simple cycle log to track regularity and flow intensity',
      'Ensure iron-rich nutrition to offset monthly menstrual blood loss',
    ],
    whenToSeekCare: [
      'Bleeding lasting longer than 7 days or passing large clots frequently',
      'Absence of periods for 3 or more months (excluding pregnancy)',
      'Severe pelvic pain, fever, foul-smelling discharge, or dizziness/shortness of breath',
    ],
    faqs: [
      {
        q: 'Are menstrual cups safe to use?',
        a: 'Yes, medical-grade silicone menstrual cups are included among hygienic methods in NFHS surveys when washed and sterilised properly between cycles.',
      },
      {
        q: 'When is irregular menstruation considered a concern?',
        a: 'Occasional variation can occur in the first 1–2 years after menarche, but persistent cycles outside 21–35 days warrant consultation with a healthcare provider.',
      },
    ],
    references: [
      {
        title: 'Menstrual Hygiene Scheme (MHS) & Guidelines',
        organization: 'National Health Mission (NHM), MoHFW',
        url: 'https://nhm.gov.in',
      },
      {
        title: 'NFHS-6 Tamil Nadu Key Indicators (Indicator 94)',
        organization: 'MoHFW & IIPS',
        url: 'https://rchiips.org/nfhs/',
      },
    ],
  },
  {
    slug: 'maternal-health',
    title: 'Pregnancy & Maternal Health',
    subtitle: 'Antenatal check-ups, IFA supplementation, safe delivery, and postnatal care',
    category: 'Maternal Health',
    theme: 'mint',
    tnContext:
      'In Tamil Nadu (NFHS-6, 2023–24), 99.7% of births were institutional, 87.6% of mothers had at least 4 antenatal care (ANC) visits, and 82.1% consumed iron-folic acid for 100+ days. Caesarean deliveries accounted for 46.9% of births.',
    introduction:
      'Comprehensive maternal care spans early first-trimester registration, regular antenatal check-ups, nutritional supplementation, skilled birth attendance, and postnatal follow-up for both mother and newborn.',
    commonSymptoms: [
      'Routine pregnancy changes: mild morning nausea, fatigue, gradual weight gain',
      'Urgent danger signs during pregnancy: severe headache, blurred vision, high blood pressure, vaginal bleeding, reduced fetal movement, or swelling of face/hands',
    ],
    preventiveCare: [
      'Register pregnancy early in the first trimester and obtain a Mother and Child Protection (MCP) card (PICME registration in Tamil Nadu)',
      'Complete at least 4 scheduled antenatal check-ups including blood pressure, haemoglobin, and blood sugar screening',
      'Take prescribed Iron and Folic Acid (IFA) and calcium supplements consistently',
      'Attend postnatal check-ups within 48 hours of delivery and at 6 weeks postpartum',
    ],
    whenToSeekCare: [
      'Any vaginal bleeding or leaking of fluid during pregnancy',
      'Severe headache, visual disturbances, convulsions, or high fever',
      'Postpartum heavy bleeding, foul-smelling discharge, or severe calf pain',
    ],
    faqs: [
      {
        q: 'Why are 100–180 days of IFA tablets recommended during pregnancy?',
        a: 'Pregnant women have increased iron demand; consistent IFA intake reduces maternal anaemia and lowers risks of preterm birth and low birth weight.',
      },
      {
        q: 'What is PICME in Tamil Nadu?',
        a: 'Pregnancy and Infant Cohort Monitoring and Evaluation (PICME) tracks maternal and child health services across Tamil Nadu public health facilities.',
      },
    ],
    references: [
      {
        title: 'Surakshit Matritva Aashwasan (SUMAN) & PMSMA Guidelines',
        organization: 'Ministry of Health & Family Welfare, India',
        url: 'https://pmsma.mohfw.gov.in',
      },
      {
        title: 'WHO Recommendations on Antenatal Care for a Positive Pregnancy Experience',
        organization: 'World Health Organization',
        url: 'https://www.who.int',
      },
    ],
  },
  {
    slug: 'reproductive-health',
    title: 'Reproductive Health',
    subtitle: 'Family planning choices, reproductive infections, and informed care',
    category: 'Reproductive Health',
    theme: 'lavender',
    tnContext:
      'In NFHS-6 (2023–24), 68.5% of currently married women in Tamil Nadu used a family planning method, while total unmet need decreased from 10.1% (NFHS-4) to 6.4% (NFHS-6).',
    introduction:
      'Reproductive health encompasses safe family planning, prevention and treatment of reproductive tract infections (RTIs/STIs), and access to respectful counselling across every life stage.',
    commonSymptoms: [
      'Unusual vaginal discharge with odour, itching, or burning',
      'Pelvic or lower abdominal discomfort unrelated to normal menstruation',
      'Pain during urination or abnormal intermenstrual bleeding',
    ],
    preventiveCare: [
      'Discuss spacing and modern contraceptive options (IUD/PPIUD, pills, condoms, injectables) with trained health staff',
      'Maintain genital hygiene and avoid unprescribed douches or harsh soaps',
      'Seek partner-inclusive counselling for RTIs/STIs when symptoms occur',
    ],
    whenToSeekCare: [
      'Persistent abnormal discharge, pelvic pain, or fever',
      'Missed period with severe one-sided abdominal pain (requires urgent ruling out of ectopic pregnancy)',
      'Side effects after starting a contraceptive method',
    ],
    faqs: [
      {
        q: 'Are spacing methods available free at Tamil Nadu government hospitals?',
        a: 'Yes, public health facilities including PHCs and Government Hospitals provide family planning counselling and spacing methods free of cost.',
      },
    ],
    references: [
      {
        title: 'Family Planning Division Clinical Reference Manual',
        organization: 'MoHFW, Government of India',
        url: 'https://nhm.gov.in',
      },
    ],
  },
  {
    slug: 'pcos',
    title: 'PCOS Awareness',
    subtitle: 'Understanding Polycystic Ovary Syndrome, hormonal balance, and metabolic care',
    category: 'PCOS Awareness',
    theme: 'pink',
    introduction:
      'Polycystic Ovary Syndrome (PCOS) is a common endocrine and metabolic condition affecting women of reproductive age. Early lifestyle management and medical evaluation help regulate cycles and reduce long-term diabetes and cardiovascular risks.',
    commonSymptoms: [
      'Irregular, infrequent, or prolonged menstrual periods',
      'Excess facial or body hair (hirsutism), persistent acne, or scalp hair thinning',
      'Difficulty maintaining weight or darkening of skin folds (acanthosis nigricans)',
    ],
    preventiveCare: [
      'Focus on balanced meals rich in fibre, pulses, vegetables, and whole grains while limiting refined sugars',
      'Engage in regular physical activity (at least 150 minutes of moderate exercise per week)',
      'Monitor blood glucose and blood pressure periodically, as PCOS is linked to insulin resistance',
    ],
    whenToSeekCare: [
      'Cycles consistently longer than 35 days or fewer than 8 periods per year',
      'Rapid onset of excess hair growth, severe acne, or difficulty conceiving',
      'Excessive thirst, frequent urination, or unexplained weight changes',
    ],
    faqs: [
      {
        q: 'Can PCOS be diagnosed by ultrasound alone?',
        a: 'No. Clinical diagnosis by a qualified doctor typically considers menstrual history, androgen signs or blood tests, and ultrasound findings together.',
      },
    ],
    references: [
      {
        title: 'International Evidence-based Guideline for the Assessment and Management of PCOS',
        organization: 'WHO / Monash / ICMR',
        url: 'https://www.who.int',
      },
    ],
  },
  {
    slug: 'anaemia',
    title: 'Anaemia Awareness',
    subtitle: 'Recognising iron deficiency, haemoglobin thresholds, and nutrition strategies',
    category: 'Anaemia Awareness',
    theme: 'pink',
    tnContext:
      'NFHS-5 (2019–21) reports 53.4% anaemia among all women aged 15–49 in Tamil Nadu (51.3% urban, 55.3% rural) and 48.3% among pregnant women. District prevalence ranges from 41.2% in Theni to 66.1% in Perambalur.',
    introduction:
      'Anaemia occurs when haemoglobin levels fall below normal thresholds (<12.0 g/dl in non-pregnant women, <11.0 g/dl in pregnant women), reducing oxygen delivery to tissues. Iron deficiency is the most common cause, often compounded by folate or vitamin B12 deficiency.',
    commonSymptoms: [
      'Persistent fatigue, weakness, and reduced work stamina',
      'Paleness of inner eyelids, palms, or nail beds',
      'Dizziness, shortness of breath on exertion, or rapid heartbeat',
    ],
    preventiveCare: [
      'Consume iron-rich foods: drumstick leaves (murungai keerai), spinach, dates, black sesame, ragi, lentils, and eggs/lean meats if consumed',
      'Pair plant-based iron with Vitamin C sources (amla, lemon, guava) to boost absorption; avoid tea/coffee immediately around iron-rich meals',
      'Participate in Weekly Iron and Folic Acid Supplementation (WIFS) for adolescents and Anaemia Mukt Bharat screening at PHCs',
    ],
    whenToSeekCare: [
      'Severe breathlessness, chest pain, fainting, or extreme paleness',
      'Anaemia during pregnancy or heavy menstrual bleeding',
      'Fatigue that persists despite dietary improvements (requires haemoglobin testing)',
    ],
    faqs: [
      {
        q: 'Should I take iron tablets without testing?',
        a: 'A simple haemoglobin test at a PHC or clinic confirms anaemia severity so a doctor can prescribe the appropriate dose and rule out other causes like B12 deficiency or thalassemia trait.',
      },
    ],
    references: [
      {
        title: 'Anaemia Mukt Bharat Operational Guidelines',
        organization: 'Ministry of Health & Family Welfare, India',
        url: 'https://anemiamuktbharat.info',
      },
      {
        title: 'NFHS-5 Tamil Nadu State & District Fact Sheets',
        organization: 'MoHFW & IIPS',
        url: 'https://rchiips.org/nfhs/',
      },
    ],
  },
  {
    slug: 'breast-cancer',
    title: 'Breast Cancer Awareness',
    subtitle: 'Breast self-awareness, clinical breast examination, and early detection',
    category: 'Breast Cancer Awareness',
    theme: 'lavender',
    tnContext:
      'In NFHS-5 (2019–21), only 5.6% of women aged 30–49 in Tamil Nadu reported ever undergoing a clinical breast examination (ranging from 0.4% in Krishnagiri to 14.6% in Salem).',
    introduction:
      'Early detection of breast abnormalities dramatically improves treatment outcomes. Under India’s National Programme for Prevention and Control of Non-Communicable Diseases (NP-NCD), Clinical Breast Examination (CBE) is recommended for women aged 30 and above.',
    commonSymptoms: [
      'A new, painless lump or thickening in the breast or underarm area',
      'Changes in breast skin texture (dimpling/orange-peel appearance) or nipple retraction',
      'Unusual nipple discharge (especially bloody) or persistent localised breast pain',
    ],
    preventiveCare: [
      'Practise breast self-awareness to notice any new changes early',
      'Undergo regular Clinical Breast Examination (CBE) starting at age 30 at government screening clinics / Makkalai Thedi Maruthuvam hubs',
      'Maintain healthy body weight and regular physical activity',
    ],
    whenToSeekCare: [
      'Any persistent breast lump or axillary swelling lasting beyond one menstrual cycle',
      'Skin dimpling, redness, ulceration, or spontaneous bloody nipple discharge',
    ],
    faqs: [
      {
        q: 'Are all breast lumps cancerous?',
        a: 'No, many breast lumps are benign (such as cysts or fibroadenomas), but every new lump should be evaluated by a clinician.',
      },
    ],
    references: [
      {
        title: 'Operational Guidelines for Screening of Common Cancers (NP-NCD)',
        organization: 'MoHFW, Government of India',
        url: 'https://mohfw.gov.in',
      },
    ],
  },
  {
    slug: 'cervical-cancer',
    title: 'Cervical Cancer Awareness',
    subtitle: 'VIA/Pap screening, HPV prevention, and closing Tamil Nadu’s screening gap',
    category: 'Cervical Cancer Awareness',
    theme: 'mint',
    tnContext:
      'NFHS-5 shows only 9.8% of women aged 30–49 in Tamil Nadu have ever undergone cervical cancer screening, despite free VIA screening availability at public facilities.',
    introduction:
      'Cervical cancer is one of the most preventable cancers through regular screening (Visual Inspection with Acetic Acid — VIA, Pap smear, or HPV DNA testing) and HPV vaccination. Screening detects precancerous changes years before invasive disease develops.',
    commonSymptoms: [
      'Early precancerous changes usually have NO symptoms — which is why routine screening is vital',
      'Later warning signs: post-coital bleeding, bleeding between periods, postmenopausal bleeding, or persistent foul-smelling discharge',
    ],
    preventiveCare: [
      'Women aged 30–65 should undergo cervical screening every 3–5 years (VIA at PHCs/GHs or Pap/HPV test per clinician guidance)',
      'Discuss HPV vaccination for eligible adolescents with a paediatrician or gynaecologist',
      'Avoid tobacco exposure, which increases cervical cancer risk',
    ],
    whenToSeekCare: [
      'Any vaginal bleeding after menopause or after intercourse',
      'Persistent pelvic pain or abnormal watery/blood-tinged discharge',
    ],
    faqs: [
      {
        q: 'What is VIA screening available in Tamil Nadu government hospitals?',
        a: 'Visual Inspection with Acetic Acid (VIA) is a quick, painless, low-cost screening method offered at Primary Health Centres and District Hospitals for women aged 30+.',
      },
    ],
    references: [
      {
        title: 'WHO Global Strategy to Accelerate the Elimination of Cervical Cancer',
        organization: 'World Health Organization',
        url: 'https://www.who.int',
      },
    ],
  },
  {
    slug: 'menopause',
    title: 'Menopause & Midlife Wellness',
    subtitle: 'Perimenopause transitions, bone health, and cardiometabolic screening',
    category: 'Menopause',
    theme: 'sky',
    tnContext:
      'In NFHS-6 (2023–24), 25.2% of women in Tamil Nadu had elevated blood sugar (>140 mg/dl or on medicine) and 24.2% had elevated blood pressure — making midlife NCD screening critical.',
    introduction:
      'Menopause marks 12 consecutive months without menstruation (typically between ages 45 and 55). Hormonal shifts during perimenopause and postmenopause affect bone density, cardiovascular health, sleep, and mood.',
    commonSymptoms: [
      'Irregular periods during perimenopause, hot flashes, and night sweats',
      'Sleep disturbances, mood changes, or vaginal dryness',
      'Gradual loss of bone mineral density increasing osteoporosis risk',
    ],
    preventiveCare: [
      'Schedule annual blood pressure, blood glucose, and lipid screening',
      'Include calcium-rich foods (ragi, milk/curd, sesame, greens) and safe sunlight exposure for Vitamin D',
      'Engage in weight-bearing and resistance exercises to protect bone and muscle strength',
    ],
    whenToSeekCare: [
      'Any vaginal bleeding occurring after 12 months of menopause (always requires prompt medical evaluation)',
      'Severe hot flashes, depressive symptoms, or bone fractures from minor falls',
    ],
    faqs: [
      {
        q: 'Is bleeding after menopause normal?',
        a: 'No. Postmenopausal bleeding must always be evaluated promptly by a gynaecologist to rule out endometrial or cervical conditions.',
      },
    ],
    references: [
      {
        title: 'Menopause Clinical Fact Sheet',
        organization: 'World Health Organization (WHO)',
        url: 'https://www.who.int',
      },
    ],
  },
  {
    slug: 'mental-health',
    title: 'Mental Health & Emotional Wellbeing',
    subtitle: 'Perinatal mental health, stress resilience, and confidential support helplines',
    category: 'Mental Health',
    theme: 'lavender',
    tnContext:
      'NFHS-6 (2023–24) shows spousal violence declined from 38.1% (NFHS-5) to 28.5% in Tamil Nadu, yet psychosocial stress and postpartum mood disorders remain critical areas for compassionate support.',
    introduction:
      'Women face distinct mental health pressures across adolescence, pregnancy, postpartum recovery, caregiving, and midlife transitions. Seeking psychological support is a vital part of healthcare.',
    commonSymptoms: [
      'Persistent sadness, hopelessness, or loss of interest lasting more than two weeks',
      'Excessive anxiety, panic episodes, or chronic sleep disruption',
      'Postpartum depression symptoms: overwhelming tearfulness, difficulty bonding, or feeling unable to cope beyond the first two weeks after childbirth',
    ],
    preventiveCare: [
      'Stay connected with trusted family, community, or peer support groups',
      'Discuss emotional changes openly during antenatal and postnatal clinic visits',
      'Use confidential national mental health tele-counselling (Tele-MANAS 14416) when overwhelmed',
    ],
    whenToSeekCare: [
      'Thoughts of self-harm or harming the baby (seek emergency care immediately)',
      'Symptoms interfering with sleep, eating, work, or childcare for 2+ weeks',
    ],
    faqs: [
      {
        q: 'Where can women in Tamil Nadu access free confidential mental health support?',
        a: 'Tele-MANAS (toll-free 14416 / 1800-891-4416) operates 24/7 in Tamil and English, alongside District Mental Health Programme (DMHP) clinics in government hospitals.',
      },
    ],
    references: [
      {
        title: 'Tele-MANAS & Perinatal Mental Health Guide',
        organization: 'MoHFW & NIMHANS',
        url: 'https://telemanas.mohfw.gov.in',
      },
    ],
  },
  {
    slug: 'nutrition',
    title: 'Women’s Nutrition & Metabolic Health',
    subtitle: 'Addressing the dual burden of anaemia, undernutrition, and rising obesity/diabetes',
    category: 'Nutrition',
    theme: 'mint',
    tnContext:
      'NFHS-6 (2023–24) reveals a dual nutrition challenge in Tamil Nadu: 12.1% of women aged 15–49 are underweight (BMI <18.5), while 44.2% are overweight or obese (BMI >=25.0), up from 40.5% in NFHS-5 and 30.9% in NFHS-4.',
    introduction:
      'Balanced nutrition across adolescence, pregnancy, lactation, and adulthood underpins energy, immunity, bone density, and protection against gestational diabetes and hypertension.',
    commonSymptoms: [
      'Micronutrient deficiencies: fatigue (iron), tingling/numbness (B12), muscle aches (Vitamin D)',
      'Metabolic warning signs: rising waist circumference, elevated fasting glucose, or elevated blood pressure',
    ],
    preventiveCare: [
      'Build balanced plates with traditional millets (ragi, kambu, thinai), pulses, seasonal vegetables, greens, and adequate protein',
      'Limit ultra-processed snacks, sugary beverages, and excess salt (<5 g/day)',
      'Monitor BMI, waist-to-hip ratio, blood pressure, and blood sugar annually after age 30',
    ],
    whenToSeekCare: [
      'Unexplained weight loss or rapid weight gain',
      'Elevated random blood sugar (>140 mg/dl) or blood pressure (>=140/90 mmHg)',
    ],
    faqs: [
      {
        q: 'Why does Tamil Nadu have both anaemia and high overweight rates?',
        a: 'Dietary patterns high in refined carbohydrates and low in iron, protein, and dietary diversity can simultaneously cause calorie excess and micronutrient deficiency.',
      },
    ],
    references: [
      {
        title: 'Dietary Guidelines for Indians (2024)',
        organization: 'ICMR - National Institute of Nutrition (NIN)',
        url: 'https://www.nin.res.in',
      },
    ],
  },
];

export const GOVERNMENT_SCHEMES: GovernmentScheme[] = [
  {
    id: 'mrmbs-tn',
    name: 'Dr. Muthulakshmi Reddy Maternity Benefit Scheme (MRMBS)',
    level: 'State (Tamil Nadu)',
    category: 'Maternal',
    description:
      'Tamil Nadu state flagship maternity assistance programme providing financial aid and nutrition kits to pregnant women from low-income households to compensate for wage loss and ensure institutional care.',
    eligibility: [
      'Pregnant women aged 19 years and above residing in Tamil Nadu',
      'Registered under PICME at a Government Primary Health Centre or Government Hospital',
      'Verify current household income/priority card criteria at local PHC or official TN Health portal',
    ],
    benefits: [
      'Direct Benefit Transfer (DBT) financial assistance released in scheduled instalments linked to antenatal registration, ANC check-ups, institutional delivery, and infant immunisation',
      'Maternal nutrition kit (Amma Maternity Nutrition Kit) distributed through government centres',
    ],
    applicationProcedure: [
      'Register pregnancy before 12 weeks at the nearest Government PHC / Urban Health Centre to obtain a PICME number',
      'Submit Aadhaar, bank passbook, and MCP card details through the Village Health Nurse (VHN) / Urban Health Nurse',
      'Track instalment status via the Tamil Nadu PICME portal',
    ],
    requiredDocuments: [
      'Mother and Child Protection (MCP) Card & PICME Registration ID',
      'Aadhaar Card',
      'Bank Account Passbook (Aadhaar-seeded for DBT)',
      'Ration Card / Income eligibility proof as applicable',
    ],
    officialLink: 'https://picme.tn.gov.in',
    sourceVerificationDate: '2026-12-14',
    isDemoNote: 'Verify latest instalment amounts and income criteria directly on picme.tn.gov.in before submission.',
  },
  {
    id: 'pmmvy',
    name: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
    level: 'Central (India)',
    category: 'Maternal',
    description:
      'Centrally sponsored maternity benefit scheme supporting pregnant and lactating mothers for improved health-seeking behaviour and nutrition.',
    eligibility: [
      'Pregnant and lactating women from socially and economically disadvantaged categories as notified by Ministry of Women & Child Development',
      'Applicable for first live birth (and second child if girl child under PMMVY 2.0 guidelines)',
    ],
    benefits: [
      'Cash incentive transferred directly to the beneficiary’s Aadhaar-linked bank/post office account upon meeting antenatal and child vaccination milestones',
    ],
    applicationProcedure: [
      'Apply through the nearest Anganwadi Centre (AWC) or approved health facility, or via the PMMVY citizen portal',
      'Link MCP card, Aadhaar, and bank details for DBT verification',
    ],
    requiredDocuments: [
      'MCP Card with registration & ANC dates',
      'Aadhaar Card of applicant',
      'Bank/Post Office passbook',
      'Eligibility category certificate (where applicable under PMMVY 2.0)',
    ],
    officialLink: 'https://pmmvy.wcd.gov.in',
    sourceVerificationDate: '2026-12-14',
  },
  {
    id: 'cmchis',
    name: 'Chief Minister’s Comprehensive Health Insurance Scheme (CMCHIS) & AB-PMJAY',
    level: 'State (Tamil Nadu)',
    category: 'Insurance',
    description:
      'Cashless tertiary healthcare insurance scheme implemented by the Government of Tamil Nadu in convergence with Ayushman Bharat PM-JAY, covering maternity complications, oncology, and major surgical procedures.',
    eligibility: [
      'Residents of Tamil Nadu enrolled on family ration cards meeting state annual income threshold or SECC/AB-PMJAY criteria',
      'Enrolment verified through Village Administrative Officer (VAO) and District Collectorate kiosks',
    ],
    benefits: [
      'Cashless hospitalisation coverage at empanelled government and private hospitals across Tamil Nadu for approved medical & surgical packages, including breast/cervical oncology and high-risk obstetrics',
    ],
    applicationProcedure: [
      'Verify ration card & income certificate at the local e-Sevai / District CMCHIS enrolment kiosk',
      'Receive biometric CMCHIS smart card and present it at empanelled hospitals via the Arogyamitra helpdesk',
    ],
    requiredDocuments: [
      'Family Smart Ration Card',
      'Income Certificate from VAO / Tahsildar (or PM-JAY eligibility letter)',
      'Aadhaar Card of family members',
    ],
    officialLink: 'https://www.cmchistn.com',
    sourceVerificationDate: '2026-12-14',
  },
  {
    id: 'jssk',
    name: 'Janani Shishu Suraksha Karyakram (JSSK)',
    level: 'Central (India)',
    category: 'Maternal',
    description:
      'Universal entitlement for all pregnant women delivering in public health institutions ensuring zero out-of-pocket expense for normal or caesarean delivery and sick newborn care.',
    eligibility: [
      'All pregnant women delivering in Government PHCs, Taluk Hospitals, District Headquarters Hospitals, and Medical College Hospitals',
    ],
    benefits: [
      'Free delivery (normal and C-section), free drugs and consumables, free essential diagnostics, free diet during hospital stay, and free referral transport (108 / 102 ambulance)',
    ],
    applicationProcedure: [
      'Automatic entitlement upon registering and delivering at any public health facility; no separate application form required',
    ],
    requiredDocuments: [
      'MCP Card / PICME Registration (recommended; emergency care is never denied)',
    ],
    officialLink: 'https://nhm.gov.in',
    sourceVerificationDate: '2026-12-14',
  },
  {
    id: 'amb-tn',
    name: 'Anaemia Mukt Bharat (AMB) & WIFS Tamil Nadu',
    level: 'Central (India)',
    category: 'Nutrition',
    description:
      'National and state-implemented strategy to reduce anaemia across adolescent girls, women of reproductive age, and pregnant women through testing, IFA supplementation, and deworming.',
    eligibility: [
      'School-going and out-of-school adolescent girls (10–19 years), women of reproductive age (20–49), and pregnant/lactating women',
    ],
    benefits: [
      'Free Weekly Iron and Folic Acid Supplementation (WIFS) tablets in schools/Anganwadis',
      'Free digital haemoglobin testing and therapeutic anaemia management at Government PHCs',
    ],
    applicationProcedure: [
      'Access via Government/aided schools, Anganwadi Centres, or nearest Government Primary Health Centre',
    ],
    requiredDocuments: [
      'No documentation required for school/AWC WIFS; MCP card or Aadhaar for PHC clinical follow-up',
    ],
    officialLink: 'https://anemiamuktbharat.info',
    sourceVerificationDate: '2026-12-14',
  },
  {
    id: 'makkalai-thedi',
    name: 'Makkalai Thedi Maruthuvam (Women’s NCD & Cancer Screening)',
    level: 'State (Tamil Nadu)',
    category: 'Adolescent & Preventive',
    description:
      'Tamil Nadu’s doorstep and community healthcare initiative delivering hypertension, diabetes, and opportunistic breast/cervical cancer screening and essential drugs directly to households.',
    eligibility: [
      'Women aged 18+ for doorstep hypertension/diabetes screening and women aged 30+ for cancer awareness & referral screening across all 38 districts of Tamil Nadu',
    ],
    benefits: [
      'Doorstep BP and blood glucose checks, monthly medication delivery, and referral to PHC/GH screening clinics for VIA cervical and CBE breast examination',
    ],
    applicationProcedure: [
      'Connect with the local Women Health Volunteer (WHV) or Urban Health Nurse during community visits or visit the nearest Health & Wellness Centre (HWC)',
    ],
    requiredDocuments: [
      'Aadhaar or local health ID for follow-up tracking at Health & Wellness Centres',
    ],
    officialLink: 'https://tnhealth.tn.gov.in',
    sourceVerificationDate: '2026-12-14',
  },
];

export const HEALTHCARE_FACILITIES: HealthcareFacility[] = [
  {
    id: 'fac-iog-chennai',
    name: 'Institute of Obstetrics & Gynaecology and Hospital for Women & Children (IOG)',
    category: 'Women & Children Specialty',
    district: 'Chennai',
    city: 'Egmore, Chennai',
    pincode: '600008',
    address: 'Pantheon Road, Egmore, Chennai, Tamil Nadu 600008',
    phone: '044-28191982',
    verifiedServices: ['High-Risk Obstetrics', 'Gynaecology', 'Cervical & Breast Cancer Screening', 'NICU', 'CMCHIS Desk'],
    officialWebsite: 'https://tnhealth.tn.gov.in',
    lat: 13.0732,
    lng: 80.2584,
    verifiedSource: 'Tamil Nadu Directorate of Medical Education (DEMO DIRECTORY)',
    isDemoListing: true,
  },
  {
    id: 'fac-rsrm-chennai',
    name: 'Government RSRM Lying-In Hospital',
    category: 'Women & Children Specialty',
    district: 'Chennai',
    city: 'Royapuram, Chennai',
    pincode: '600013',
    address: 'East Cemetery Road, Royapuram, Chennai, Tamil Nadu 600013',
    phone: '044-25951112',
    verifiedServices: ['Maternity & Delivery Care', 'Antenatal Clinics', 'Family Planning', 'JSSK Free Delivery'],
    officialWebsite: 'https://tnhealth.tn.gov.in',
    lat: 13.1126,
    lng: 80.2943,
    verifiedSource: 'Tamil Nadu Directorate of Medical Education (DEMO DIRECTORY)',
    isDemoListing: true,
  },
  {
    id: 'fac-cmch-coimbatore',
    name: 'Coimbatore Medical College Hospital (Obstetrics & Oncology Wing)',
    category: 'Government Medical College Hospital',
    district: 'Coimbatore',
    city: 'Coimbatore',
    pincode: '641018',
    address: 'Trichy Road, Gopalapuram, Coimbatore, Tamil Nadu 641018',
    phone: '0422-2301393',
    verifiedServices: ['24x7 Emergency Obstetrics', 'Gynaec Oncology Screening', 'Anaemia Clinic', 'CMCHIS & PMJAY'],
    officialWebsite: 'https://www.cmch.ac.in',
    lat: 10.9961,
    lng: 76.9701,
    verifiedSource: 'Tamil Nadu Public Health Directory (DEMO DIRECTORY)',
    isDemoListing: true,
  },
  {
    id: 'fac-grh-madurai',
    name: 'Government Rajaji Hospital (Maternal & Child Health Block)',
    category: 'Government Medical College Hospital',
    district: 'Madurai',
    city: 'Madurai',
    pincode: '625020',
    address: 'Panagal Road, Alwarpuram, Madurai, Tamil Nadu 625020',
    phone: '0452-2532535',
    verifiedServices: ['Tertiary Maternity Care', 'PCOS & Endocrine Clinic', 'Cervical VIA/Colposcopy', 'Blood Bank'],
    officialWebsite: 'https://www.mdmc.ac.in',
    lat: 9.9277,
    lng: 78.1337,
    verifiedSource: 'Tamil Nadu Public Health Directory (DEMO DIRECTORY)',
    isDemoListing: true,
  },
  {
    id: 'fac-tmch-thanjavur',
    name: 'Thanjavur Medical College Hospital (Women’s Wing)',
    category: 'Government Medical College Hospital',
    district: 'Thanjavur',
    city: 'Thanjavur',
    pincode: '613004',
    address: 'Medical College Road, Thanjavur, Tamil Nadu 613004',
    phone: '04362-240851',
    verifiedServices: ['Maternal ICU', 'Antenatal & Postnatal Care', 'NCD & Diabetes Screening', 'JSSK'],
    lat: 10.7528,
    lng: 79.1076,
    verifiedSource: 'Tamil Nadu Public Health Directory (DEMO DIRECTORY)',
    isDemoListing: true,
  },
  {
    id: 'fac-trichy-mgmgh',
    name: 'Mahatma Gandhi Memorial Government Hospital (KAPV Medical College)',
    category: 'Government Medical College Hospital',
    district: 'Tiruchirappalli',
    city: 'Tiruchirappalli',
    pincode: '620017',
    address: 'Puthur High Road, Tennur, Tiruchirappalli, Tamil Nadu 620017',
    phone: '0431-2771412',
    verifiedServices: ['Obstetrics & Gynaecology', 'Anaemia Management', 'Preventive Cancer Screening', 'One Stop Centre'],
    lat: 10.8131,
    lng: 78.6789,
    verifiedSource: 'Tamil Nadu Public Health Directory (DEMO DIRECTORY)',
    isDemoListing: true,
  },
  {
    id: 'fac-salem-gmkmch',
    name: 'Government Mohan Kumaramangalam Medical College Hospital',
    category: 'Government Medical College Hospital',
    district: 'Salem',
    city: 'Salem',
    pincode: '636001',
    address: 'Fort Main Road, Salem, Tamil Nadu 636001',
    phone: '0427-2210615',
    verifiedServices: ['24x7 Labour Ward', 'Breast & Cervical Screening', 'Mental Health / DMHP Clinic', 'CMCHIS'],
    lat: 11.6531,
    lng: 78.1526,
    verifiedSource: 'Tamil Nadu Public Health Directory (DEMO DIRECTORY)',
    isDemoListing: true,
  },
  {
    id: 'fac-tirunelveli-tvmch',
    name: 'Tirunelveli Medical College Hospital (OBG & Maternal Centre)',
    category: 'Government Medical College Hospital',
    district: 'Tirunelveli',
    city: 'High Ground, Tirunelveli',
    pincode: '627011',
    address: 'High Ground, Palayamkottai, Tirunelveli, Tamil Nadu 627011',
    phone: '0462-2572733',
    verifiedServices: ['High-Risk Pregnancy Care', 'SNCU', 'Family Planning', 'NCD Screening'],
    lat: 8.7124,
    lng: 77.7523,
    verifiedSource: 'Tamil Nadu Public Health Directory (DEMO DIRECTORY)',
    isDemoListing: true,
  },
  {
    id: 'fac-ariyalur-dhh',
    name: 'Government District Headquarters Hospital, Ariyalur',
    category: 'District Headquarters Hospital',
    district: 'Ariyalur',
    city: 'Ariyalur',
    pincode: '621704',
    address: 'Hospital Road, Ariyalur, Tamil Nadu 621704',
    phone: '04329-222233',
    verifiedServices: ['Maternity Ward', 'IFA & Anaemia Testing', 'VIA Screening', 'JSSK Free Care'],
    lat: 11.1394,
    lng: 79.0764,
    verifiedSource: 'Tamil Nadu Public Health Directory (DEMO DIRECTORY)',
    isDemoListing: true,
  },
  {
    id: 'fac-nilgiris-dhh',
    name: 'Government District Headquarters Hospital, Udhagamandalam (Ooty)',
    category: 'District Headquarters Hospital',
    district: 'The Nilgiris',
    city: 'Udhagamandalam',
    pincode: '643001',
    address: 'Hospital Road, Udhagamandalam, The Nilgiris, Tamil Nadu 643001',
    phone: '0423-2442212',
    verifiedServices: ['Antenatal Clinic', 'Hypertension & Diabetes Care', 'Cancer Screening', 'Emergency Obstetrics'],
    lat: 11.4102,
    lng: 76.6950,
    verifiedSource: 'Tamil Nadu Public Health Directory (DEMO DIRECTORY)',
    isDemoListing: true,
  },
  {
    id: 'fac-perambalur-dhh',
    name: 'Government District Headquarters Hospital, Perambalur',
    category: 'District Headquarters Hospital',
    district: 'Perambalur',
    city: 'Perambalur',
    pincode: '621212',
    address: 'Four Road Junction, Perambalur, Tamil Nadu 621212',
    phone: '04328-277100',
    verifiedServices: ['Maternal & Newborn Care', 'Anaemia Mukt Bharat Clinic', 'Breast & Cervical Screening'],
    lat: 11.2342,
    lng: 78.8810,
    verifiedSource: 'Tamil Nadu Public Health Directory (DEMO DIRECTORY)',
    isDemoListing: true,
  },
  {
    id: 'fac-erode-phc',
    name: 'Erode District Headquarters & Urban Health Wellness Centre',
    category: 'Primary Health Centre (PHC)',
    district: 'Erode',
    city: 'Erode',
    pincode: '638001',
    address: 'EVN Road, Erode, Tamil Nadu 638001',
    phone: '0424-2258011',
    verifiedServices: ['PICME Registration', 'Immunisation', 'IFA Tablets', 'Makkalai Thedi Maruthuvam'],
    lat: 11.3410,
    lng: 77.7172,
    verifiedSource: 'Tamil Nadu Public Health Directory (DEMO DIRECTORY)',
    isDemoListing: true,
  },
];

export const REPORTS_DATA: ReportItem[] = [
  {
    id: 'rep-nfhs6-tn',
    name: 'NFHS-6 Tamil Nadu Key Indicators (2023–24)',
    coverage: 'State-level (Urban, Rural, Total)',
    dataSource: 'MoHFW & IIPS (NFHS-6)',
    publicationYear: 2024,
    lastUpdated: '2026-12-14',
    verificationStatus: 'Verified',
    limitations: '3-page state summary sheet; district-disaggregated fact sheets and anaemia/cancer indicators pending full release.',
    downloadFormat: 'PDF',
    connected: true,
  },
  {
    id: 'rep-nfhs5-tn-dist',
    name: 'NFHS-5 Tamil Nadu State & 32-District Compendium (2019–21)',
    coverage: 'State & 32 NFHS-5 Districts',
    dataSource: 'MoHFW & IIPS (NFHS-5)',
    publicationYear: 2021,
    lastUpdated: '2026-12-14',
    verificationStatus: 'Verified',
    limitations: '6 newer TN districts (Chengalpattu, Kallakurichi, Mayiladuthurai, Ranipet, Tenkasi, Tirupattur) reported under parent districts; small-sample cells marked as <25 unweighted cases.',
    downloadFormat: 'PDF',
    connected: true,
  },
  {
    id: 'rep-tn-schemes',
    name: 'Tamil Nadu & Central Women’s Healthcare Schemes Registry',
    coverage: 'All 38 Tamil Nadu Districts',
    dataSource: 'TN Health / PICME / MoHFW / WCD',
    publicationYear: 2026,
    lastUpdated: '2026-12-14',
    verificationStatus: 'Verified',
    limitations: 'Benefit amounts may be revised by government G.O.s; confirm exact current slab at official portal.',
    downloadFormat: 'CSV',
    connected: true,
  },
  {
    id: 'rep-tn-facilities',
    name: 'Tamil Nadu Healthcare Facility Directory (Public Maternal & Screening Hubs)',
    coverage: 'Selected Districts (Demo Directory)',
    dataSource: 'Government Directory (Pending Live HFR Sync)',
    publicationYear: 2026,
    lastUpdated: '2026-12-14',
    verificationStatus: 'Source Verification Pending',
    limitations: 'Representative directory of major government hospitals; awaiting live ABDM Health Facility Registry (HFR) API feed for all PHCs.',
    downloadFormat: 'CSV',
    connected: true,
  },
];

export const INITIAL_KB_DOCUMENTS: KnowledgeDocument[] = [
  {
    id: 'doc-nfhs6-tn',
    title: 'NFHS-6 Key Indicators – Tamil Nadu (2023–24)',
    filename: 'NFHS 6 - Key Indicators - TN.pdf',
    category: 'Epidemiological Data',
    fileType: 'PDF',
    source: 'Ministry of Health & Family Welfare (MoHFW) / IIPS',
    publicationDate: '2024-06-01',
    lastVerifiedDate: '2026-12-14',
    status: 'Approved',
    pipelineStage: 7,
    chunkCount: 28,
    uploadedBy: 'System Ingestion',
  },
  {
    id: 'doc-nfhs5-tn-all',
    title: 'NFHS-5 Compendium of Fact Sheets – Tamil Nadu & 32 Districts (2019–21)',
    filename: 'NFHS 2019-21 - Tamil_Nadu + all districts.pdf',
    category: 'District Health Statistics',
    fileType: 'PDF',
    source: 'IIPS Mumbai & MoHFW',
    publicationDate: '2021-11-24',
    lastVerifiedDate: '2026-12-14',
    status: 'Approved',
    pipelineStage: 7,
    chunkCount: 384,
    uploadedBy: 'System Ingestion',
  },
  {
    id: 'doc-amb-guidelines',
    title: 'Anaemia Mukt Bharat Operational & Clinical Guidance',
    filename: 'AMB_Guidelines_MoHFW_Reference.pdf',
    category: 'Anaemia & Nutrition',
    fileType: 'PDF',
    source: 'MoHFW National Health Mission',
    publicationDate: '2023-03-15',
    lastVerifiedDate: '2026-12-14',
    status: 'Approved',
    pipelineStage: 7,
    chunkCount: 64,
    uploadedBy: 'Dr. Kavitha S.',
  },
  {
    id: 'doc-npncd-screening',
    title: 'NP-NCD Operational Guidelines for Breast & Cervical Cancer Screening',
    filename: 'NP_NCD_Women_Screening.pdf',
    category: 'Preventive Screening',
    fileType: 'PDF',
    source: 'Directorate General of Health Services, MoHFW',
    publicationDate: '2023-08-10',
    lastVerifiedDate: '2026-12-14',
    status: 'Approved',
    pipelineStage: 7,
    chunkCount: 52,
    uploadedBy: 'Dr. Kavitha S.',
  },
  {
    id: 'doc-tn-schemes-csv',
    title: 'Tamil Nadu Women’s Welfare & Health Schemes Matrix (2026)',
    filename: 'TN_Womens_Health_Schemes_2026.csv',
    category: 'Government Schemes',
    fileType: 'CSV',
    source: 'TN Health & Family Welfare Dept',
    publicationDate: '2026-01-20',
    lastVerifiedDate: '2026-12-14',
    status: 'Pending Review',
    pipelineStage: 6,
    chunkCount: 18,
    uploadedBy: 'Admin Coordinator',
  },
];

export const INITIAL_REMINDERS: PreventiveReminder[] = [
  {
    id: 'rem-hb',
    title: 'Haemoglobin & Anaemia Awareness Check',
    category: 'Anaemia Awareness',
    frequency: 'Every 6 months (general wellness awareness)',
    notes: 'Discuss routine haemoglobin screening during clinic visits, especially if experiencing fatigue.',
    nextDate: '2027-01-15',
    enabled: true,
  },
  {
    id: 'rem-bp-sugar',
    title: 'Annual Blood Pressure & Blood Sugar Check',
    category: 'NCD Prevention',
    frequency: 'Yearly (adults 30+ or per clinician advice)',
    notes: 'Aligns with NP-NCD and Makkalai Thedi Maruthuvam community screening.',
    nextDate: '2027-02-01',
    enabled: true,
  },
  {
    id: 'rem-cancer-consult',
    title: 'Discuss Preventive Cervical & Breast Screening with Doctor',
    category: 'Preventive Screening',
    frequency: 'Periodic consultation reminder (women 30+)',
    notes: 'Ask your gynaecologist or PHC doctor about VIA/Pap and Clinical Breast Examination intervals.',
    nextDate: '2027-03-10',
    enabled: false,
  },
];
