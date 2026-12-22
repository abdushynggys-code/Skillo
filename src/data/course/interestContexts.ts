import type { CourseInterest, CourseLevel, CourseQuestion } from "../../lib/course/types";
import { shuffled } from "./questionBank";

type InterestContext = {
  name: string;
  reading: string;
  question: string;
  answer: string;
  alternatives: [string, string];
  article: string;
};

// These short texts and tasks are original. The linked articles supply background facts,
// and the complete information needed to answer each question is in its passage.
const contexts: Record<CourseInterest, InterestContext[]> = {
  everyday: [
    {
      name: "Community gardens", article: "Community_gardening",
      reading: "A community garden is a shared place where neighbours grow plants. One person may plant seeds while another waters them. They can plan the work together.",
      question: "What do neighbours do in a community garden?", answer: "Grow plants together",
      alternatives: ["Buy train tickets", "Borrow library books"],
    },
    {
      name: "The public library", article: "Public_library",
      reading: "A public library lends books and may offer digital resources and events. A visitor can use it to read, study or meet a group.",
      question: "What can a visitor do at a public library?", answer: "Borrow books or study",
      alternatives: ["Board a flight", "Repair a bus"],
    },
    {
      name: "Recycling together", article: "Recycling",
      reading: "Recycling collects some used materials so they can become materials for new products. People can help by putting accepted paper and glass in the right places.",
      question: "Why are some used materials collected for recycling?", answer: "To make materials for new products",
      alternatives: ["To make buses arrive early", "To print more tickets"],
    },
    {
      name: "Moving around town", article: "Public_transport",
      reading: "Buses and trains are forms of public transport. A timetable helps passengers plan when they need to leave and where they can change services.",
      question: "What can a timetable help a passenger do?", answer: "Plan a journey",
      alternatives: ["Choose a library book", "Grow vegetables"],
    },
  ],
  travel: [
    {
      name: "Finding your way", article: "Wayfinding",
      reading: "Wayfinding helps people move through places they do not know well. Signs, maps and landmarks can help a visitor find the correct route.",
      question: "What can help a visitor find a route?", answer: "Signs, maps and landmarks",
      alternatives: ["A shopping receipt", "A recipe book"],
    },
    {
      name: "Planning a journey", article: "Public_transport",
      reading: "A public transport route connects stops. Before a journey, a traveller can check a timetable and choose where to change buses or trains.",
      question: "What can a traveller check before leaving?", answer: "A timetable and the route",
      alternatives: ["A garden's soil", "A film review"],
    },
    {
      name: "Visiting natural places", article: "Ecotourism",
      reading: "Ecotourism asks visitors to think about natural places and nearby communities. A careful traveller considers how a visit might affect both.",
      question: "What should a careful visitor consider?", answer: "The place and its nearby community",
      alternatives: ["Only the colour of a ticket", "Only the speed of a camera"],
    },
    {
      name: "Learning from a place", article: "Cultural_heritage",
      reading: "Cultural heritage includes valued places, objects and traditions passed on by people. A visitor can learn about a place by listening to the people who live there.",
      question: "How can a visitor learn about local heritage?", answer: "Listen to local people",
      alternatives: ["Ignore local traditions", "Only count bus stops"],
    },
  ],
  school: [
    {
      name: "The school library", article: "School_library",
      reading: "A school library gives learners books and other resources for reading and study. A librarian can help someone find information for a project.",
      question: "Who can help a learner find project information?", answer: "A librarian",
      alternatives: ["A bus driver", "A tour guide"],
    },
    {
      name: "Learning with peers", article: "Peer_learning",
      reading: "In peer learning, learners help one another understand an idea. Explaining a step to a classmate can also show what you need to practise again.",
      question: "What can explaining a step to a classmate show?", answer: "What you still need to practise",
      alternatives: ["When a train will arrive", "How much a ticket costs"],
    },
    {
      name: "Science with everyone", article: "Citizen_science",
      reading: "In citizen science, people outside a research team can help collect or study information. A class might record local bird sightings for a shared project.",
      question: "How could a class join a citizen science project?", answer: "Record observations",
      alternatives: ["Hide its findings", "Stop asking questions"],
    },
    {
      name: "Discussing ideas", article: "Debate",
      reading: "In a debate, people give reasons for different positions. Listening carefully helps a speaker respond to the other side's actual argument.",
      question: "Why should a speaker listen to the other side?", answer: "To answer its actual argument",
      alternatives: ["To avoid giving any reason", "To change the subject"],
    },
  ],
  stories: [
    {
      name: "Listening to memories", article: "Oral_history",
      reading: "Oral history records people's memories through interviews. A listener can ask open questions so the speaker has room to describe an experience.",
      question: "What helps a speaker describe a memory?", answer: "An open question",
      alternatives: ["A closed door", "A train ticket"],
    },
    {
      name: "Stories people share", article: "Folklore",
      reading: "Folklore can include stories and customs shared within a group. A story may change a little as people tell it in different places or at different times.",
      question: "What can happen when people retell a shared story?", answer: "Its details may change",
      alternatives: ["It becomes a timetable", "It stops having characters"],
    },
    {
      name: "Characters and choices", article: "Narrative",
      reading: "A narrative tells connected events. Its characters, setting and choices help a reader understand what happens and why it matters.",
      question: "What can help a reader understand a narrative?", answer: "Characters, setting and choices",
      alternatives: ["Only a ticket price", "Only a bus route"],
    },
    {
      name: "Stories on stage", article: "Theatre",
      reading: "Theatre presents stories through live performance. Actors use speech and action to show an audience what characters want and how they respond.",
      question: "How do actors show a story in theatre?", answer: "Through speech and action",
      alternatives: ["Through a train timetable", "Through a shopping list alone"],
    },
  ],
};

export function interestContext(interest: CourseInterest, moduleIndex: number, seed: string) {
  return shuffled(contexts[interest], `${seed}-${interest}`)[moduleIndex];
}

export function contextQuestion(context: InterestContext, level: CourseLevel, prefix: string): CourseQuestion {
  const id = `${prefix}-topic-reading`;
  return {
    id, level, skill: "reading", quick: true, prompt: context.question,
    options: shuffled([context.answer, context.alternatives[0]], id),
    answer: context.answer, explanation: context.reading, passage: context.reading,
  };
}

export function contextSource(context: InterestContext) {
  return `https://en.wikipedia.org/wiki/${context.article}`;
}
