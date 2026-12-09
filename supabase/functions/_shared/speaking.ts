export const speakingScenes = [
  {
    id: 'rail', level: 'B1', title: 'Change a train ticket', role: 'Ticket agent',
    goal: 'Move your Friday ticket to Saturday morning. Ask about the fee before you agree.',
    opening: 'Morning! What would you like to change about your booking?',
  },
  {
    id: 'deadline', level: 'B2', title: 'Renegotiate a deadline', role: 'Project manager',
    goal: 'Your supplier is two days late. Propose a partial delivery and negotiate a new deadline.',
    opening: 'We promised the client a delivery on Thursday. What can you realistically deliver by then?',
  },
  {
    id: 'evidence', level: 'C1', title: 'Challenge a survey claim', role: 'Research lead',
    goal: 'Only twelve volunteers answered a survey. Challenge the headline without dismissing their experiences.',
    opening: 'All twelve respondents liked the new service. Can we tell the board that our customers prefer it?',
  },
  {
    id: 'mediation', level: 'C2', title: 'Mediate a funding dispute', role: 'Community chair',
    goal: 'A library and a youth centre share one grant. Negotiate a decision rule each group could accept.',
    opening: 'Both groups say the other has already had its fair share. How would you open this discussion?',
  },
] as const;

export type SpeakingScene = typeof speakingScenes[number];
export type SpeakingExchange = { question: string; answer: string };
export type SpeakingFeedback = { transcript: string; tip: string; reply: string };
export const maxSpeakingTurns = 3;
export const audioFormats = ['audio/webm', 'audio/ogg', 'audio/m4a', 'audio/wav'] as const;
