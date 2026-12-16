import type { Exam, SourceLink } from '../types'
import { AUTHORITIES } from './authorities'
import { DAY_MS, HOUR_MS, toIstIso } from '../lib/time'

export const SAMPLE_LABEL = 'SAMPLE DATA — NOT AN OFFICIAL EXAM NOTICE'

const pad = (n: number) => String(n).padStart(2, '0')
/** IST day (offset by `days` from now) at a given clock time. */
const atDays = (days: number, hour = 23, minute = 59) =>
  `${toIstIso(Date.now() + days * DAY_MS).slice(0, 10)}T${pad(hour)}:${pad(minute)}:00+05:30`
const dayOnly = (days: number) => toIstIso(Date.now() + days * DAY_MS).slice(0, 10)
const inHours = (h: number) => toIstIso(Date.now() + h * HOUR_MS)
const agoHours = (h: number) => toIstIso(Date.now() - h * HOUR_MS)

const samplePlaceholderLinks = (): SourceLink[] => [
  { label: 'Official notification (placeholder — sample record)', url: '', kind: 'notification', placeholder: true },
  { label: 'Official application portal (placeholder — sample record)', url: '', kind: 'portal', placeholder: true },
]

const SAMPLE_SUMMARY = {
  en: 'Illustrative record used to demonstrate the website. All values are made up. It is not a real notice.',
  ta: 'இணையதளத்தை விளக்குவதற்கான மாதிரிப் பதிவு. அனைத்து மதிப்புகளும் கற்பனையானவை. இது உண்மையான அறிவிப்பு அல்ல.',
}

const SAMPLE_DOCS = [
  'Sample: educational certificates',
  'Sample: proof of date of birth',
  'Sample: community certificate (if applicable)',
  'Sample: valid photo ID',
]
const SAMPLE_STEPS = [
  'Sample step: register on the (fictional) recruitment portal.',
  'Sample step: fill in the form and upload documents.',
  'Sample step: pay the fee (if any) and keep the receipt.',
]
const SAMPLE_DAY = [
  'Sample: carry the admit card and a valid photo ID.',
  'Sample: reach the centre before the reporting time.',
]
const SAMPLE_PHOTO = 'Sample: recent passport-size photograph and signature as per the (fictional) notice.'

/**
 * SAMPLE records. Dates are generated relative to "now" so every status
 * (open, closing soon, urgent, upcoming, closed, postponed) can be demonstrated.
 * They are fictional and flagged isSample — never presented as real.
 */
export function getSampleExams(): Exam[] {
  const base = {
    isSample: true as const,
    verification: 'sample' as const,
    summary: SAMPLE_SUMMARY,
    documents: SAMPLE_DOCS,
    photoSignature: SAMPLE_PHOTO,
    applicationProcedure: SAMPLE_STEPS,
    examDayInstructions: SAMPLE_DAY,
    syllabus: 'Sample syllabus: General Awareness, Quantitative Aptitude, Reasoning, English / Tamil.',
    admitCard: 'Sample: admit cards would be released on the (fictional) portal before the exam.',
    nationality: 'Sample: Indian citizen',
    deadlineSource: 'Sample data (fictional)',
    links: samplePlaceholderLinks(),
  }
  return [
    {
      ...base,
      id: 'sample-bank-clerk',
      name: 'SAMPLE — Bank Clerical Recruitment Exam',
      authorityId: 'sample-central',
      level: 'central',
      category: 'banking',
      department: 'Sample Banking Division',
      advertisementNo: 'SAMPLE/BANK/001',
      qualifications: ['any-degree'],
      qualificationText: 'Sample: any graduate degree',
      ageLimit: { min: 20, max: 28, note: 'Sample age limit' },
      ageRelaxation: 'Sample: relaxation rules would be listed here per the official notice.',
      fee: { general: 800, reserved: 200, note: 'Sample fee' },
      feeExemptions: 'Sample: exemption categories would be listed here.',
      applicationOpens: atDays(-10, 10, 0),
      applicationCloses: atDays(20),
      examDate: dayOnly(60),
      updatedAt: agoHours(5),
    },
    {
      ...base,
      id: 'sample-graduate-level',
      name: 'SAMPLE — Combined Graduate Level Exam',
      authorityId: 'sample-central',
      level: 'central',
      category: 'ssc',
      department: 'Sample Staff Selection Division',
      advertisementNo: 'SAMPLE/CGL/002',
      qualifications: ['any-degree'],
      qualificationText: 'Sample: any graduate degree',
      ageLimit: { min: 18, max: 32, note: 'Sample age limit' },
      fee: { general: 100, reserved: 0, note: 'Sample fee' },
      applicationOpens: atDays(-25, 10, 0),
      applicationCloses: atDays(3),
      examDate: dayOnly(45),
      updatedAt: agoHours(30),
    },
    {
      ...base,
      id: 'sample-railway-tech',
      name: 'SAMPLE — Railway Technician Recruitment',
      authorityId: 'sample-central',
      level: 'central',
      category: 'railways',
      department: 'Sample Railway Division',
      advertisementNo: 'SAMPLE/RLY/003',
      qualifications: ['10th', 'iti'],
      qualificationText: 'Sample: 10th pass with ITI',
      ageLimit: { min: 18, max: 33 },
      fee: { general: 500, reserved: 250 },
      applicationOpens: atDays(-20, 10, 0),
      applicationCloses: inHours(10),
      examDate: dayOnly(50),
      updatedAt: agoHours(2),
    },
    {
      ...base,
      id: 'sample-tn-junior-assistant',
      name: 'SAMPLE — Tamil Nadu Junior Assistant Recruitment',
      authorityId: 'sample-state',
      level: 'state',
      state: 'Tamil Nadu',
      category: 'tn-govt',
      department: 'Sample Secretariat Department',
      advertisementNo: 'SAMPLE/TN/004',
      qualifications: ['12th'],
      qualificationText: 'Sample: 12th standard pass',
      ageLimit: { min: 18, max: 30 },
      fee: { general: 100, reserved: 50 },
      applicationOpens: atDays(5, 10, 0),
      applicationCloses: atDays(35),
      examDate: dayOnly(80),
      updatedAt: agoHours(48),
    },
    {
      ...base,
      id: 'sample-police-constable',
      name: 'SAMPLE — State Police Constable Recruitment',
      authorityId: 'sample-state',
      level: 'state',
      state: 'Tamil Nadu',
      category: 'police',
      department: 'Sample Police Department',
      advertisementNo: 'SAMPLE/POL/005',
      qualifications: ['10th'],
      qualificationText: 'Sample: 10th standard pass',
      ageLimit: { min: 18, max: 26 },
      fee: { general: 250, reserved: 250 },
      applicationOpens: atDays(-40, 10, 0),
      applicationCloses: atDays(-3),
      examDate: dayOnly(25),
      updatedAt: agoHours(72),
    },
    {
      ...base,
      id: 'sample-teacher-eligibility',
      name: 'SAMPLE — Graduate Teacher Eligibility Test',
      authorityId: 'sample-state',
      level: 'state',
      state: 'Tamil Nadu',
      category: 'teaching',
      department: 'Sample School Education Department',
      qualifications: ['any-degree', 'postgraduate'],
      qualificationText: 'Sample: degree with teaching qualification',
      // Intentionally NO dates: demonstrates the "Official Status Unconfirmed" state.
      updatedAt: agoHours(100),
    },
    {
      ...base,
      id: 'sample-civil-services-prelim',
      name: 'SAMPLE — Civil Services Style Preliminary Exam',
      authorityId: 'sample-central',
      level: 'central',
      category: 'upsc',
      department: 'Sample Public Service Division',
      advertisementNo: 'SAMPLE/CS/006',
      qualifications: ['any-degree'],
      ageLimit: { min: 21, max: 32 },
      fee: { general: 100, reserved: 0 },
      applicationOpens: atDays(-2, 10, 0),
      applicationCloses: atDays(14),
      examDate: dayOnly(100),
      updatedAt: agoHours(8),
    },
    {
      ...base,
      id: 'sample-kerala-assistant',
      name: 'SAMPLE — State Assistant Grade Recruitment',
      authorityId: 'sample-state',
      level: 'state',
      state: 'Kerala',
      category: 'other-state',
      department: 'Sample Administrative Department',
      qualifications: ['any-degree'],
      ageLimit: { min: 18, max: 36 },
      fee: { general: 0, reserved: 0, note: 'Sample: no fee' },
      applicationOpens: atDays(-15, 10, 0),
      applicationCloses: atDays(12),
      examDate: dayOnly(70),
      officialNotice: {
        type: 'postponed',
        note: 'Sample notice: the (fictional) board postponed this exam. Real postponements must cite an official notice.',
      },
      updatedAt: agoHours(1),
    },
    {
      ...base,
      id: 'sample-junior-engineer',
      name: 'SAMPLE — Junior Engineer (Diploma) Recruitment',
      authorityId: 'sample-central',
      level: 'central',
      category: 'ssc',
      department: 'Sample Engineering Division',
      advertisementNo: 'SAMPLE/JE/007',
      qualifications: ['diploma', 'engineering'],
      qualificationText: 'Sample: diploma or degree in engineering',
      ageLimit: { min: 18, max: 32 },
      fee: { general: 100, reserved: 0 },
      applicationOpens: atDays(-5, 10, 0),
      applicationCloses: atDays(25),
      examDate: dayOnly(75),
      updatedAt: agoHours(20),
    },
    {
      ...base,
      id: 'sample-forest-guard',
      name: 'SAMPLE — Forest Guard Recruitment',
      authorityId: 'sample-state',
      level: 'state',
      state: 'Karnataka',
      category: 'other-state',
      department: 'Sample Forest Department',
      qualifications: ['12th'],
      ageLimit: { min: 18, max: 30 },
      fee: { general: 200, reserved: 100 },
      applicationOpens: atDays(-18, 10, 0),
      applicationCloses: atDays(6),
      examDate: dayOnly(55),
      updatedAt: agoHours(12),
    },
  ]
}

/**
 * REFERENCE listings: real exam names under real authorities. They contain NO
 * dates, fees or eligibility — those are "Information Unavailable" until an
 * administrator verifies them against an official notification.
 */
type Report = NonNullable<Exam['unverifiedReport']>
const withReport = (e: Exam, r: Report): Exam => ({ ...e, unverifiedReport: r })

export function getReferenceExams(): Exam[] {
  const now = '2026-10-16T20:00:00+05:30'
  const mk = (
    id: string,
    name: string,
    authorityId: string,
    category: Exam['category'],
    aliases: string[] = [],
  ): Exam => {
    const a = AUTHORITIES.find((x) => x.id === authorityId)!
    return {
      id,
      name,
      aliases,
      isSample: false,
      authorityId,
      level: a.level,
      state: a.state,
      category,
      qualifications: [],
      summary: {
        en: 'Listing created from the authority and exam name only. Dates, fees and eligibility are not verified yet — see the official website.',
        ta: 'அதிகாரம் மற்றும் தேர்வின் பெயர் மட்டும் கொண்டு உருவாக்கப்பட்ட பட்டியல். தேதிகள், கட்டணம், தகுதி இன்னும் சரிபார்க்கப்படவில்லை — அதிகாரப்பூர்வ இணையதளத்தைப் பார்க்கவும்.',
      },
      links: [{ label: `${a.shortName} official website`, url: a.website, kind: 'authority' }],
      verification: 'pending',
      updatedAt: now,
    }
  }
  return [
    withReport(
      mk('ref-upsc-cse', 'Civil Services Examination', 'upsc', 'upsc', ['UPSC CSE', 'IAS', 'IPS']),
      {
        source: 'Vision IAS blog on the UPSC 2027 calendar (secondary source, published 24 May 2026)',
        url: 'https://visionias.in/blog/upsc-news/upsc-calendar-2027-out-cse-prelims-on-23-may-2027-check-exam-dates-download-pdf',
        retrievedAt: '2026-10-17T23:45:00+05:30',
        items: [
          { label: 'Planned notification date', value: '13 January 2027' },
          { label: 'Planned last date to apply', value: '2 February 2027' },
          { label: 'Planned prelims date', value: '23 May 2027 (Sunday)' },
          { label: 'Planned mains date', value: '20 August 2027 (Friday)' },
        ],
        flags: [
          'These are SCHEDULED calendar dates, not an issued notification — UPSC can change them.',
          'No application start date, fee, age limit or vacancy count was stated in this source.',
          'Re-check the official UPSC calendar and the notification when it is issued.',
        ],
      },
    ),
    withReport(
      mk('ref-ssc-cgl', 'Combined Graduate Level Examination', 'ssc', 'ssc', ['SSC CGL']),
      {
        source: 'Careers360 SSC CGL page (secondary source, page updated 27 Jul 2026)',
        url: 'https://competition.careers360.com/articles/ssc-cgl-notification',
        retrievedAt: '2026-10-17T23:45:00+05:30',
        items: [
          { label: 'Reported fee', value: '100 (currency not stated)' },
          { label: 'Reported age limit', value: '18 to 32 years (varies by post)' },
          { label: 'Reported qualification', value: 'Bachelor’s degree from a recognised university' },
        ],
        flags: [
          'The page’s own table says notification/application dates are ‘To be announced’, but its news headlines mention an application window reopened till 25 June and Tier 1 from 30 September — they conflict, so NO dates are listed here.',
          'Vacancy count not stated. Check ssc.gov.in for the current CGL status.',
        ],
      },
    ),
    withReport(
      mk('ref-ibps-po', 'Probationary Officer / Management Trainee (CRP PO/MT)', 'ibps', 'banking', ['IBPS PO']),
      {
        source: 'PW (Physics Wallah) IBPS PO 2026 article (secondary source, published 1 Jul 2026)',
        url: 'https://www.pw.live/banking/exams/ibps-po-2026-notification-out',
        retrievedAt: '2026-10-17T23:45:00+05:30',
        items: [
          { label: 'Reported notification date', value: '30 June 2026' },
          { label: 'Reported registration period', value: '1 July – 21 July 2026' },
          { label: 'Reported prelims', value: '22 & 23 August 2026' },
          { label: 'Reported mains', value: '4 October 2026' },
          { label: 'Reported vacancies', value: '6,715' },
          { label: 'Reported fee', value: '₹850 General/OBC/EWS; ₹175 SC/ST/PwBD (non-refundable)' },
          { label: 'Reported age', value: '20 to 30 years (relaxation as per government norms)' },
          { label: 'Reported qualification', value: 'Bachelor’s degree in any discipline from a recognised university' },
        ],
        flags: [
          'By these reported dates the registration period has ENDED, but this is not confirmed by IBPS.',
          'Source is a coaching website; verify on ibps.in.',
        ],
      },
    ),
    withReport(
      mk('ref-rrb-ntpc', 'Non-Technical Popular Categories (NTPC)', 'rrb', 'railways', ['RRB NTPC']),
      {
        source: 'Careers360 RRB NTPC 2026 page (secondary source, updated 15 Oct 2026)',
        url: 'https://competition.careers360.com/articles/rrb-ntpc-2026',
        retrievedAt: '2026-10-17T23:45:00+05:30',
        items: [
          { label: 'Graduate: notification', value: '7 October 2026' },
          { label: 'Graduate: last date to apply', value: '6 November 2026' },
          { label: 'Graduate: correction window', value: '9–18 November 2026' },
          { label: 'Graduate: vacancies', value: '3,548' },
          { label: 'Graduate: age', value: '18 to 33 years' },
          { label: 'Undergraduate: notification', value: '14 October 2026' },
          { label: 'Undergraduate: apply', value: '15 October – 13 November 2026' },
          { label: 'Undergraduate: correction window', value: '16–25 November 2026' },
          { label: 'Undergraduate: age', value: '18 to 30 years' },
          { label: 'Reported fee', value: '₹500 General/OBC male; ₹250 female, transgender, SC, ST, EWS, PwD' },
          { label: 'Reported age relaxation', value: 'OBC 3 years; SC/ST 5 years' },
          { label: 'Reported qualification', value: 'Undergraduate: Class 12; Graduate: a degree from a recognised university' },
        ],
        flags: [
          'The page contradicts itself on undergraduate dates (it also lists 8 Oct – 6 Nov, which match the graduate schedule).',
          'CBT dates not announced; undergraduate vacancy count not stated.',
          'RRBs publish on separate regional websites — verify dates on your RRB’s official site.',
        ],
      },
    ),
    withReport(
      mk('ref-tnpsc-g4', 'Group 4 Services', 'tnpsc', 'tn-govt', ['TNPSC Group 4', 'VAO', 'Junior Assistant']),
      {
        source: 'Careers360 News (secondary source — not TNPSC)',
        url: 'https://news.careers360.com/tnpsc-group-4-notification-2026-tnpsc-gov-in-recruitment-over-6500-vacancies-apply-by-november-5',
        retrievedAt: '2026-10-17T18:40:00+05:30',
        items: [
          { label: 'Reported application start', value: '6 October 2026' },
          { label: 'Reported last date', value: '5 November 2026, 11:59 pm' },
          { label: 'Reported correction window', value: '9–11 November 2026' },
          { label: 'Reported exam date', value: '10 January 2027, 9:30 am – 12:30 pm' },
          { label: 'Reported vacancies', value: '6,574 (tentative)' },
          { label: 'Reported age (as on 1 July 2026)', value: 'Minimum 21 for VAO / Forest Guard / Forest Watcher; 18 for other posts' },
          { label: 'Reported qualification', value: 'SSLC (10th) for posts such as VAO, Junior Assistant, Bill Collector; typewriting/shorthand for Typist/Steno-Typist' },
        ],
        flags: [
          'Fee, maximum age, relaxations and notification number were not stated in this source.',
          'The source’s own post-wise table totals 8,421, not 6,574 — figures conflict.',
          'The official notification PDF could not be read automatically (TNPSC robots.txt disallows it). Open it manually on tnpsc.gov.in.',
        ],
      },
    ),
    withReport(
      mk('ref-tnpsc-g1', 'Group 1 Services', 'tnpsc', 'tn-govt', ['TNPSC Group 1']),
      {
        source: 'Careers360 TNPSC Group 1 notification page (secondary source, updated 24 Jun 2026)',
        url: 'https://competition.careers360.com/articles/tnpsc-group-1-notification-2026-out',
        retrievedAt: '2026-10-17T23:45:00+05:30',
        items: [
          { label: 'Reported notification date', value: '23 June 2026' },
          { label: 'Reported application period', value: '30 June – 29 July 2026' },
          { label: 'Reported prelims date', value: '6 September 2026' },
          { label: 'Reported vacancies', value: '26' },
          { label: 'Reported qualification', value: 'Degree from a recognised university (varies by post)' },
        ],
        flags: [
          'By these reported dates the application period has ENDED, but this is not confirmed by TNPSC.',
          'Fee amount, age limit and notification number were not stated in this source.',
        ],
      },
    ),
    withReport(
      mk('ref-tnusrb-pc', 'Police Constable Recruitment', 'tnusrb', 'police', ['TNUSRB Constable']),
      {
        source: 'Careers360 TNUSRB recruitment page (secondary source, updated 3 Jun 2026 — may be out of date)',
        url: 'https://competition.careers360.com/articles/tnusrb-recruitment',
        retrievedAt: '2026-10-17T23:45:00+05:30',
        items: [
          { label: 'Reported status', value: 'Notification ‘soon’; application and exam dates TBA' },
          { label: 'Reported age (Grade 2 Constable)', value: '18 to 26 years' },
          { label: 'Reported qualification', value: '10th standard pass' },
        ],
        flags: [
          'No notification, dates, vacancy count or fee were stated — the page predates today by months.',
          'Check tnusrb.tn.gov.in for the current status.',
        ],
      },
    ),
    withReport(
      mk('ref-trb-teacher', 'Teacher Recruitment Examinations', 'trb-tn', 'teaching', ['TN TRB', 'PG Assistant']),
      {
        source: 'Careerpower TN TRB annual planner 2026 article (secondary source)',
        url: 'https://www.careerpower.in/blog/tn-trb-annual-planner-2026',
        retrievedAt: '2026-10-17T23:45:00+05:30',
        items: [
          { label: 'Planner: BT Assistant / BRTE', value: 'Notification March 2026; exam July 2026' },
          { label: 'Planner: TN TET', value: 'Notification May 2026; exam July 2026' },
          { label: 'Planner: SET', value: 'Notification July 2026; exam September 2026' },
          { label: 'Planner: TN-TET (second entry)', value: 'Notification October 2026; exam December 2026' },
        ],
        flags: [
          'These are tentative MONTHS from a planner; the board can add, change or drop exams.',
          'PG Assistant and Graduate Teacher were not listed in this source. No fee, age or vacancy data.',
        ],
      },
    ),
  ]
}

export function getAllExams(): Exam[] {
  return [...getSampleExams(), ...getReferenceExams()]
}
