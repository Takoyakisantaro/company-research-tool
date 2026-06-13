import { supabase, Report } from '@/lib/supabase'
import Link from 'next/link'

export const revalidate = 0

export default async function ReportsPage() {
  const { data: reports, error } = await supabase
    .from('reports')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    return (
      <main className="min-h-screen bg-gray-50 p-8">
        <p className="text-red-500">データの取得に失敗しました</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-gray-800">レポート一覧</h1>
          <Link href="/" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition-colors">
            新しいレポートを作成
          </Link>
        </div>

        {reports.length === 0 ? (
          <div className="bg-white rounded-xl shadow p-12 text-center">
            <p className="text-gray-400 text-lg">レポートがまだありません</p>
            <Link href="/" className="text-indigo-600 mt-4 inline-block hover:underline">
              最初のレポートを作成する →
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {(reports as Report[]).map((report) => (
              <Link key={report.id} href={`/reports/${report.id}`}>
                <div className="bg-white rounded-xl shadow p-6 hover:shadow-md transition-shadow cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-gray-800">{report.company_name}</h2>
                      <p className="text-gray-500 text-sm mt-1 line-clamp-2">{report.content.summary}</p>
                    </div>
                    <div className="text-right ml-4 shrink-0">
                      <p className="text-xs text-gray-400">
                        {new Date(report.created_at).toLocaleDateString('ja-JP')}
                      </p>
                      <span className="text-indigo-600 text-sm mt-1 inline-block">詳細を見る →</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
