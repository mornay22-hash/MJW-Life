export const dynamic = 'force-dynamic'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { AlertTriangle, DollarSign, Clock, FileX, Zap, Moon, Plus, ArrowRight, TrendingUp } from 'lucide-react'
import { format, isPast, isToday, isTomorrow } from 'date-fns'
import type { LifeItem, MoneyItem, PeopleFollowup } from '@/types'

function StatCard({
  title, count, icon: Icon, color, href, sub, urgent,
}: {
  title: string
  count: number
  icon: React.ElementType
  color: string
  href: string
  sub?: string
  urgent?: boolean
}) {
  return (
    <Link
      href={href}
      className={`card block hover:border-radar-muted transition-all group relative overflow-hidden ${
        urgent && count > 0 ? 'border-red-900/60' : ''
      }`}
    >
      {urgent && count > 0 && (
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-red-500 to-orange-500" />
      )}
      <div className="flex items-start justify-between mb-3">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}>
          <Icon className="w-4 h-4" />
        </div>
        <ArrowRight className="w-4 h-4 text-gray-700 group-hover:text-gray-400 transition-colors mt-0.5" />
      </div>
      <div className={`text-3xl font-bold mb-1 ${urgent && count > 0 ? 'text-red-400' : 'text-white'}`}>
        {count}
      </div>
      <div className="text-sm text-gray-500 leading-tight">{title}</div>
      {sub && <div className="text-xs text-gray-700 mt-1.5">{sub}</div>}
    </Link>
  )
}

function PriorityPill({ priority }: { priority: string }) {
  const styles: Record<string, string> = {
    critical: 'bg-red-950 text-red-400 border-red-900',
    high: 'bg-orange-950 text-orange-400 border-orange-900',
    medium: 'bg-yellow-950 text-yellow-400 border-yellow-900',
    low: 'bg-green-950 text-green-400 border-green-900',
  }
  return (
    <span className={`text-xs px-1.5 py-0.5 rounded border capitalize flex-shrink-0 ${styles[priority] ?? ''}`}>
      {priority}
    </span>
  )
}

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [lifeItemsRes, moneyItemsRes, followupsRes, docsRes] = await Promise.all([
    supabase.from('life_items').select('*').eq('user_id', user!.id).neq('status', 'done').neq('status', 'parked'),
    supabase.from('money_items').select('*').eq('user_id', user!.id).neq('status', 'paid'),
    supabase.from('people_followups').select('*').eq('user_id', user!.id).neq('status', 'closed'),
    supabase.from('documents').select('id').eq('user_id', user!.id),
  ])

  const items: LifeItem[] = lifeItemsRes.data ?? []
  const money: MoneyItem[] = moneyItemsRes.data ?? []
  const followupList: PeopleFollowup[] = followupsRes.data ?? []
  const docCount = docsRes.data?.length ?? 0

  const needsAttention = items.filter(i =>
    i.priority === 'critical' ||
    i.priority === 'high' ||
    i.status === 'needs_action' ||
    (i.due_date && (isToday(new Date(i.due_date)) || isPast(new Date(i.due_date))))
  )

  const overdueFollowups = followupList.filter(
    f => f.next_followup_date && isPast(new Date(f.next_followup_date))
  )
  const waitingTotal = items.filter(i => i.status === 'waiting').length + overdueFollowups.length

  const moneyAtRisk = money.filter(m => m.due_date && (isToday(new Date(m.due_date)) || isPast(new Date(m.due_date))))
  const totalExposure = money.reduce((s, m) => s + (m.amount ?? 0), 0)

  const quickWins = items.filter(i => i.priority === 'low' || i.priority === 'medium').slice(0, 5)

  // Priority list: critical first, then due today, then high
  const priorityItems = [...items]
    .sort((a, b) => {
      const order = { critical: 0, high: 1, medium: 2, low: 3 }
      const aScore = (order[a.priority as keyof typeof order] ?? 4) * 10 +
        (a.due_date && isPast(new Date(a.due_date)) ? -5 : 0)
      const bScore = (order[b.priority as keyof typeof order] ?? 4) * 10 +
        (b.due_date && isPast(new Date(b.due_date)) ? -5 : 0)
      return aScore - bScore
    })
    .slice(0, 8)

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">{greeting}.</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {format(new Date(), 'EEEE, d MMMM yyyy')}
          </p>
        </div>
        <Link href="/capture" className="btn-primary flex items-center gap-1.5">
          <Plus className="w-4 h-4" />
          Capture
        </Link>
      </div>

      {/* Critical alert banner */}
      {needsAttention.filter(i => i.priority === 'critical').length > 0 && (
        <Link href="/radar?filter=critical" className="block card bg-red-950/20 border-red-900/60 hover:border-red-700/60 transition-colors">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
            <p className="text-sm text-red-300 font-medium">
              {needsAttention.filter(i => i.priority === 'critical').length} critical item{needsAttention.filter(i => i.priority === 'critical').length !== 1 ? 's' : ''} need your attention
            </p>
            <ArrowRight className="w-4 h-4 text-red-600 ml-auto flex-shrink-0" />
          </div>
        </Link>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <StatCard
          title="Needs attention today"
          count={needsAttention.length}
          icon={AlertTriangle}
          color="bg-red-950 text-red-400"
          href="/radar"
          urgent
        />
        <StatCard
          title="Money at risk"
          count={moneyAtRisk.length}
          icon={DollarSign}
          color="bg-orange-950 text-orange-400"
          href="/money"
          sub={totalExposure > 0 ? `R${totalExposure.toLocaleString()} total open` : undefined}
          urgent
        />
        <StatCard
          title="Waiting on someone"
          count={waitingTotal}
          icon={Clock}
          color="bg-yellow-950 text-yellow-400"
          href="/followups"
          sub={overdueFollowups.length > 0 ? `${overdueFollowups.length} overdue` : undefined}
        />
        <StatCard
          title="Quick wins"
          count={quickWins.length}
          icon={Zap}
          color="bg-green-950 text-green-400"
          href="/weekend"
        />
        <StatCard
          title="Documents stored"
          count={docCount}
          icon={FileX}
          color="bg-blue-950 text-blue-400"
          href="/documents"
        />
        <StatCard
          title="Weekend mode"
          count={items.length}
          icon={Moon}
          color="bg-purple-950 text-purple-400"
          href="/weekend"
          sub="Plan your priorities"
        />
      </div>

      {/* Priority action list */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-gold-400" />
            <h2 className="text-sm font-semibold text-white">Priority list</h2>
          </div>
          <Link href="/radar" className="text-xs text-gray-500 hover:text-gold-400 transition-colors">
            View board →
          </Link>
        </div>

        {priorityItems.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-600 text-sm">Nothing to action. Life is good.</p>
            <Link href="/capture" className="text-gold-500 text-sm hover:underline mt-1 inline-block">
              Capture something →
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-radar-border">
            {priorityItems.map(item => {
              const isOver = item.due_date && isPast(new Date(item.due_date))
              const isToday_ = item.due_date && isToday(new Date(item.due_date))
              const isTomorrow_ = item.due_date && isTomorrow(new Date(item.due_date))
              const dateLabel = isOver ? 'Overdue' : isToday_ ? 'Today' : isTomorrow_ ? 'Tomorrow' : item.due_date ? format(new Date(item.due_date), 'd MMM') : null

              return (
                <Link
                  key={item.id}
                  href="/radar"
                  className="flex items-center gap-3 py-2.5 hover:bg-radar-surface transition-colors rounded-lg px-2 -mx-2 group"
                >
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                    item.priority === 'critical' ? 'bg-red-400' :
                    item.priority === 'high' ? 'bg-orange-400' :
                    item.priority === 'medium' ? 'bg-yellow-400' : 'bg-green-400'
                  }`} />
                  <span className="text-sm text-gray-300 flex-1 truncate min-w-0">{item.title}</span>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <PriorityPill priority={item.priority} />
                    {dateLabel && (
                      <span className={`text-xs font-mono hidden sm:inline ${isOver ? 'text-red-400' : isToday_ ? 'text-orange-400' : 'text-gray-600'}`}>
                        {dateLabel}
                      </span>
                    )}
                    {item.amount && (
                      <span className="text-xs text-gold-600 font-mono hidden md:inline">
                        R{item.amount.toLocaleString()}
                      </span>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>

      {/* Money snapshot */}
      {money.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-gold-400" />
              <h2 className="text-sm font-semibold text-white">Money snapshot</h2>
            </div>
            <Link href="/money" className="text-xs text-gray-500 hover:text-gold-400 transition-colors">
              Full view →
            </Link>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-sm text-gray-500">Total open exposure</span>
            <span className="text-lg font-bold text-gold-400 font-mono">R{totalExposure.toLocaleString()}</span>
          </div>
          {moneyAtRisk.length > 0 && (
            <div className="mt-2 pt-2 border-t border-radar-border">
              {moneyAtRisk.slice(0, 3).map(m => (
                <div key={m.id} className="flex items-center justify-between py-1.5">
                  <span className="text-xs text-red-300">{m.title}</span>
                  <span className="text-xs font-mono text-red-400">R{m.amount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
