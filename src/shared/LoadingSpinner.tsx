export function LoadingSpinner({ message }: { message?: string }) {
  return (
    <div className="flex min-h-[200px] flex-col items-center justify-center gap-3">
      <div
        className="h-10 w-10 animate-spin rounded-full border-4 border-t-transparent"
        style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }}
      />
      {message && (
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{message}</p>
      )}
    </div>
  )
}
