'use client'
export function MetricChart({ metric='bw' }:{ metric?:'bw'|'fp8'|'power'|'nvlink' }){
  const sourceMeta = [
    { label:'H100 SXM5', bw:3.35, fp8:0.989, power:700, nv:0.9, source:'https://www.nvidia.com/en-us/data-center/h100/', asOf:'2023-03-21' },
    { label:'B200 SXM', bw:8, fp8:1.9, power:1000, nv:1.8, source:'https://www.nvidia.com/en-us/data-center/b200/', asOf:'2024-03-18' },
    { label:'GB200 GPU', bw:8, fp8:2.5, power:1200, nv:1.8, source:'https://www.nvidia.com/en-us/data-center/gb200-nvl72/', asOf:'2024-11-18' },
    { label:'GB300 B300', bw:8, fp8:9, power:null, nv:1.8, source:'https://docs.nvidia.com/dgx/dgxb300-user-guide/introduction-to-dgxb300.html', asOf:'2026-08-16' },
    { label:'VR200 · Rubin', bw:22, fp8:17.5, power:null, nv:3.6, source:'https://www.nvidia.com/en-us/data-center/vera-rubin-nvl72/', asOf:'2026-08-16' },
  ]
  const maxBW = 22; const maxPower = 1200; const maxNV = 3.6
  const valFor = (r:any)=> metric==='power' ? (r.power ?? 0)/maxPower*100 : metric==='nvlink' ? r.nv/maxNV*100 : r.bw/maxBW*100
  return (
    <div className="space-y-2 p-2 border border-[#7fee64]/10 rounded bg-[#080b09]/70" data-testid="metric-chart" aria-label={`Metric chart ${metric} conceptual`}>
      <div className="flex justify-between text-[12px] text-white/70 font-mono"><span>{metric==='power' ? 'Published per-GPU power (unpublished shown as —)' : metric==='nvlink' ? 'NVLink bandwidth per GPU' : 'Memory bandwidth per GPU'}</span><span>0 → {metric==='power'?`${maxPower}W`: metric==='nvlink'?`${maxNV}TB/s`:`${maxBW}TB/s`}</span></div>
      {sourceMeta.map((r,i)=>(
        <div key={i} className="flex items-center gap-3 text-[12px] font-mono">
          <div className="w-[92px] text-white/80 truncate">{r.label}</div>
          <div className="flex-1 h-2.5 bg-[#0a1a00] rounded overflow-hidden"><div className="h-full rounded transition-all duration-700" style={{ width:`${valFor(r)}%`, background: metric==='power' ? '#2EE6D6' : '#7fee64' }} /></div>
          <div className="w-[76px] text-white/60 text-[12px]">{metric==='power'? (r.power == null ? '—' : `${r.power}W`) : `${metric==='nvlink'?r.nv:r.bw}TB/s`}</div>
        </div>
      ))}
      <div className="text-[12px] font-mono text-white/40 leading-[1.3]">GB300 per-GPU memory bandwidth and FP8 are derived from official 72-GPU rack and 8-GPU DGX totals. Vera Rubin values are preliminary. No unpublished TDP is guessed.</div>
    </div>
  )
}
