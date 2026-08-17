'use client'
import { palette } from '@/lib/materials/palette'
import { getRackSafe, getSuperchipSafe, getSpecSafe } from '@/lib/definitions'
import { RoundedBox } from '@react-three/drei'
import type { ReactNode } from 'react'

function RackStatsShell({ title, accent, children }: { title:string, accent:string, children:ReactNode }){
  return (
    <div data-testid="rack-stats">
      <div className="hidden md:block absolute top-2 right-2 max-w-[410px] text-[12px] bg-black/78 border p-2 rounded text-white/75 font-mono leading-[1.35] pointer-events-auto backdrop-blur-sm" style={{borderColor:accent}}>
        <div className="font-semibold" style={{color:accent}}>{title}</div>
        {children}
      </div>
      <details className="md:hidden absolute bottom-9 left-2 right-2 text-[12px] bg-black/85 border rounded text-white/80 font-mono pointer-events-auto backdrop-blur-sm z-20" style={{borderColor:accent}}>
        <summary className="cursor-pointer px-2 py-1.5 font-semibold" style={{color:accent}}>Rack facts · tap to expand</summary>
        <div className="px-2 pb-2 max-h-36 overflow-y-auto leading-[1.35]">{children}</div>
      </details>
    </div>
  )
}

export function NVL72Rack({ specId, workloadActiveIds, selected }: { specId?:string, workloadActiveIds?:string[], selected?:string }){
  // @ts-ignore rack safe may be null
  const rack: any = getRackSafe(specId ?? 'blackwell-gb200') as any ?? getRackSafe('blackwell-gb200') as any
  const isRubin = specId==='vera-rubin-vr200'
  const gpuColor = isRubin ? '#8fe8ff' : palette.package
  const dim = !!workloadActiveIds?.length
  const trayCount = rack?.trayCount ?? 18
  const gpusPerTray = rack?.gpusPerTray ?? (rack?.totalGPUs ? Math.ceil(rack.totalGPUs/trayCount) : 4)

  return (
    <group userData={{ testId: 'rack-nvl72' }}>
      {/* Cabinet rails make the rack read as one system instead of unrelated slabs. */}
      {[-2.35,2.35].map((x)=>(
        <mesh key={`rail-${x}`} position={[x,3.65,-0.15] as any} userData={{ testId:`rack-rail-${x}` }}>
          <boxGeometry args={[0.12,12.4,2.55] as any} />
          <meshStandardMaterial color="#26342e" metalness={0.55} roughness={0.45} />
        </mesh>
      ))}
      {/* spine */}
      <group position={[1.9,2.4,0] as any} userData={{ testId: 'rack-spine-group' }}>
        <group userData={{ testId: 'rack-spine-mesh' }}><mesh userData={{ testId: 'rack-spine' }}><boxGeometry args={[0.18,6.2,0.32] as any} /><meshStandardMaterial color={(palette as any).rackSpine ?? "#2a2a2a"} /></mesh></group>
        <group position={[0.18,0,0] as any} userData={{ testId: 'spine-nvlink' }}><mesh userData={{ testId: 'spine-nvlink-mesh' }}><boxGeometry args={[0.06,5.8,0.04] as any} /><meshStandardMaterial color={palette.nvlinkPulse} emissive={palette.nvlinkPulse} emissiveIntensity={0.6} /></mesh></group>
      </group>

      {Array.from({length: trayCount}).map((_,trayIdx)=>{
        const y = trayIdx*0.34
        const activeTray = !selected || selected==='rack' || (selected as any)==='tray'
        return (
          <group key={trayIdx} position={[0,y,0] as any} userData={{ testId: `tray-${trayIdx}` }}>
            <group userData={{ testId: `tray-box-${trayIdx}` }}>
              <RoundedBox args={[4.2,0.18,2.2] as any} radius={0.03} userData={{ testId: `tray-mesh-${trayIdx}` }}>
                <meshStandardMaterial color="#29483b" metalness={0.45} roughness={0.5} transparent={dim && !activeTray} opacity={dim && !activeTray?0.3:0.94} />
              </RoundedBox>
            </group>
            {/* Grace CPUs – 2 per tray */}
            <group position={[-1.1,0.14,0.4] as any} userData={{ testId: `grace-cpu-${trayIdx}-0` }}>
              <group userData={{ testId: `grace-mesh-${trayIdx}-0` }}><mesh userData={{ testId: `grace-${trayIdx}-0` }}><boxGeometry args={[0.72,0.08,0.54] as any} /><meshStandardMaterial color="#112233" emissive={selected==='grace-cpu' || workloadActiveIds?.includes('grace-cpu')?"#0ec7ff":"black"} emissiveIntensity={0.4} /></mesh></group>
            </group>
            <group position={[-1.1,0.14,-0.4] as any} userData={{ testId: `grace-cpu-${trayIdx}-1` }}>
              <group userData={{ testId: `grace-mesh-${trayIdx}-1` }}><mesh userData={{ testId: `grace-${trayIdx}-1` }}><boxGeometry args={[0.72,0.08,0.54] as any} /><meshStandardMaterial color="#112233" emissive={selected==='grace-cpu'?"#0ec7ff":"black"} emissiveIntensity={0.4} /></mesh></group>
            </group>
            {/* 4 Blackwell / Rubin GPUs per tray */}
            {Array.from({length: gpusPerTray}).map((__,gpuIdx)=>{
              const active = selected==='gpu' || selected==='gpc' || selected==='tensor-core' || workloadActiveIds?.includes('gpc') || workloadActiveIds?.includes('sm')
              const xoff = (gpuIdx-1.5)*0.82
              return (
                <group key={gpuIdx} position={[xoff+0.55,0.14,0] as any} userData={{ testId: `rack-gpu-${trayIdx}-${gpuIdx}` }}>
                  <group userData={{ testId: `rack-gpu-box-${trayIdx}-${gpuIdx}` }}>
                    <RoundedBox args={[0.7,0.08,0.5] as any} radius={0.02} userData={{ testId: `rack-gpu-mesh-${trayIdx}-${gpuIdx}` }}>
                      <meshStandardMaterial color={gpuColor} emissive={active?palette.compute:"black"} emissiveIntensity={active?0.45:0} transparent={dim && !active} opacity={dim && !active?0.25:0.95} />
                    </RoundedBox>
                  </group>
                </group>
              )
            })}
          </group>
        )
      })}
      
      {/* Switch-tray count follows the selected rack specification. */}
      {Array.from({length:rack?.switchTrayCount ?? 9}).map((_,swIdx)=>{
        const y = 6.4 + swIdx*0.32
        return (
          <group key={`sw-${swIdx}`} position={[1.0,y,0] as any} userData={{ testId: `nvswitch-tray-${swIdx}` }}>
            <group userData={{ testId: `nvswitch-box-${swIdx}` }}>
              <RoundedBox args={[1.6,0.16,1.0] as any} radius={0.03} userData={{ testId: `nvswitch-mesh-${swIdx}` }}>
                <meshStandardMaterial color="#176b63" emissive={palette.interconnect} emissiveIntensity={workloadActiveIds?.includes('nvlink')?0.95:0.35} />
              </RoundedBox>
            </group>
            <group userData={{ testId: `nvswitch-inner-${swIdx}` }} position={[0,0.11,0] as any}>
              <RoundedBox args={[1.2,0.04,0.8] as any} radius={0.015} userData={{ testId: `nvswitch-inner-mesh-${swIdx}` }} position={[0,0,0] as any}>
                <meshStandardMaterial color="#0a1a12" />
              </RoundedBox>
            </group>
          </group>
        )
      })}
      {/* Power-shelf count is official for GB300; other rack visuals are illustrative. */}
      {Array.from({length:rack?.powerShelfCount ?? 8}).map((_,ps)=>(
        <group key={`ps-${ps}`} position={[0,-0.8-ps*0.25,0] as any} userData={{ testId: `power-shelf-${ps}` }}>
          <group userData={{ testId: `power-shelf-mesh-${ps}` }}><mesh userData={{ testId: `ps-mesh-${ps}` }}><boxGeometry args={[4.6,0.12,2.4] as any} /><meshStandardMaterial color="#62451f" emissive="#ffb11a" emissiveIntensity={0.12} /></mesh></group>
        </group>
      ))}
      {/* TOR switches – 2 per DGX GB200 spec */}
      {Array.from({length:2}).map((_,tor)=>(
        <group key={`tor-${tor}`} position={[0,9.2+tor*0.32,0] as any} userData={{ testId: `tor-switch-${tor}` }}>
          <group userData={{ testId: `tor-box-${tor}` }}><RoundedBox args={[2.2,0.14,0.9] as any} radius={0.02} userData={{ testId: `tor-switch-mesh-${tor}` }}><meshStandardMaterial color="#5b4772" emissive="#a98bd4" emissiveIntensity={0.18} /></RoundedBox></group>
        </group>
      ))}
    </group>
  )
}

export function RackStats({ specId }: { specId?:string }){
  const rack: any = getRackSafe(specId ?? 'blackwell-gb200') as any
  const superchip: any = getSuperchipSafe(specId==='blackwell-gb200'?'blackwell-gb200': specId ?? 'blackwell-gb200') as any
  const spec = getSpecSafe(specId ?? 'blackwell-gb200')
  const isGB200 = specId==='blackwell-gb200'
  const isGB300 = specId==='gb300-blackwell-ultra'
  const isRubin = specId==='vera-rubin-vr200'

  if(isGB200){
    const cpusPer = superchip?.cpu?.count ?? superchip?.cpusPerSuperchip ?? 1
    const gpusPer = superchip?.gpus?.count ?? superchip?.gpusPerSuperchip ?? 2
    const usablePerGPU = superchip?.hbm?.usableGB ? Math.round(superchip.hbm.usableGB / gpusPer) : 186
    const totalUsable = superchip?.hbm?.usableGB ?? 372
    const totalRaw = superchip?.hbm?.rawGB ?? superchip?.hbm?.totalGB ?? 384
    const perGPURaw = spec?.hbm?.totalGB ?? 192
    return (
      <RackStatsShell title="GB200 NVL72 — 72 Blackwell GPUs · 36 Grace CPUs · 130TB/s NVLink domain" accent="#7fee64">
        <div>Superchip: {cpusPer} Grace 72c + {gpusPer} Blackwell 208B ea {usablePerGPU} GB per GPU usable ({totalUsable} GB / {gpusPer} GPUs raw {totalRaw}GB – {perGPURaw}GB raw per GPU, ECC/spare) 16TB/s mem BW 3.6TB/s NVLink/superchip 900GB/s C2C</div>
        <div>Tray: 2 Grace +4 Blackwell dual-die · Rack: 18×1RU compute trays (2 Grace+4 Blackwell) + 9 NVLink Switch trays + 8 power shelves + 2 TOR · Spine NVLink 130TB/s</div>
      </RackStatsShell>
    )
  }
  if(isGB300){
    return (
      <RackStatsShell title="GB300 NVL72 — 72 B300 GPUs · 36 Grace CPUs · 130TB/s NVLink 5" accent="#7fee64">
        <div>Per GPU: 288GB HBM3E · 8TB/s memory bandwidth (derived from rack total) · 1.8TB/s NVLink 5 · 9 PFLOPS FP8 training (derived from DGX B300)</div>
        <div>Rack: 20.7TB raw GPU memory (NVIDIA rounds to 20TB) · 576TB/s aggregate memory bandwidth · 18 compute trays + 9 NVSwitch trays + 8×33kW power shelves · up to 142kW</div>
        <div className="text-white/45">Transistor count, SM/GPC counts, and per-GPU TDP are not publicly specified.</div>
      </RackStatsShell>
    )
  }
  if(isRubin){
    return (
      <RackStatsShell title="VR200 · Vera Rubin NVL72 — 72 Rubin GPUs · 36 Vera CPUs · 260TB/s NVLink 6" accent="#8fe8ff">
        <div>Per GPU: 288GB HBM4 · 22TB/s · 3.6TB/s NVLink 6 · 17.5 PFLOPS dense FP8/FP6 training · 336B transistors · 224 SMs</div>
        <div>Rack: 20.7TB HBM4 · 1,580TB/s aggregate memory bandwidth · 260TB/s NVLink domain · 3,168 Vera CPU cores</div>
        <div className="text-white/45">Official NVIDIA name: Rubin GPU / Vera Rubin NVL72. “VR200” is the viewer alias. Values are preliminary and subject to change. <a href="https://www.nvidia.com/en-us/data-center/vera-rubin-nvl72/" className="underline text-[#8fe8ff]">Source↗</a></div>
      </RackStatsShell>
    )
  }
  return (
    <div data-testid="rack-stats" className="absolute bottom-2 left-2 text-[12px] bg-black/60 border border-white/10 p-2 rounded text-white/60 font-mono">
      <div>{rack?.label ?? `${specId} rack – ${rack?.totalGPUs ?? '?'} GPUs domain`} {spec?.hbm.totalGB ? `· ${spec.hbm.totalGB}GB HBM` : ''}</div>
      {superchip && <div>Superchip: {superchip?.cpu?.count ?? superchip?.cpusPerSuperchip ?? '?'} CPU + {superchip?.gpus?.count ?? superchip?.gpusPerSuperchip ?? '?'} GPU · C2C {superchip?.c2cBW_GBs ?? superchip?.c2cPerSuperchip_GBs ?? '?'}GB/s · NVLink {superchip?.nvlinkBW_TBs ?? '?'}TB/s</div>}
    </div>
  )
}
