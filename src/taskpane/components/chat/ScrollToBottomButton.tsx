// ScrollToBottomButton - Shows when not at bottom of messages
interface ScrollToBottomButtonProps {
  onClick: () => void
}

export default function ScrollToBottomButton({
  onClick,
}: ScrollToBottomButtonProps) {
  return (
    <button
      onClick={onClick}
      className="absolute bottom-4 left-1/2 -translate-x-1/2 p-2 bg-white border border-gray-200 rounded-full shadow-lg hover:bg-gray-50 transition-colors z-10"
      title="Scroll to bottom"
    >
      <ChevronDownIcon className="w-5 h-5 text-gray-600" />
    </button>
  )
}

function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  )
}
