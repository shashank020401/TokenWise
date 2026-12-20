import assert from "node:assert/strict";
import { test } from "vitest";
import { optimizeWorkloads } from "../engine/optimizationEngine.js";
import { mapReport } from "../services/reportMapper.js";
import { sanitizeReport } from "../utils/sanitizeReport.js";
import type { OptimizationRequest } from "../types/workload.js";
const base:OptimizationRequest={
  workloads:[{name:"PRIVATE_WORKLOAD_ALFA",provider:"openai",modelId:"gpt-6.2-sol",taskType:"chat",qualityTier:"medium",monthlyRequests:1000,inputTokens:2000,outputTokens:1000,repeatedPrefixPercentage:100,batchEligiblePercentage:50}],
  settings:{modelSelection:false,promptCaching:true,batchProcessing:true,smartRouting:false,committedCapacity:false},
};
test("maps real engine savings and normalizes pricing snapshots",()=>{
  const r=mapReport(base,optimizeWorkloads(base));
  assert.equal(r.summary.monthlySavings,4.92);
  assert.equal(r.summary.optimizedMonthlyCost,9.08);
  assert.equal(r.workloads[0]!.currentModel.verifiedAt.endsWith("Z"),true);
  assert.equal(r.visibility,"private");
  assert.ok(Math.abs(r.strategySavings.reduce((a,s)=>a+s.monthlySavings,0)-r.summary.monthlySavings)<1e-6);
});
test("cached fees and discounts reconcile across fixtures",()=>{
  for(const provider of ["openai","google"] as const){
    for(const routing of [false,true]){
      const req={...base,workloads:base.workloads.map(w=>({...w,provider,modelId:provider==="openai"?"gpt-6.2-sol":"gemini-3.5-flash-lite"})),
        settings:{...base.settings,committedCapacity:true,smartRouting:routing,modelSelection:routing}};
      const r=mapReport(req,optimizeWorkloads(req)),w=r.workloads[0]!,c=w.optimizedCost;
      assert.ok(Math.abs(c.subtotal-(c.inputCost+c.outputCost+c.cachedInputCost+c.batchInputCost+c.batchOutputCost))<1e-6);
      assert.ok(Math.abs(c.subtotal-c.committedCapacityDiscount-c.total)<1e-6);
      assert.equal(w.batch.processedBatchRequests+w.batch.standardRequests,w.usage.monthlyRequests);
    }
  }
});
test("sharing removes private workload name, original IDs and settings",()=>{
  const r=mapReport(base,optimizeWorkloads(base));
  const p=sanitizeReport(r,"public-only",new Date().toISOString());
  const encoded=JSON.stringify(p);
  assert.equal(encoded.includes("PRIVATE_WORKLOAD_ALFA"),false);
  assert.equal(encoded.includes(r.id),false);
  assert.equal(encoded.includes(r.workloads[0]!.id),false);
  assert.equal("settings" in p,false);
  assert.equal(p.workloads[0]!.label,"Workload 1");
  assert.deepEqual(p.summary,r.summary);
});
test("strict savings threshold and multi-workload aggregation",()=>{
  const q={...base,workloads:[...base.workloads,...base.workloads.map(w=>({...w,name:"second",monthlyRequests:1000000}))]};
  const r=mapReport(q,optimizeWorkloads(q));
  assert.equal(r.metrics.totalWorkloads,2);
  assert.equal(r.metrics.monthlyRequests,1001000);
  assert.equal(r.messaging.showMeterlinePromotion,r.summary.monthlySavings>1000);
  assert.notEqual(r.workloads[0]!.id,r.workloads[1]!.id);
});
