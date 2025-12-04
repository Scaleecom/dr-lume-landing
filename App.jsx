import React, { useEffect, useMemo, useState } from 'react'
import { supabase } from './supabaseClient'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const emptyImport = {
  code: '',
  client: '',
  supplier: '',
  purchase_date: '',
  etd_date: '',
  eta_date: '',
  arrival_date: '',
  origin_port: '',
  dest_port: '',
  modal: '',
  incoterm: '',
  container_type: '',
  container_qty: '',
  wm: '',
  fx_usd_brl: '',
  status: 'planejada',
  notes: '',
}

const TAB_OPTIONS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'imports', label: 'Importações' },
  { id: 'items', label: 'Itens' },
  { id: 'compare', label: 'Comparar Importações' },
]

function numberOrZero(value) {
  const parsed = parseFloat(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/)
  const headers = lines.shift()?.split(',').map((h) => h.trim()) || []
  return lines
    .map((line) => line.split(',').map((v) => v.trim()))
    .map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index]])))
}

function computeImportTotals(imp) {
  const fx = numberOrZero(imp.fx_usd_brl)
  const items = imp.import_items || []
  const costs = imp.import_costs?.[0] || imp.import_costs || {}
  const totalFob = items.reduce(
    (acc, item) => acc + numberOrZero(item.amount_usd || item.unit_price_usd * item.qty) * fx,
    0,
  )
  const totalImport = numberOrZero(costs.total_import_brl)
  const extraCosts = totalImport - totalFob
  return { fx, totalFob, totalImport, extraCosts, costs }
}

function computeItemCost(item, imp) {
  const { fx, totalFob, totalImport, extraCosts } = computeImportTotals(imp)
  const qty = numberOrZero(item.qty)
  const itemFob = numberOrZero(item.amount_usd || item.unit_price_usd * item.qty) * fx
  const rateio = totalFob ? extraCosts * (itemFob / totalFob) : 0
  const custoUnit = qty > 0 ? ((item.amount_usd ? numberOrZero(item.amount_usd) * fx : itemFob) + rateio) / qty : 0
  return { custoUnit, itemFob, rateio, totalImport }
}

function sumTaxes(costs = {}) {
  const fields = [
    'impostos_entrada_brl',
    'ii_brl',
    'ipi_brl',
    'pis_brl',
    'cofins_brl',
    'icms_brl',
    'afrmm_brl',
    'siscomex_brl',
  ]
  return fields.reduce((acc, field) => acc + numberOrZero(costs[field]), 0)
}

const Card = ({ title, value, subtitle }) => (
  <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
    <p className="text-sm text-neutral-500">{title}</p>
    <p className="text-2xl font-semibold text-neutral-900">{value}</p>
    {subtitle && <p className="text-xs text-neutral-500">{subtitle}</p>}
  </div>
)

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      if (mode === 'login') {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password })
        if (signInError) throw signInError
        onAuth(data.session)
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({ email, password })
        if (signUpError) throw signUpError
        onAuth(data.session)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-slate-100 flex items-center justify-center px-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl border border-neutral-200">
        <div className="mb-6 text-center">
          <p className="text-xs font-semibold text-blue-700 uppercase tracking-[0.2em]">Import Control OS</p>
          <h1 className="mt-2 text-2xl font-bold text-neutral-900">Acesse o painel interno</h1>
          <p className="text-sm text-neutral-500">Autenticação com Supabase (email e senha)</p>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-700">Email</label>
            <input
              type="email"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-700">Senha</label>
            <input
              type="password"
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 text-white py-2 font-semibold hover:bg-blue-700 transition"
            disabled={loading}
          >
            {loading ? 'Conectando...' : mode === 'login' ? 'Entrar' : 'Criar conta'}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-neutral-600">
          {mode === 'login' ? 'Ainda não tem acesso?' : 'Já possui conta?'}{' '}
          <button className="text-blue-700 font-semibold" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
            {mode === 'login' ? 'Criar conta' : 'Fazer login'}
          </button>
        </p>
      </div>
    </div>
  )
}

function Dashboard({ imports }) {
  const metrics = useMemo(() => {
    if (!imports.length) return { running: 0, upcoming: 0, totalCost: 0, variation: 0 }
    const sorted = [...imports].sort((a, b) => new Date(a.purchase_date || 0) - new Date(b.purchase_date || 0))
    const running = sorted.filter((imp) => (imp.status || '').toLowerCase() !== 'concluida').length
    const upcoming = sorted.filter((imp) => imp.eta_date && new Date(imp.eta_date) >= new Date()).length
    const totals = sorted.map((imp) => computeImportTotals(imp).totalImport)
    const totalCost = totals.reduce((acc, value) => acc + value, 0)
    const prev = totals[totals.length - 2]
    const last = totals[totals.length - 1]
    const variation = prev ? (((last - prev) / prev) * 100).toFixed(1) : 0
    return { running, upcoming, totalCost, variation }
  }, [imports])

  const barData = imports.map((imp) => ({
    name: imp.code,
    Custo: computeImportTotals(imp).totalImport,
  }))

  const pieData = imports.map((imp) => {
    const costs = computeImportTotals(imp).costs
    return {
      name: imp.code,
      value: sumTaxes(costs),
    }
  })

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <Card title="Importações em andamento" value={metrics.running} />
        <Card title="Próximas a chegar (ETA futura)" value={metrics.upcoming} />
        <Card title="Custo total acumulado" value={`R$ ${metrics.totalCost.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}`} />
        <Card title="Variação vs importação anterior" value={`${metrics.variation}%`} subtitle="Baseado no total import_brl" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-neutral-800">Custo total por importação</h3>
            <span className="text-xs text-neutral-500">barras</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => `R$ ${Number(value).toLocaleString('pt-BR')}`} />
                <Legend />
                <Bar dataKey="Custo" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-neutral-800">Impostos por importação</h3>
            <span className="text-xs text-neutral-500">pizza</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie dataKey="value" data={pieData} cx="50%" cy="50%" outerRadius={90} label />
                <Tooltip formatter={(value) => `R$ ${Number(value).toLocaleString('pt-BR')}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}

function ImportList({ imports, onSelect, selectedId, onCsvUpload }) {
  const [statusFilter, setStatusFilter] = useState('todos')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const filtered = imports.filter((imp) => {
    const statusOk = statusFilter === 'todos' || (imp.status || '').toLowerCase() === statusFilter
    const purchase = imp.purchase_date ? new Date(imp.purchase_date) : null
    const startOk = startDate ? purchase >= new Date(startDate) : true
    const endOk = endDate ? purchase <= new Date(endDate) : true
    return statusOk && startOk && endOk
  })

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3 items-end justify-between">
        <div className="flex flex-wrap gap-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-neutral-600">Status</label>
            <select
              className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="todos">Todos</option>
              <option value="planejada">Planejada</option>
              <option value="em andamento">Em andamento</option>
              <option value="concluida">Concluída</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-neutral-600">Data inicial</label>
            <input type="date" className="rounded-lg border border-neutral-300 px-3 py-2 text-sm" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-neutral-600">Data final</label>
            <input type="date" className="rounded-lg border border-neutral-300 px-3 py-2 text-sm" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
        </div>
        <label className="text-sm font-semibold text-blue-700 cursor-pointer">
          Importar CSV (imports)
          <input type="file" accept=".csv" className="hidden" onChange={(e) => onCsvUpload(e.target.files?.[0], 'imports')} />
        </label>
      </div>
      <div className="overflow-auto rounded-xl border border-neutral-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-neutral-50 text-neutral-600">
            <tr>
              <th className="px-4 py-2">Código</th>
              <th className="px-4 py-2">Cliente</th>
              <th className="px-4 py-2">ETA</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Custo total</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((imp) => {
              const { totalImport } = computeImportTotals(imp)
              return (
                <tr
                  key={imp.id}
                  className={`cursor-pointer border-t border-neutral-100 hover:bg-blue-50 ${selectedId === imp.id ? 'bg-blue-50' : 'bg-white'}`}
                  onClick={() => onSelect(imp)}
                >
                  <td className="px-4 py-2 font-semibold text-neutral-800">{imp.code}</td>
                  <td className="px-4 py-2 text-neutral-600">{imp.client}</td>
                  <td className="px-4 py-2 text-neutral-600">{imp.eta_date || '-'} </td>
                  <td className="px-4 py-2"><span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold capitalize text-neutral-700">{imp.status}</span></td>
                  <td className="px-4 py-2 text-neutral-800">R$ {totalImport.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function ImportDetail({ imp, onCsvUpload }) {
  const [tab, setTab] = useState('items')
  if (!imp) return <div className="rounded-xl border border-dashed border-neutral-200 p-8 text-neutral-500">Selecione uma importação para ver detalhes.</div>

  const { costs, totalImport, totalFob, extraCosts } = computeImportTotals(imp)
  const leadTime = imp.purchase_date && imp.arrival_date ? Math.round((new Date(imp.arrival_date) - new Date(imp.purchase_date)) / (1000 * 60 * 60 * 24)) : null

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs text-blue-700 font-semibold uppercase tracking-[0.2em]">{imp.code}</p>
          <h3 className="text-xl font-semibold text-neutral-900">{imp.client || 'Cliente não informado'}</h3>
          <p className="text-sm text-neutral-600">Fornecedor: {imp.supplier || 'N/A'} · ETA {imp.eta_date || '-'} · Status {imp.status}</p>
        </div>
        <label className="text-sm font-semibold text-blue-700 cursor-pointer">
          Importar itens (CSV)
          <input type="file" accept=".csv" className="hidden" onChange={(e) => onCsvUpload(e.target.files?.[0], 'import_items', imp.id)} />
        </label>
      </div>

      <div className="mt-4 flex gap-3 border-b border-neutral-200 text-sm font-semibold text-neutral-600">
        {['items', 'costs', 'reports'].map((key) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`pb-2 ${tab === key ? 'border-b-2 border-blue-600 text-blue-700' : ''}`}
          >
            {key === 'items' ? 'Itens' : key === 'costs' ? 'Custos/Tributos' : 'Relatórios'}
          </button>
        ))}
      </div>

      {tab === 'items' && (
        <div className="mt-4 overflow-auto rounded-lg border border-neutral-100">
          <table className="min-w-full text-sm">
            <thead className="bg-neutral-50 text-neutral-600">
              <tr>
                <th className="px-4 py-2">SKU</th>
                <th className="px-4 py-2">Descrição</th>
                <th className="px-4 py-2">Qtd</th>
                <th className="px-4 py-2">FOB (BRL)</th>
                <th className="px-4 py-2">Rateio custos</th>
                <th className="px-4 py-2">Custo unitário estimado</th>
              </tr>
            </thead>
            <tbody>
              {(imp.import_items || []).map((item) => {
                const { custoUnit, itemFob, rateio } = computeItemCost(item, imp)
                return (
                  <tr key={item.id} className="border-t border-neutral-100">
                    <td className="px-4 py-2 font-semibold text-neutral-800">{item.sku}</td>
                    <td className="px-4 py-2 text-neutral-600">{item.description || '-'}</td>
                    <td className="px-4 py-2 text-neutral-600">{item.qty}</td>
                    <td className="px-4 py-2 text-neutral-600">R$ {itemFob.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</td>
                    <td className="px-4 py-2 text-neutral-600">R$ {rateio.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</td>
                    <td className="px-4 py-2 font-semibold text-neutral-900">R$ {custoUnit.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'costs' && (
        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3 text-sm">
          {Object.entries({
            'Frete internacional': costs.freight_intl_brl,
            'Taxas alfandegárias': costs.customs_fees_brl,
            'Custos operacionais': costs.operational_costs_brl,
            'Frete interno': costs.inland_freight_brl,
            Extras: costs.extra_brl,
            'Impostos de entrada': costs.impostos_entrada_brl,
            II: costs.ii_brl,
            IPI: costs.ipi_brl,
            PIS: costs.pis_brl,
            COFINS: costs.cofins_brl,
            ICMS: costs.icms_brl,
            AFRMM: costs.afrmm_brl,
            SISCOMEX: costs.siscomex_brl,
            'Total importação (BRL)': costs.total_import_brl,
          }).map(([label, value]) => (
            <div key={label} className="rounded-lg border border-neutral-200 p-3 bg-neutral-50">
              <p className="text-xs text-neutral-500">{label}</p>
              <p className="text-base font-semibold text-neutral-800">{value ? `R$ ${numberOrZero(value).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}` : '-'}
              </p>
            </div>
          ))}
          <label className="text-sm font-semibold text-blue-700 cursor-pointer">
            Importar custos (CSV)
            <input type="file" accept=".csv" className="hidden" onChange={(e) => onCsvUpload(e.target.files?.[0], 'import_costs', imp.id)} />
          </label>
        </div>
      )}

      {tab === 'reports' && (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-neutral-200 p-4 bg-neutral-50">
            <h4 className="font-semibold text-neutral-900 mb-2">Resumo de custos</h4>
            <p className="text-sm text-neutral-700">Total FOB: R$ {totalFob.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</p>
            <p className="text-sm text-neutral-700">Custos adicionais: R$ {extraCosts.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</p>
            <p className="text-sm text-neutral-700">Total importação: R$ {totalImport.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</p>
          </div>
          <div className="rounded-lg border border-neutral-200 p-4 bg-neutral-50">
            <h4 className="font-semibold text-neutral-900 mb-2">Lead time</h4>
            <p className="text-sm text-neutral-700">Compra: {imp.purchase_date || '-'}</p>
            <p className="text-sm text-neutral-700">Chegada: {imp.arrival_date || '-'}</p>
            <p className="text-sm text-neutral-700">Lead time (dias): {leadTime ?? 'N/A'}</p>
          </div>
        </div>
      )}
    </div>
  )
}

function ItemsTable({ imports, onCsvUpload }) {
  const [query, setQuery] = useState('')
  const flatItems = imports.flatMap((imp) => (imp.import_items || []).map((item) => ({ ...item, importRef: imp })))
  const filtered = flatItems.filter((item) => item.sku?.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="space-y-1">
          <label className="text-xs font-medium text-neutral-600">Buscar por SKU</label>
          <input
            type="search"
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            placeholder="Ex: SKU-123"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <label className="text-sm font-semibold text-blue-700 cursor-pointer">
          Importar CSV (import_items)
          <input type="file" accept=".csv" className="hidden" onChange={(e) => onCsvUpload(e.target.files?.[0], 'import_items')} />
        </label>
      </div>
      <div className="overflow-auto rounded-xl border border-neutral-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-neutral-50 text-neutral-600">
            <tr>
              <th className="px-4 py-2">SKU</th>
              <th className="px-4 py-2">Importação</th>
              <th className="px-4 py-2">Qtd</th>
              <th className="px-4 py-2">FOB (BRL)</th>
              <th className="px-4 py-2">Rateio</th>
              <th className="px-4 py-2">Custo unitário</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => {
              const { custoUnit, itemFob, rateio } = computeItemCost(item, item.importRef)
              return (
                <tr key={`${item.id}-${item.sku}`} className="border-t border-neutral-100">
                  <td className="px-4 py-2 font-semibold text-neutral-900">{item.sku}</td>
                  <td className="px-4 py-2 text-neutral-600">{item.importRef.code}</td>
                  <td className="px-4 py-2 text-neutral-600">{item.qty}</td>
                  <td className="px-4 py-2 text-neutral-600">R$ {itemFob.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</td>
                  <td className="px-4 py-2 text-neutral-600">R$ {rateio.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</td>
                  <td className="px-4 py-2 font-semibold text-neutral-900">R$ {custoUnit.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function CompareImports({ imports }) {
  const [firstId, setFirstId] = useState('')
  const [secondId, setSecondId] = useState('')

  const first = imports.find((i) => i.id === firstId)
  const second = imports.find((i) => i.id === secondId)

  const buildMetrics = (imp) => {
    if (!imp) return null
    const { totalImport, totalFob } = computeImportTotals(imp)
    const costs = computeImportTotals(imp).costs
    const leadTime = imp.purchase_date && imp.arrival_date ? Math.round((new Date(imp.arrival_date) - new Date(imp.purchase_date)) / (1000 * 60 * 60 * 24)) : null
    const totalCbm = imp.import_items?.reduce((acc, item) => acc + numberOrZero(item.cbm_total), 0) || 0
    const totalQty = imp.import_items?.reduce((acc, item) => acc + numberOrZero(item.qty), 0) || 0
    const taxes = sumTaxes(costs)
    return {
      totalImport,
      taxes,
      leadTime,
      costPerCbm: totalCbm ? totalImport / totalCbm : 0,
      costPerUnit: totalQty ? totalImport / totalQty : 0,
      totalFob,
    }
  }

  const firstMetrics = buildMetrics(first)
  const secondMetrics = buildMetrics(second)

  const MetricCard = ({ label, a, b }) => (
    <div className="rounded-lg border border-neutral-200 bg-white p-3 text-sm">
      <p className="text-xs text-neutral-500">{label}</p>
      <div className="mt-1 flex items-center gap-2">
        <span className="flex-1 font-semibold text-neutral-900">{a ?? '-'}</span>
        <span className="text-neutral-400 text-xs">vs</span>
        <span className="flex-1 text-right font-semibold text-neutral-900">{b ?? '-'}</span>
      </div>
    </div>
  )

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1">
          <label className="text-xs font-medium text-neutral-600">Importação A</label>
          <select className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm" value={firstId} onChange={(e) => setFirstId(e.target.value)}>
            <option value="">Selecione...</option>
            {imports.map((imp) => (
              <option key={imp.id} value={imp.id}>{imp.code}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-neutral-600">Importação B</label>
          <select className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm" value={secondId} onChange={(e) => setSecondId(e.target.value)}>
            <option value="">Selecione...</option>
            {imports.map((imp) => (
              <option key={imp.id} value={imp.id}>{imp.code}</option>
            ))}
          </select>
        </div>
      </div>

      {firstMetrics && secondMetrics && (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          <MetricCard
            label="Custo total"
            a={firstMetrics.totalImport ? `R$ ${firstMetrics.totalImport.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}` : '-'}
            b={secondMetrics.totalImport ? `R$ ${secondMetrics.totalImport.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}` : '-'}
          />
          <MetricCard
            label="Impostos"
            a={firstMetrics.taxes ? `R$ ${firstMetrics.taxes.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}` : '-'}
            b={secondMetrics.taxes ? `R$ ${secondMetrics.taxes.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}` : '-'}
          />
          <MetricCard label="Lead time (dias)" a={firstMetrics.leadTime} b={secondMetrics.leadTime} />
          <MetricCard
            label="Custo por CBM"
            a={firstMetrics.costPerCbm ? `R$ ${firstMetrics.costPerCbm.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}` : '-'}
            b={secondMetrics.costPerCbm ? `R$ ${secondMetrics.costPerCbm.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}` : '-'}
          />
          <MetricCard
            label="Custo por unidade"
            a={firstMetrics.costPerUnit ? `R$ ${firstMetrics.costPerUnit.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}` : '-'}
            b={secondMetrics.costPerUnit ? `R$ ${secondMetrics.costPerUnit.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}` : '-'}
          />
          <MetricCard
            label="FOB total (BRL)"
            a={firstMetrics.totalFob ? `R$ ${firstMetrics.totalFob.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}` : '-'}
            b={secondMetrics.totalFob ? `R$ ${secondMetrics.totalFob.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}` : '-'}
          />
        </div>
      )}
    </div>
  )
}

function ImportForm({ onSave }) {
  const [form, setForm] = useState(emptyImport)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    await onSave(form)
    setForm(emptyImport)
    setLoading(false)
  }

  return (
    <form className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm space-y-3" onSubmit={handleSubmit}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-blue-700 uppercase tracking-[0.2em]">Nova importação</p>
          <h4 className="text-lg font-semibold">Cadastro rápido</h4>
        </div>
        <button type="submit" className="rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-semibold hover:bg-blue-700" disabled={loading}>
          {loading ? 'Salvando...' : 'Salvar'}
        </button>
      </div>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 text-sm">
        {[
          { key: 'code', label: 'Código', required: true },
          { key: 'client', label: 'Cliente' },
          { key: 'supplier', label: 'Fornecedor' },
          { key: 'purchase_date', label: 'Data de compra', type: 'date' },
          { key: 'eta_date', label: 'ETA', type: 'date' },
          { key: 'arrival_date', label: 'Chegada', type: 'date' },
          { key: 'fx_usd_brl', label: 'FX USD/BRL', type: 'number', step: '0.0001' },
          { key: 'status', label: 'Status' },
        ].map((field) => (
          <div key={field.key} className="space-y-1">
            <label className="text-xs text-neutral-600">{field.label}</label>
            <input
              required={field.required}
              type={field.type || 'text'}
              step={field.step}
              value={form[field.key]}
              onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2"
            />
          </div>
        ))}
      </div>
    </form>
  )
}

export default function App() {
  const [session, setSession] = useState(null)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [imports, setImports] = useState([])
  const [selectedImport, setSelectedImport] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })
    return () => {
      listener?.subscription.unsubscribe()
    }
  }, [])

  const loadImports = async () => {
    if (!session) return
    setLoading(true)
    const { data, error } = await supabase.from('imports').select('*, import_items(*), import_costs(*)').order('purchase_date', { ascending: true })
    if (error) {
      console.error(error)
    } else {
      setImports(data || [])
      setSelectedImport((prev) => (prev ? data?.find((item) => item.id === prev.id) : null))
    }
    setLoading(false)
  }

  useEffect(() => {
    loadImports()
  }, [session])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setSession(null)
  }

  const handleSaveImport = async (form) => {
    const payload = { ...form, container_qty: form.container_qty ? Number(form.container_qty) : null, wm: form.wm ? Number(form.wm) : null }
    const { error } = await supabase.from('imports').insert(payload)
    if (error) {
      setMessage(error.message)
    } else {
      setMessage('Importação criada!')
      loadImports()
    }
  }

  const handleCsvUpload = async (file, table, importId) => {
    if (!file) return
    const text = await file.text()
    const rows = parseCsv(text)
    const payload = rows.map((row) => {
      const numericFields = [
        'container_qty',
        'wm',
        'fx_usd_brl',
        'qty',
        'unit_price_usd',
        'amount_usd',
        'qty_per_ctn',
        'ctn_qty',
        'cbm_per_ctn',
        'cbm_total',
        'planned_sell_price_brl',
        'freight_intl_brl',
        'customs_fees_brl',
        'operational_costs_brl',
        'inland_freight_brl',
        'extra_brl',
        'impostos_entrada_brl',
        'ii_brl',
        'ipi_brl',
        'pis_brl',
        'cofins_brl',
        'icms_brl',
        'afrmm_brl',
        'siscomex_brl',
        'total_import_brl',
      ]
      const parsedRow = { ...row }
      numericFields.forEach((field) => {
        if (field in parsedRow) parsedRow[field] = numberOrZero(parsedRow[field])
      })
      if (importId) parsedRow.import_id = importId
      return parsedRow
    })
    const { error } = await supabase.from(table).upsert(payload)
    if (error) {
      setMessage(error.message)
    } else {
      setMessage('CSV importado com sucesso!')
      loadImports()
    }
  }

  if (!session) return <AuthScreen onAuth={setSession} />

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 text-neutral-900">
      <header className="border-b border-neutral-200 bg-white/80 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-blue-700 uppercase tracking-[0.2em]">Import Control OS</p>
            <h1 className="text-xl font-bold">Operações e custos de importação</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-neutral-500">{session?.user?.email}</span>
            <button onClick={handleLogout} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm hover:bg-neutral-50">Sair</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          {TAB_OPTIONS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${activeTab === tab.id ? 'bg-blue-600 text-white shadow' : 'bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-50'}`}
            >
              {tab.label}
            </button>
          ))}
          {message && <span className="text-sm text-green-700">{message}</span>}
        </div>

        {loading && <div className="text-sm text-neutral-500">Carregando dados das importações...</div>}

        {!loading && activeTab === 'dashboard' && <Dashboard imports={imports} />}

        {!loading && activeTab === 'imports' && (
          <div className="space-y-4">
            <ImportForm onSave={handleSaveImport} />
            <ImportList imports={imports} onSelect={setSelectedImport} selectedId={selectedImport?.id} onCsvUpload={handleCsvUpload} />
            <ImportDetail imp={selectedImport} onCsvUpload={handleCsvUpload} />
          </div>
        )}

        {!loading && activeTab === 'items' && <ItemsTable imports={imports} onCsvUpload={handleCsvUpload} />}

        {!loading && activeTab === 'compare' && <CompareImports imports={imports} />}
      </main>
    </div>
  )
}
