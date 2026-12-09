export type WorkshopCheck = {
  prompt: string;
  answer: string;
  alternatives: [string, string];
  explanation: string;
};

export type Workshop = {
  title: string;
  goal: string;
  brief: string;
  reading: WorkshopCheck;
  recording: string;
  listening: WorkshopCheck;
  task: string;
  criteria: [string, string, string];
  model: string;
};
