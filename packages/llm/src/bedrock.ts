import {
  BedrockRuntimeClient,
  type ContentBlock,
  ConverseCommand,
  type ConverseCommandInput,
  type ConverseCommandOutput,
} from "@aws-sdk/client-bedrock-runtime";
import { z } from "zod";
import { type Llm, type LlmCall, LlmOutputError, type Purpose } from "./client.ts";

export type BedrockSend = (input: ConverseCommandInput) => Promise<ConverseCommandOutput>;

export type BedrockConfig = { model: string; region: string; send?: BedrockSend };

/**
 * Amazon Bedrock through the Converse API. Structured output is a single forced tool call,
 * which Claude and Nova both support. Credentials come from the standard AWS chain.
 */
export function bedrockLlm<P extends Purpose>(
  purpose: P,
  cfg: BedrockConfig,
  onCall: (call: LlmCall) => void,
): Llm<P> {
  const send: BedrockSend =
    cfg.send ??
    (() => {
      const client = new BedrockRuntimeClient({ region: cfg.region, maxAttempts: 3 });
      return (input) => client.send(new ConverseCommand(input));
    })();

  return {
    purpose,
    model: cfg.model,
    async generateObject({ schema, schemaName, system, prompt, feature, promptVersion, userId }) {
      const started = Date.now();
      let ok = false;
      let usage: { inputTokens?: number; outputTokens?: number } | undefined;
      try {
        const res = await send({
          modelId: cfg.model,
          system: [{ text: system }],
          messages: [{ role: "user", content: [{ text: prompt }] }],
          inferenceConfig: { temperature: 0, maxTokens: 4096 },
          toolConfig: {
            tools: [
              {
                toolSpec: {
                  name: schemaName,
                  description: "Return the result in this exact shape.",
                  inputSchema: { json: toToolSchema(schema) as never },
                },
              },
            ],
            toolChoice: { tool: { name: schemaName } },
          },
        });
        usage = res.usage;
        const content: ContentBlock[] = res.output?.message?.content ?? [];
        const call = content.find((c) => c.toolUse?.name === schemaName)?.toolUse;
        if (!call) throw new LlmOutputError(`${feature}: model did not return ${schemaName}`);
        const parsed = schema.safeParse(call.input);
        if (!parsed.success)
          throw new LlmOutputError(`${feature}: output failed schema: ${parsed.error.message}`);
        ok = true;
        return parsed.data;
      } finally {
        onCall({
          purpose,
          feature,
          model: cfg.model,
          promptVersion,
          userId,
          inputTokens: usage?.inputTokens ?? 0,
          outputTokens: usage?.outputTokens ?? 0,
          latencyMs: Date.now() - started,
          ok,
        });
      }
    },
  };
}

/** Tool input schemas are plain JSON Schema; drop the keys tool schemas don't need. */
export function toToolSchema(schema: z.ZodType): Record<string, unknown> {
  const { $schema: _, ...rest } = z.toJSONSchema(schema, { target: "draft-7" }) as Record<string, unknown>;
  return rest;
}
