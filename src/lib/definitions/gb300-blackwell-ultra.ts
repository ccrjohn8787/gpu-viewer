import type { GPUSpec, ProvenanceEntry, SuperchipSpec, ComputeTraySpec, RackSpec } from './types'
import { h100Spec } from './h100-sxm5'

const productUrl = 'https://www.nvidia.com/en-us/data-center/gb300-nvl72/'
const rackDocsUrl = 'https://docs.nvidia.com/enterprise-reference-architectures/nvl72-ai-factory/latest/components.html'
const dgxDocsUrl = 'https://docs.nvidia.com/dgx/dgxb300-user-guide/introduction-to-dgxb300.html'

const gpuProv: ProvenanceEntry[] = [
  { level:'gpu', field:'hbm.totalGB', value:288, unit:'GB HBM3E', status:'official', sourceUrl:dgxDocsUrl, asOf:'2026-08-16', notes:'DGX B300 has 8 B300 GPUs and 2.3TB total GPU memory: 288GB per GPU.' },
  { level:'gpu', field:'memoryBW', value:8, unit:'TB/s', status:'derived', sourceUrl:productUrl, asOf:'2026-08-16', notes:'576TB/s aggregate GPU-memory bandwidth across 72 GPUs.' },
  { level:'gpu', field:'nvlinkBW', value:1.8, unit:'TB/s', status:'official', sourceUrl:rackDocsUrl, asOf:'2026-08-16', notes:'Fifth-generation NVLink bandwidth per B300 GPU.' },
  { level:'gpu', field:'FP8 training', value:9, unit:'PFLOPS', status:'derived', sourceUrl:dgxDocsUrl, asOf:'2026-08-16', notes:'72 PFLOPS FP8 training for 8-GPU DGX B300 divided by 8.' },
  { level:'gpu', field:'FP4 inference', value:18, unit:'PFLOPS', status:'derived', sourceUrl:dgxDocsUrl, asOf:'2026-08-16', notes:'144 PFLOPS FP4 inference for 8-GPU DGX B300 divided by 8.' },
]

export const gb300Spec: GPUSpec = {
  id:'gb300-blackwell-ultra', label:'GB300 Blackwell Ultra', module:'NVIDIA B300 BLACKWELL ULTRA GPU',
  boardSize:[9.35,0.3,4.7], packageSize:[3.8,0.44,3.55], packageOffset:[0,0.44,0], dieSize:[1.92,0.12,1.62],
  dieTileColumns:16, dieTileRows:10,
  packageSites:[{position:[-1.32,-1.15],kind:'memory'},{position:[-0.44,-1.15],kind:'memory'},{position:[0.44,-1.15],kind:'memory'},{position:[1.32,-1.15],kind:'memory'},{position:[-1.32,1.15],kind:'memory'},{position:[-0.44,1.15],kind:'memory'},{position:[0.44,1.15],kind:'memory'},{position:[1.32,1.15],kind:'memory'}],
  mountingHoles:h100Spec.mountingHoles, leftPowerStages:h100Spec.leftPowerStages, rightPowerStages:h100Spec.rightPowerStages, topClampPositions:h100Spec.topClampPositions, sideContacts:h100Spec.sideContacts,
  hbm:{count:8, version:'hbm3e', gbPerStack:36, totalGB:288}, dualDie:true, nvlink:true, interposer:true,
  memoryBW_TBs:8, nvlinkBW_TBs:1.8, fp8_TFLOPS:9000,
  provenance:gpuProv,
}

export const gb300SuperchipSpec: SuperchipSpec = {
  id:'gb300-superchip', label:'GB300 Grace Blackwell Ultra Superchip', level:'superchip',
  gpuIds:['gb300-blackwell-ultra','gb300-blackwell-ultra'], cpu:{model:'Grace CPU', count:1, coresPerCpu:72, totalCores:72},
  gpus:{count:2, perGpu:'gb300-blackwell-ultra'},
  hbm:{count:16, version:'hbm3e', gbPerStack:36, totalGB:576},
  memoryBW_TBs:16, nvlinkBW_TBs:3.6, c2cBW_GBs:900,
  provenance:[
    { level:'superchip', field:'composition', value:'2 B300 GPUs + 1 Grace CPU', status:'official', sourceUrl:rackDocsUrl, asOf:'2026-08-16' },
    { level:'superchip', field:'hbm.totalGB', value:576, unit:'GB HBM3E', status:'derived', sourceUrl:dgxDocsUrl, asOf:'2026-08-16', notes:'2 × 288GB per GPU.' },
    { level:'superchip', field:'memoryBW', value:16, unit:'TB/s', status:'derived', sourceUrl:productUrl, asOf:'2026-08-16', notes:'2 × 8TB/s derived per GPU.' },
    { level:'superchip', field:'nvlinkBW', value:3.6, unit:'TB/s', status:'derived', sourceUrl:rackDocsUrl, asOf:'2026-08-16', notes:'2 × 1.8TB/s per GPU.' },
    { level:'superchip', field:'c2c', value:900, unit:'GB/s', status:'official', sourceUrl:rackDocsUrl, asOf:'2026-08-16' },
  ],
  contains:{gpus:['gb300-blackwell-ultra','gb300-blackwell-ultra'], cpus:['grace-cpu']},
}

export const gb300TraySpec: ComputeTraySpec = {
  id:'gb300-compute-tray', label:'GB300 NVL72 Compute Tray', level:'tray',
  superchipIds:['gb300-superchip','gb300-superchip'], trayCountInRack:18, gpusPerTray:4, cpusPerTray:2,
  provenance:[
    { level:'tray', field:'composition', value:'4 B300 GPUs + 2 Grace CPUs', status:'official', sourceUrl:rackDocsUrl, asOf:'2026-08-16' },
  ],
}

export const gb300RackSpec: RackSpec = {
  id:'gb300-nvl72-rack', label:'GB300 NVL72', level:'rack', traySpecId:'gb300-compute-tray', trayCount:18,
  totalGPUs:72, totalCPUs:36, nvlinkDomain_TBs:130, nvlinkVersion:'NVLink 5', c2cPerSuperchip_GBs:900,
  switchTrayCount:9, powerShelfCount:8, rackPowerKW:142, hbmTotalTB:20.7, memoryBW_TBs:576,
  provenance:[
    { level:'rack', field:'composition', value:'72 B300 GPUs + 36 Grace CPUs', status:'official', sourceUrl:productUrl, asOf:'2026-08-16' },
    { level:'rack', field:'gpuMemory', value:20, unit:'TB HBM3E', status:'official', sourceUrl:productUrl, asOf:'2026-08-16', notes:'NVIDIA product page rounds the rack total to 20TB; 72 × 288GB = 20.736TB.' },
    { level:'rack', field:'memoryBW', value:576, unit:'TB/s', status:'official', sourceUrl:productUrl, asOf:'2026-08-16' },
    { level:'rack', field:'nvlinkDomain', value:130, unit:'TB/s', status:'official', sourceUrl:productUrl, asOf:'2026-08-16' },
    { level:'rack', field:'rackPower', value:142, unit:'kW', status:'official', sourceUrl:rackDocsUrl, asOf:'2026-08-16' },
  ],
  workloadImplications:'Blackwell Ultra increases per-GPU HBM capacity to 288GB while retaining the 130TB/s NVLink 5 rack-scale domain.',
}
