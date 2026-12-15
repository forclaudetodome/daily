import { linkProps } from '../lib/router'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <a {...linkProps('/')} className="mt-4 inline-block text-accent underline">
        Back to today
      </a>
    </div>
  )
}
