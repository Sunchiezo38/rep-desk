export function ProcessingDialog({
  message,
  submessage,
}: {
  message: string
  submessage?: string
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40">
      <div className="max-w-sm rounded-xl bg-white p-8 text-center shadow-xl">
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
        <p className="text-lg font-medium text-gray-800">{message}</p>
        {submessage && (
          <p className="mt-2 text-sm text-gray-400">{submessage}</p>
        )}
      </div>
    </div>
  )
}
