import clsx from 'clsx'

export function StatusBadge({ value }) {
  const map = {
    Active:    'bg-green-100 text-green-700',
    Inactive:  'bg-red-100 text-red-700',
    Scheduled: 'bg-sky-100 text-sky-700',
    Completed: 'bg-green-100 text-green-700',
    Cancelled: 'bg-red-100 text-red-700',
    Paid:      'bg-green-100 text-green-700',
    Pending:   'bg-amber-100 text-amber-700',
  }
  return <span className={clsx('badge', map[value] || 'bg-slate-100 text-slate-700')}>{value}</span>
}

export function ModeBadge({ value }) {
  return <span className="badge bg-slate-100 text-slate-700">{value}</span>
}

export function PageHeader({ title, subtitle, right }) {
  return (
    <div className="flex items-end justify-between mb-5">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
      </div>
      {right}
    </div>
  )
}
