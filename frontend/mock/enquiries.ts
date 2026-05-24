// Mock data structured to match the backend API response shapes exactly.
// Field names mirror what POST /enquiry and GET /enquiry/{id}/history return.

export type Channel = 'whatsapp' | 'email' | 'call';
export type Status = 'pending' | 'processing' | 'open' | 'escalated' | 'qualified';
export type UrgencyLevel = 'high' | 'medium' | 'low';

export interface TimelineEvent {
  id: string;
  event_type: string;
  description: string;
  created_at: string;
}

export interface FollowUp {
  id: string;
  delay_minutes: number;
  message_template: string | null;
  scheduled_at: string;
  status: 'scheduled' | 'sent' | 'cancelled';
  created_at: string;
}

export interface Enquiry {
  id: string;
  customer_name: string;
  channel: Channel;
  message: string;
  status: Status;
  matched_sop: string | null;
  suggested_response: string | null;
  escalation_reason: string | null;
  urgency: UrgencyLevel;
  created_at: string;
  updated_at: string;
  timeline: TimelineEvent[];
  follow_ups: FollowUp[];
}

export const enquiries: Enquiry[] = [
  {
    id: 'enq_001',
    customer_name: 'Sarah M.',
    channel: 'whatsapp',
    message: "Hi, I'd like to know your pricing for the premium plan. How much does it cost per month?",
    status: 'escalated',
    matched_sop: 'pricing_question',
    suggested_response: "Great question! Our pricing depends on the plan that best fits your needs. I'll have someone from our team send you a detailed breakdown shortly.",
    escalation_reason: 'Customer unhappy with quote, requested manager.',
    urgency: 'high',
    created_at: '2025-05-24T09:14:00Z',
    updated_at: '2025-05-24T09:22:00Z',
    timeline: [
      { id: 'evt_001a', event_type: 'created', description: 'Enquiry received via whatsapp', created_at: '2025-05-24T09:14:00Z' },
      { id: 'evt_001b', event_type: 'sop_matched', description: 'Matched SOP: pricing_question', created_at: '2025-05-24T09:14:02Z' },
      { id: 'evt_001c', event_type: 'escalated', description: 'Manually escalated. Reason: Customer unhappy with quote, requested manager.', created_at: '2025-05-24T09:22:00Z' },
    ],
    follow_ups: [],
  },
  {
    id: 'enq_002',
    customer_name: 'James K.',
    channel: 'email',
    message: "I'd like to book an appointment for next Tuesday if there's availability. Please let me know.",
    status: 'open',
    matched_sop: 'booking_enquiry',
    suggested_response: "Thanks for reaching out! We'd love to help you book an appointment. Please let us know your preferred date and time, and we'll confirm availability shortly.",
    escalation_reason: null,
    urgency: 'medium',
    created_at: '2025-05-24T10:05:00Z',
    updated_at: '2025-05-24T10:05:05Z',
    timeline: [
      { id: 'evt_002a', event_type: 'created', description: 'Enquiry received via email', created_at: '2025-05-24T10:05:00Z' },
      { id: 'evt_002b', event_type: 'sop_matched', description: 'Matched SOP: booking_enquiry', created_at: '2025-05-24T10:05:05Z' },
    ],
    follow_ups: [
      {
        id: 'fu_002a',
        delay_minutes: 60,
        message_template: 'Hi {customer_name}, just following up on your booking request!',
        scheduled_at: '2025-05-24T11:05:00Z',
        status: 'scheduled',
        created_at: '2025-05-24T10:05:10Z',
      },
    ],
  },
  {
    id: 'enq_003',
    customer_name: 'Priya R.',
    channel: 'call',
    message: 'I am very unhappy with the service I received last week. This is a formal complaint and I want a refund.',
    status: 'escalated',
    matched_sop: 'complaint',
    suggested_response: "We're really sorry to hear about your experience. Your feedback matters to us. A member of our team will reach out within the hour to resolve this for you.",
    escalation_reason: 'High-priority complaint, refund requested.',
    urgency: 'high',
    created_at: '2025-05-24T11:30:00Z',
    updated_at: '2025-05-24T11:35:00Z',
    timeline: [
      { id: 'evt_003a', event_type: 'created', description: 'Enquiry received via call', created_at: '2025-05-24T11:30:00Z' },
      { id: 'evt_003b', event_type: 'sop_matched', description: 'Matched SOP: complaint', created_at: '2025-05-24T11:30:03Z' },
      { id: 'evt_003c', event_type: 'escalated', description: 'Manually escalated. Reason: High-priority complaint, refund requested.', created_at: '2025-05-24T11:35:00Z' },
    ],
    follow_ups: [],
  },
  {
    id: 'enq_004',
    customer_name: 'David L.',
    channel: 'whatsapp',
    message: 'Are you available after hours on weekends? I need to reach someone urgently.',
    status: 'open',
    matched_sop: 'after_hours_message',
    suggested_response: "Thanks for your message! Our team is currently outside of business hours. We'll get back to you first thing when we're back. Business hours: Mon–Fri, 9am–6pm.",
    escalation_reason: null,
    urgency: 'medium',
    created_at: '2025-05-24T13:00:00Z',
    updated_at: '2025-05-24T13:00:04Z',
    timeline: [
      { id: 'evt_004a', event_type: 'created', description: 'Enquiry received via whatsapp', created_at: '2025-05-24T13:00:00Z' },
      { id: 'evt_004b', event_type: 'sop_matched', description: 'Matched SOP: after_hours_message', created_at: '2025-05-24T13:00:04Z' },
    ],
    follow_ups: [
      {
        id: 'fu_004a',
        delay_minutes: 30,
        message_template: 'Hi {customer_name}, our team is now available. How can we help?',
        scheduled_at: '2025-05-24T13:30:00Z',
        status: 'scheduled',
        created_at: '2025-05-24T13:00:10Z',
      },
    ],
  },
  {
    id: 'enq_005',
    customer_name: 'Aisha T.',
    channel: 'email',
    message: 'Hello, I need some information and details about your services. Can someone assist me?',
    status: 'qualified',
    matched_sop: 'general_support',
    suggested_response: "Thanks for getting in touch! One of our team members will review your message and get back to you as soon as possible.",
    escalation_reason: null,
    urgency: 'low',
    created_at: '2025-05-24T14:20:00Z',
    updated_at: '2025-05-24T14:20:05Z',
    timeline: [
      { id: 'evt_005a', event_type: 'created', description: 'Enquiry received via email', created_at: '2025-05-24T14:20:00Z' },
      { id: 'evt_005b', event_type: 'sop_matched', description: 'Matched SOP: general_support', created_at: '2025-05-24T14:20:05Z' },
    ],
    follow_ups: [],
  },
  {
    id: 'enq_006',
    customer_name: 'Omar F.',
    channel: 'call',
    message: 'I want to upgrade my current subscription plan to the premium tier.',
    status: 'open',
    matched_sop: 'pricing_question',
    suggested_response: "Great question! Our pricing depends on the plan that best fits your needs. I'll have someone from our team send you a detailed breakdown shortly.",
    escalation_reason: null,
    urgency: 'low',
    created_at: '2025-05-24T15:10:00Z',
    updated_at: '2025-05-24T15:10:03Z',
    timeline: [
      { id: 'evt_006a', event_type: 'created', description: 'Enquiry received via call', created_at: '2025-05-24T15:10:00Z' },
      { id: 'evt_006b', event_type: 'sop_matched', description: 'Matched SOP: pricing_question', created_at: '2025-05-24T15:10:03Z' },
    ],
    follow_ups: [
      {
        id: 'fu_006a',
        delay_minutes: 120,
        message_template: 'Hi {customer_name}, here is the pricing breakdown you requested.',
        scheduled_at: '2025-05-24T17:10:00Z',
        status: 'scheduled',
        created_at: '2025-05-24T15:10:15Z',
      },
    ],
  },
];

// Derived views used by individual screens
export const escalations = enquiries.filter(e => e.status === 'escalated');
export const followUps = enquiries.flatMap(e =>
  e.follow_ups.map(f => ({ ...f, enquiry: e }))
);
export const stats = {
  totalLeadsToday: enquiries.length,
  missedEnquiries: 1,
  openEscalations: escalations.length,
  followUpsDue: followUps.filter(f => f.status === 'scheduled').length,
};
