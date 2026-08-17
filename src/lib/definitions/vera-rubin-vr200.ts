import type { GPUSpec, ProvenanceEntry, SuperchipSpec, ComputeTraySpec, RackSpec } from './types'
import { h100Spec } from './h100-sxm5'

const productUrl = 'https://www.nvidia.com/en-us/data-center/vera-rubin-nvl72/'
const architectureUrl = 'https://developer.nvidia.com/blog/inside-nvidia-rubin-gpu-architecture-powering-the-era-of-agentic-ai/'

const gpuProv: ProvenanceEntry[] = [
  { level:'gpu', field:'officialName', value:'NVIDIA Rubin GPU', status:'official preliminary', sourceUrl:productUrl, asOf:'2026-08-16', notes:'VR200 is the viewer alias requested by the project owner; NVIDIA currently calls the product NVIDIA Rubin GPU / Vera Rubin.' },
  { level:'gpu', field:'transistorsB', value:336, unit:'B', status:'official preliminary', sourceUrl:architectureUrl, asOf:'2026-07-21', notes:'Dual reticle-limited GPU dies connected by NV-HBI.' },
  { level:'gpu', field:'smCount', value:224, unit:'SMs', status:'official preliminary', sourceUrl:architectureUrl, asOf:'2026-07-21', notes:'896 fifth-generation Tensor Cores; rendered cluster placement is illustrative.' },
  { level:'gpu', field:'hbm.totalGB', value:288, unit:'GB HBM4', status:'official preliminary', sourceUrl:productUrl, asOf:'2026-08-16' },
  { level:'gpu', field:'memoryBW', value:22, unit:'TB/s', status:'official preliminary', sourceUrl:productUrl, asOf:'2026-08-16' },
  { level:'gpu', field:'nvlinkBW', value:3.6, unit:'TB/s', status:'official preliminary', sourceUrl:productUrl, asOf:'2026-08-16', notes:'NVLink 6 bandwidth per GPU.' },
  { level:'gpu', field:'FP8/FP6 training', value:17.5, unit:'PFLOPS dense', status:'official preliminary', sourceUrl:productUrl, asOf:'2026-08-16' },
  { level:'gpu', field:'FP16/BF16', value:4, unit:'PFLOPS dense', status:'official preliminary', sourceUrl:productUrl, asOf:'2026-08-16' },
]

export const veraRubinSpec: GPUSpec = {
  id:'vera-rubin-vr200', label:'VR200 · Vera Rubin', module:'NVIDIA RUBIN GPU · VR200 GENERATION',
  boardSize:[9.6,0.32,4.8], packageSize:[4.1,0.45,3.9], packageOffset:[0,0.45,0], dieSize:[2.05,0.13,1.75],
  dieTileColumns:16, dieTileRows:14,
  packageSites:[{position:[-1.32,-1.04],kind:'memory'},{position:[0,-1.04],kind:'memory'},{position:[1.32,-1.04],kind:'memory'},{position:[-1.32,-0.18],kind:'memory'},{position:[1.32,-0.18],kind:'memory'},{position:[-1.32,0.84],kind:'memory'},{position:[0,0.84],kind:'memory'},{position:[1.32,0.84],kind:'memory'}],
  mountingHoles:h100Spec.mountingHoles, leftPowerStages:h100Spec.leftPowerStages, rightPowerStages:h100Spec.rightPowerStages, topClampPositions:h100Spec.topClampPositions, sideContacts:h100Spec.sideContacts,
  hbm:{count:8, version:'hbm4', gbPerStack:36, totalGB:288}, dualDie:true, nvlink:true, interposer:true,
  transistorsB:336, smCount:224, memoryBW_TBs:22, nvlinkBW_TBs:3.6, fp8_TFLOPS:17500, fp16_TFLOPS:4000,
  provenance:gpuProv,
}

export const veraRubinSuperchipSpec: SuperchipSpec = {
  id:'vera-rubin-superchip', label:'Vera Rubin Superchip', level:'superchip',
  gpuIds:['vera-rubin-vr200','vera-rubin-vr200'], cpu:{model:'Vera CPU', count:1, coresPerCpu:88, totalCores:88},
  gpus:{count:2, perGpu:'vera-rubin-vr200'},
  hbm:{count:16, version:'hbm4', gbPerStack:36, totalGB:576, usableGB:576, rawGB:576},
  memoryBW_TBs:44, nvlinkBW_TBs:7.2, c2cBW_GBs:1800, transistorsB:672,
  provenance:[
    { level:'superchip', field:'composition', value:'2 Rubin GPUs + 1 Vera CPU', status:'official preliminary', sourceUrl:productUrl, asOf:'2026-08-16' },
    { level:'superchip', field:'hbm.totalGB', value:576, unit:'GB HBM4', status:'official preliminary', sourceUrl:productUrl, asOf:'2026-08-16' },
    { level:'superchip', field:'memoryBW', value:44, unit:'TB/s', status:'official preliminary', sourceUrl:productUrl, asOf:'2026-08-16' },
    { level:'superchip', field:'nvlinkBW', value:7.2, unit:'TB/s', status:'official preliminary', sourceUrl:productUrl, asOf:'2026-08-16' },
    { level:'superchip', field:'c2c', value:1.8, unit:'TB/s', status:'official preliminary', sourceUrl:productUrl, asOf:'2026-08-16' },
  ],
  contains:{gpus:['vera-rubin-vr200','vera-rubin-vr200'], cpus:['vera-cpu']},
}

export const veraRubinTraySpec: ComputeTraySpec = {
  id:'vera-rubin-compute-tray', label:'Vera Rubin NVL72 Compute Tray', level:'tray',
  superchipIds:['vera-rubin-superchip','vera-rubin-superchip'], trayCountInRack:18, gpusPerTray:4, cpusPerTray:2,
  provenance:[
    { level:'tray', field:'composition', value:'4 Rubin GPUs + 2 Vera CPUs', status:'derived', sourceUrl:productUrl, asOf:'2026-08-16', notes:'NVL72 total divided across the 18-tray visualization; physical tray packaging may change.' },
  ],
}

export const veraRubinRackSpec: RackSpec = {
  id:'vera-rubin-nvl72-rack', label:'Vera Rubin NVL72', level:'rack', traySpecId:'vera-rubin-compute-tray',
  trayCount:18, totalGPUs:72, totalCPUs:36, nvlinkDomain_TBs:260, nvlinkVersion:'NVLink 6', c2cPerSuperchip_GBs:1800,
  hbmTotalTB:20.7, memoryBW_TBs:1580,
  provenance:[
    { level:'rack', field:'composition', value:'72 Rubin GPUs + 36 Vera CPUs', status:'official preliminary', sourceUrl:productUrl, asOf:'2026-08-16' },
    { level:'rack', field:'hbm', value:20.7, unit:'TB HBM4', status:'official preliminary', sourceUrl:productUrl, asOf:'2026-08-16' },
    { level:'rack', field:'memoryBW', value:1580, unit:'TB/s', status:'official preliminary', sourceUrl:productUrl, asOf:'2026-08-16' },
    { level:'rack', field:'nvlinkDomain', value:260, unit:'TB/s', status:'official preliminary', sourceUrl:productUrl, asOf:'2026-08-16' },
  ],
  workloadImplications:'The 260TB/s NVLink 6 scale-up domain and 20.7TB of HBM4 target large agentic and mixture-of-experts workloads.',
}
