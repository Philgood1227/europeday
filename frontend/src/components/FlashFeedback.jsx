export default function FlashFeedback({ type, message }) {
  const flashClass = type === 'success' ? 'flash-green' : 'flash-red'

  return (
    <>
      <div className={flashClass} />
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-50">
        <p className="text-white text-xl font-semibold text-center px-6">
          {message}
        </p>
      </div>
    </>
  )
}
