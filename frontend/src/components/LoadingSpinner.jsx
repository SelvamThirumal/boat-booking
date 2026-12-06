import { Anchor } from 'lucide-react';

export default function LoadingSpinner({ fullScreen = false, label = 'Loading coastal data...' }) {
  const inner = (
    <div className="mx-auto flex w-fit flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200/80 bg-white/90 px-8 py-6 shadow-lg backdrop-blur-md">
      <div className="relative flex h-12 w-12 items-center justify-center">
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-teal-200 border-t-teal-600" />
        <Anchor className="h-5 w-5 text-slate-950" />
      </div>
      <p className="text-sm font-semibold text-slate-950">{label}</p>
    </div>
  );

  if (fullScreen) {
    return <div className="flex min-h-[70vh] items-center justify-center">{inner}</div>;
  }
  return <div className="py-12">{inner}</div>;
}
