import topicsJson from './topics.json'
import conceptsJson from './concepts.json'
import connectionsJson from './connections.json'
import lexiconJson from './lexicon.json'
import patternsJson from './patterns.json'
import exercisesJson from './exercises.json'
import dialogueJson from './dialogue.json'
import homeworkJson from './homework.json'
import bankJson from './bank.json'
import websJson from './webs.json'
import clinicJson from './clinic.json'
import type {
  Bank,
  Clinic,
  Concept,
  Dialogue,
  Exercise,
  Homework,
  LexiconItem,
  Pattern,
  Topic,
  TopicConnections,
  WebGroup,
} from './types'

export const topics = topicsJson as Topic[]
export const concepts = conceptsJson as Concept[]
export const connections = connectionsJson as TopicConnections[]
export const lexicon = lexiconJson as LexiconItem[]
export const patterns = patternsJson as Pattern[]
export const exercises = exercisesJson as Exercise[]
export const dialogue = dialogueJson as Dialogue
export const homework = homeworkJson as Homework
export const bank = bankJson as Bank
export const webs = websJson as Record<string, WebGroup[]>
export const clinic = clinicJson as unknown as Clinic

const byId = <T extends { id: string }>(list: T[]) => new Map(list.map((x) => [x.id, x]))
const conceptMap = byId(concepts)
const topicMap = byId(topics)
const lexiconMap = byId(lexicon)
const patternMap = byId(patterns)
const exerciseMap = byId(exercises)

export const getTopic = (id: string) => topicMap.get(id)
export const getConcept = (id: string) => conceptMap.get(id)
export const getLexicon = (id: string) => lexiconMap.get(id)
export const getPattern = (id: string) => patternMap.get(id)
export const getExercise = (id: string) => exerciseMap.get(id)
export const getWeb = (conceptId: string) => webs[conceptId]
export const getConnections = (topicId: string) => connections.find((c) => c.topicId === topicId)
export const conceptsForTopic = (topicId: string) =>
  getTopic(topicId)?.conceptIds.map((id) => conceptMap.get(id)!).filter(Boolean) ?? []

/** Steps inside a topic: four concepts, then connect, grammar, practice. */
export const TOPIC_STEPS = ['1', '2', '3', '4', 'connect', 'grammar', 'practice'] as const
export type TopicStep = (typeof TOPIC_STEPS)[number]
