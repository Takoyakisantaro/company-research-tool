import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { supabase, ReportContent } from '@/lib/supabase'

const client = new Anthropic()

export async function POST(request: NextRequest) {
  try {
    const { companyName } = await request.json()

    if (!companyName) {
      return NextResponse.json({ error: '企業名を入力してください' }, { status: 400 })
    }

    const prompt = `あなたは企業調査の専門家です。「${companyName}」について詳しく調査し、以下のJSON形式でレポートを作成してください。

必ずWeb検索を使って最新情報を収集した上で、以下のJSON形式のみで回答してください（他のテキストは不要）：

{
  "summary": "企業の概要を200字程度で",
  "basic_info": {
    "industry": "業種・業界",
    "founded": "設立年",
    "headquarters": "本社所在地",
    "employees": "従業員数",
    "website": "公式WebサイトURL"
  },
  "business": "主要事業・サービスの詳細説明（300字程度）",
  "financials": "最新の売上高・利益・財務状況など（300字程度）",
  "recent_news": [
    "最新ニュース1（100字程度）",
    "最新ニュース2（100字程度）",
    "最新ニュース3（100字程度）"
  ],
  "risks": "主なリスク・課題（200字程度）",
  "outlook": "今後の見通し・成長戦略（200字程度）"
}`

    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4000,
      tools: [{ type: 'web_search_20250305', name: 'web_search' }],
      messages: [{ role: 'user', content: prompt }],
    })

    let reportJson = ''
    for (const block of response.content) {
      if (block.type === 'text') {
        reportJson += block.text
      }
    }

    // 最初の { から対応する } までを取り出す
    const start = reportJson.indexOf('{')
    if (start === -1) throw new Error('レポートの生成に失敗しました')
    let depth = 0
    let end = -1
    for (let i = start; i < reportJson.length; i++) {
      if (reportJson[i] === '{') depth++
      else if (reportJson[i] === '}') {
        depth--
        if (depth === 0) { end = i; break }
      }
    }
    if (end === -1) throw new Error('JSONの解析に失敗しました')

    const content: ReportContent = JSON.parse(reportJson.slice(start, end + 1))

    const { data, error } = await supabase
      .from('reports')
      .insert({ company_name: companyName, content })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ report: data })
  } catch (err) {
    console.error(err)
    return NextResponse.json(
      { error: 'レポートの生成中にエラーが発生しました' },
      { status: 500 }
    )
  }
}
