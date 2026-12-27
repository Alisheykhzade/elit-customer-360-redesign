import { Building2 } from 'lucide-react';

// Sample brand marks, shared by the contact header and the company directory.
const marks = {
  'company-hesabi': (
    <path d="M2 4.5 11 8v13l-9-3.5zm20 0L13 8v13l9-3.5zM6 3l6-2 6 2-6 2.4z" />
  ),
  'company-balila': (
    <>
      <circle cx="8" cy="6" r="3.5" /><circle cx="17" cy="9" r="2.6" />
      <path d="M2 10c2 0 6 .3 10 5 2-2 6-3 10-2-2 6-6 8-10 9C6 20 3 16 2 10Z" />
    </>
  ),
  'company-novin': <path d="M2 20V8l5-5v12zm7-6V2l6 8v12zm8 7V9l5-5v12z" />,
  'company-farda': (
    <>
      <path d="M3 14a9 9 0 0 1 18 0zm0 2h18l-2 2H5zm4 4h10l-2 2H9z"/>
      <path d="M11 5h2v10h-2z" fill="currentColor" transform="rotate(35 12 14)" />
    </>
  ),
  'company-mahan': <path fillRule="evenodd" d="m12 1 10 6v11l-10 5-10-5V7zm0 5-6 3.5V16l6 3.2 6-3.2V9.5zm0 3 3.5 2v4L12 17l-3.5-2v-4z" />,
  'company-sepehr': (
    <g transform="rotate(-35 12 12)">
      <ellipse cx="12" cy="12" rx="11" ry="4" fill="none" stroke="white" strokeWidth="1.8"/>
      <circle cx="12" cy="12" r="6.5"/>
    </g>
  ),
  'company-pars': <path d="M2 6h20l-4 4H6zm5 6h10l-4 4h-2zm-5 0h3l7 7 7-7h3L12 22z" />,
};

const colors: Record<string, string> = {
  'company-hesabi': 'bg-[#2447D8]', 'company-balila': 'bg-rose-500',
  'company-novin': 'bg-violet-600', 'company-farda': 'bg-amber-500',
  'company-mahan': 'bg-slate-700', 'company-sepehr': 'bg-sky-600',
  'company-pars': 'bg-emerald-600',
};

export function CompanyMark({ id, small = false }: { id: string; small?: boolean }) {
  const shape = marks[id as keyof typeof marks];
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center ${colors[id] ?? 'bg-[#2447D8]'} ${small ? 'size-[22px] rounded-[6px] ring-2 ring-white' : 'size-9 rounded-[10px]'}`}>
      {shape ? (
        <svg viewBox="0 0 24 24" fill="white" className={small ? 'size-[15px]' : 'size-[23px]'}>{shape}</svg>
      ) : <Building2 className="size-4 text-white" />}
    </span>
  );
}
