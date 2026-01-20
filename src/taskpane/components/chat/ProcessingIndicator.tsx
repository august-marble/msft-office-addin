// ProcessingIndicator - Shows "Thinking..." while waiting for AI response
// Displayed after user message is sent, before streaming starts

export default function ProcessingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="max-w-[95%] w-full">
        <div className="bg-white border-l-4 border-[#4472C4] rounded-r-lg px-4 py-3 shadow-sm">
          <div className="flex items-center gap-2 text-gray-500">
            <ThinkingDots />
            <span className="text-sm">Thinking...</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// Animated thinking dots
function ThinkingDots() {
  return (
    <span className="flex gap-1">
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
    </span>
  )
}
