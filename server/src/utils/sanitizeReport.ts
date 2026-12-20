import type { OptimizationReport, PublicOptimizationReport, StrategySavings } from "../contracts/types/results.js";
// Engine-generated typed snapshots only; never spread a private report or workload.
const publicStrategy = (s: StrategySavings): StrategySavings => ({
  strategy:s.strategy, enabled:s.enabled,applied:s.applied,costBefore:s.costBefore,costAfter:s.costAfter,
  monthlySavings:s.monthlySavings,annualSavings:s.annualSavings,savingsPercentage:s.savingsPercentage,
  affectedWorkloads:s.affectedWorkloads,explanation:s.applied?"Modeled incremental savings.":"No incremental savings in the selected plan.",limitations:[],
});
export function sanitizeReport(report: OptimizationReport, publicId: string, createdAt: string): PublicOptimizationReport {
  return {
    publicId,version:1,currency:"USD",createdAt,summary:report.summary,metrics:report.metrics,
    workloads:report.workloads.map((w,i)=>({
      id:"workload-"+(i+1),label:"Workload "+(i+1),taskType:w.workload.taskType,qualityTier:w.workload.qualityTier,
      currentModel:w.currentModel,recommendedModel:w.recommendedModel,usage:w.usage,savings:w.savings,
      strategies:w.strategies.map(publicStrategy),alternatives:w.alternatives.map(a=>({...a,recommendationReason:"Catalog-based compatible alternative.",tradeOffs:["Validate quality and actual billing before changing models."]})),
    })),
    strategySavings:report.strategySavings.map(publicStrategy),assumptions:report.assumptions,pricingSources:report.pricingSources,
  };
}
