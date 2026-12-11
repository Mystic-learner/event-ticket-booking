export default function Notices({ message, error }) {
  return (
    <>
      {message && (
        <p role="status" className="rounded-md bg-green-100 p-3 text-green-800">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-md bg-red-100 p-3 text-red-800">
          {error}
        </p>
      )}
    </>
  )
}
