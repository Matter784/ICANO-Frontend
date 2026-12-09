import { Link } from 'react-router-dom';
import { Camera } from 'lucide-react';
import Button from '../components/common/Button';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-white to-slate-50 px-4">
      <div className="w-full max-w-md text-center">
        <Camera className="mx-auto h-10 w-10 text-brand-600" />
        <h1 className="mt-4 text-3xl font-bold text-surface-900">404</h1>
        <p className="mt-2 text-sm text-surface-500">
          The page you&apos;re looking for doesn&apos;t exist.
        </p>
        <div className="mt-6">
          <Link to="/dashboard">
            <Button>Go to dashboard</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
