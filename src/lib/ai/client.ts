import Anthropic from '@anthropic-ai/sdk';

let client: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  if (!client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error('ANTHROPIC_API_KEY environment variable is not set');
    }
    client = new Anthropic({ apiKey });
  }
  return client;
}

export interface MessageOptions {
  maxTokens?: number;
  temperature?: number;
  systemPrompt?: string;
}

/**
 * Send a message to Claude and get a response
 */
export async function sendMessage(
  prompt: string,
  options: MessageOptions = {}
): Promise<string> {
  const anthropic = getAnthropicClient();

  const { maxTokens = 4096, temperature = 0.7, systemPrompt } = options;

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: maxTokens,
    temperature,
    system: systemPrompt,
    messages: [{ role: 'user', content: prompt }],
  });

  const textBlock = response.content.find((block) => block.type === 'text');
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('No text response from Claude');
  }

  return textBlock.text;
}

/**
 * Stream a message from Claude
 */
export async function* streamMessage(
  prompt: string,
  options: MessageOptions = {}
): AsyncGenerator<string> {
  const anthropic = getAnthropicClient();

  const { maxTokens = 4096, temperature = 0.7, systemPrompt } = options;

  const stream = anthropic.messages.stream({
    model: 'claude-sonnet-4-20250514',
    max_tokens: maxTokens,
    temperature,
    system: systemPrompt,
    messages: [{ role: 'user', content: prompt }],
  });

  for await (const event of stream) {
    if (
      event.type === 'content_block_delta' &&
      event.delta.type === 'text_delta'
    ) {
      yield event.delta.text;
    }
  }
}

/**
 * Send a structured message with JSON response
 */
export async function sendStructuredMessage<T>(
  prompt: string,
  options: MessageOptions = {}
): Promise<T> {
  const response = await sendMessage(prompt, {
    ...options,
    temperature: 0.3, // Lower temperature for structured output
  });

  // Extract JSON from response
  const jsonMatch = response.match(/```json\n?([\s\S]*?)\n?```/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[1]);
  }

  // Try parsing the entire response as JSON
  try {
    return JSON.parse(response);
  } catch {
    throw new Error('Failed to parse structured response from Claude');
  }
}
