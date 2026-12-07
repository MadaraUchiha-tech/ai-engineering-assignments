// Helpers for reading the result of agent.invoke().

// Message content can be a string or a list of parts. Return plain text.
export function messageText(message) {
  const content = message?.content;
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === "string" ? part : part?.text ?? ""))
      .join("")
      .trim();
  }
  return "";
}

function messageType(message) {
  return message?.type ?? message?._getType?.();
}

// Only the last AI message counts as the final answer. Tool messages are never returned.
export function finalAnswer(result) {
  const last = result?.messages?.at(-1);
  if (!last || messageType(last) !== "ai") return "";
  return messageText(last);
}

// Print which tools the agent really called. This stays in the server terminal.
export function logToolTrace(result, label = "agent") {
  const messages = result?.messages ?? [];
  let count = 0;
  for (const m of messages) {
    if (messageType(m) === "ai" && m.tool_calls?.length) {
      for (const call of m.tool_calls) {
        count++;
        console.log(`[${label}] tool call: ${call.name}`, JSON.stringify(call.args));
      }
    }
    if (messageType(m) === "tool") {
      const text = messageText(m);
      console.log(`[${label}] tool result from ${m.name}: ${text.length} characters`);
    }
  }
  if (count === 0) console.log(`[${label}] no tools were called for this request`);
}
