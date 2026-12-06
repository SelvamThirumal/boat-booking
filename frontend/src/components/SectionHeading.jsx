export default function SectionHeading({ eyebrow, title, subtitle, align = 'center' }) {
  const alignCls = align === 'left' ? 'text-left' : 'text-center mx-auto';
  return (
    <div
      className={`max-w-2xl rounded-2xl border border-slate-200/80 bg-white/90 px-6 py-5 shadow-lg backdrop-blur-md ${alignCls}`}
    >
      {eyebrow && (
        <span className="inline-block rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.18em] text-teal-800">
          {eyebrow}
        </span>
      )}
      <h2 className="mt-2.5 font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl lg:text-[2.65rem] lg:leading-[1.15]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-700">
          {subtitle}
        </p>
      )}
    </div>
  );
}
