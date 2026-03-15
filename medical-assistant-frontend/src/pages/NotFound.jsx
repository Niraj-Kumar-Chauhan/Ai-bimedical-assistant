import { Link } from 'react-router-dom'
import Button from '../components/Button'

export default function NotFound() {
  return (
    <div className="surface p-10 text-center">
      <div className="text-sm font-semibold text-slate-500">404</div>
      <div className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
        Page not found
      </div>
      <div className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600">
        The page you’re trying to access doesn’t exist or has been moved.
      </div>
      <div className="mt-6 flex justify-center">
        <Link to="/dashboard">
          <Button>Back to Dashboard</Button>
        </Link>
      </div>
    </div>
  )
}

