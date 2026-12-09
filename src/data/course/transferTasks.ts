import type { CourseLevel } from "../../lib/course/types";

type TransferTask = readonly [title: string, brief: string];

// Day five is a saved writing assignment. Keep its lesson identifier while
// giving each module a different audience, constraint and written outcome.
export const transferTasks: Partial<Record<CourseLevel, TransferTask[]>> = {
  B1: [
    ["Hand over a group poster", "You finish your shift at two. Lea has the photos, Amir has the captions, and the poster goes to print at four. Leave the next volunteer a handover with an order of tasks and a contact for missing material."],
    ["Report the wrong parcel", "You ordered two green cushions and received one red one. The shop asks for a picture. Write a message explaining the difference and asking what to do with the item you received."],
    ["Propose a lunch-break trial", "Some pupils want ten more minutes for lunch. Others want to catch the same bus home. Suggest a one-week trial and a way to check whether it helped both groups."],
    ["Welcome a first-time volunteer", "A neighbour wants to volunteer but can only help from home. The reading room needs book labels and online event reminders. Write an invitation offering one suitable task and explain how to start."],
  ],
  B2: [
    ["Pitch a quiet hour to the library", "The library has one study room and a weekly debate club at 4 pm. Propose a quiet hour, explicitly protect the club's booking, and suggest one way staff could judge the trial."],
    ["Write a correction that travels with a chart", "A chart caption says 80% of students want evening classes. Forty students answered the poll; all were already at an evening event. Replace the caption and explain what a representative survey would require."],
    ["Explain a rescue plan after the fact", "A festival hired a second stage despite a storm warning. The outdoor set was cancelled. In a short debrief, distinguish what planners knew then from what they know now and suggest a future decision rule."],
    ["Brief both sides of a festival debate", "The parade could move to a wider street. Stallholders value passing trade on the old route; wheelchair users report blocked sightlines there. Draft neutral consultation copy that invites a practical alternative."],
  ],
  C1: [
    ["Decline an unrealistic launch date", "A partner offers publicity if your translation launches on Friday. Its fact-checker returns Monday. Draft a reply that acknowledges the opportunity, avoids an unsupported commitment, and proposes an interim deliverable."],
    ["Edit the conclusion of a small trial", "Eight volunteers chose a new timetable; seven stayed through the term. Four of twelve on the old timetable left. Write a concluding paragraph that separates what the counts show from what self-selection leaves unresolved."],
    ["Make an urgent request in two registers", "You need the final map by 3 pm or the printer will miss today's run. Draft one request for your project partner and another for a first-time supplier. Preserve the same deadline, then explain one register choice."],
    ["Set terms for a split shipment", "A shop needs sixty menus before Saturday; a supplier can print twenty by Thursday and forty on Monday. Draft a counteroffer with a condition and specify what should happen if the condition fails."],
  ],
  C2: [
    ["Separate an endorsement from an invitation", "A letter calls a film treatment 'worth developing' and invites a revised budget. A press release says funding is secured. Draft a correction preserving the letter's encouragement and identifying the exact commitment still absent."],
    ["Compare estimates with different denominators", "A provider reports 98% uptime across all stations. A commuter diary logs failures on 12% of peak-hour journeys. Explain how the estimates might coexist and identify a measurement that could test the proposed explanation."],
    ["Test an analogy before using it", "A speaker compares a city's infrastructure budget to a household wallet. Write an editorial paragraph explaining one insight the comparison offers and one conclusion that would need independent support."],
    ["Mediate an argument over waiting times", "A clinic achieved a shorter median wait, yet the longest waits rose. Management calls this progress and a patient panel calls it deterioration. Draft a joint statement both could sign while leaving their disagreement visible."],
  ],
};
