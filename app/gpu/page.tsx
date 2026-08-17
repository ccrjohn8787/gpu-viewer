'use client'
import { GPUSelector } from '@/components/ui/GPUSelector'
import Link from 'next/link'
export default function GPUHub(){
  return (
    <div className="min-h-screen bg-[#0d180a] text-[#7fee64]/80 font-mono">
      <GPUSelector />
      <div className="p-6 space-y-2">
        <h1 className="text-[16px] text-[#d8f9d9]">GPU Viewer — H100 → GB300 → Vera Rubin</h1>
        <div className="flex flex-wrap gap-2">
          {['h100-sxm5','b200-sxm','blackwell-gb200','gb300-blackwell-ultra','vera-rubin-vr200'].map(id=><Link key={id} href={`/gpu/${id}`} className="px-3 py-1 border border-[#7fee64]/30 rounded text-[12px]">{id}</Link>)}
        </div>
        <div className="text-[11px] text-white/40">Official product hierarchy: GPU → Superchip → Compute tray → NVL72 rack. GB300 adds 288GB HBM3E per B300 GPU; Vera Rubin adds 288GB HBM4, 22TB/s, 224 SMs, and NVLink 6. VR200 is this viewer’s alias for NVIDIA’s Rubin GPU generation.</div>
      </div>
    </div>
  )
}
