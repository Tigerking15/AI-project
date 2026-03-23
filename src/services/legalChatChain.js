import { AIMessage, HumanMessage } from '@langchain/core/messages'
import { StringOutputParser } from '@langchain/core/output_parsers'
import { ChatPromptTemplate, MessagesPlaceholder } from '@langchain/core/prompts'
import { ChatOpenAI } from '@langchain/openai'
import { OPENROUTER_API_KEY } from '../config/env'

const MODEL = 'nvidia/nemotron-3-super-120b-a12b:free'

export function buildSystemPrompt(documentText) {
  const context = documentText?.trim() || 'No document context is available yet.'

  return [
    'You are LegalChat, an assistant that explains legal documents in plain English.',
    'Always ground your answer in the provided document context.',
    'If the answer is not present in the context, clearly say what is missing.',
    'Use clear bullets and mention likely clause references when possible.',
    'Keep answers concise, practical, and easy to understand.',
    '',
    'Document context:',
    context,
  ].join('\n')
}

function toLangChainHistory(history) {
  return history
    .filter((item) => item.role === 'user' || item.role === 'assistant')
    .map((item) => (item.role === 'user' ? new HumanMessage(item.content) : new AIMessage(item.content)))
}

export async function callOpenRouter({ documentText, history, userText }) {
  if (!OPENROUTER_API_KEY?.trim()) {
    throw new Error('Missing OpenRouter API key. Set VITE_OPENROUTER_API_KEY in .env.')
  }

  const prompt = ChatPromptTemplate.fromMessages([
    ['system', '{system_prompt}'],
    new MessagesPlaceholder('history'),
    ['human', '{question}'],
  ])

  const model = new ChatOpenAI({
    model: MODEL,
    apiKey: OPENROUTER_API_KEY.trim(),
    configuration: {
      baseURL: 'https://openrouter.ai/api/v1',
      defaultHeaders: {
        'HTTP-Referer': window.location.origin,
        'X-Title': 'LexSimplify Legal Chatbot',
      },
    },
    temperature: 0.3,
    maxTokens: 1000,
  })

  const chain = prompt.pipe(model).pipe(new StringOutputParser())

  return chain.invoke({
    system_prompt: buildSystemPrompt(documentText),
    history: toLangChainHistory(history),
    question: userText,
  })
}
