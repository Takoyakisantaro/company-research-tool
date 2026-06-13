import { supabase, Report } from '@/lib/supabase'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const { data: report, error } = await supabase
    .from('reports')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !report) {
    notFound()
  }

  const r = report as Report
  const c = r.content

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/reports" className="text-indigo-600 hover:underline text-sm">
            ← レポート一覧
          </Link>
          <span className="text-gray-400 text-sm">
            {new Date(r.created_at).toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
        </div>

        <h1 className="text-3xl font-bold text-gray-800 mb-2">{r.company_name}</h1>
        <p className="text-gray-600 mb-8">{c.summary}</p>

        <div className="grid grid-cols-2 gap-4 mb-6 sm:grid-cols-3">
          {[
            { label: '業種', value: c.basic_info.industry },
            { label: '設立', value: c.basic_info.founded },
            { label: '本社', value: c.basic_info.headquarters },
            { label: '従業員数', value: c.basic_info.employees },
            { label: 'Webサイト', value: c.basic_info.website },
          ].map((item) => (
            <div key={item.label} className="bg-white rounded-xl shadow p-4">
              <p className="text-xs text-gray-400 mb-1">{item.label}</p>
              <p className="text-sm font-medium text-gray-800">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <Section title="事業内容" content={c.business} />
          <Section title="財務情報" content={c.financials} />

          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">最新ニュース</h2>
            <ul className="space-y-2">
              {c.recent_news.map((news, i) => (
                <li key={i} className="flex gap-2 text-gray-700 text-sm">
                  <span className="text-indigo-400 shrink-0">▶</span>
                  <span>{news}</span>
                </li>
              ))}
            </ul>
          </div>

          <Section title="リスク・課題" content={c.risks} />
          <Section title="今後の見通し" content={c.outlook} />
        </div>

        <div className="mt-8 text-center">
          <Link href="/" className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium">
            別の企業を調査する
          </Link>
        </div>
      </div>
    </main>
  )
}

function Section({ title, content }: { title: string; content: string }) {
  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-3">{title}</h2>
      <p className="text-gray-700 text-sm leading-relaxed">{content}</p>
    </div>
  )
}
