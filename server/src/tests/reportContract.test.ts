import { test } from "vitest";
import assert from "node:assert/strict";
import { optimizationReportSchema, publicOptimizationReportSchema, analyzeResponseSchema } from "../contracts/schemas/resultsSchema.js";
import { mapReport } from "../services/reportMapper.js";
import { sanitizeReport } from "../utils/sanitizeReport.js";
import { optimizeWorkloads } from "../engine/optimizationEngine.js";
import type { OptimizationRequest } from "../types/workload.js";

test("strict client report schema accepts real engine scenarios",()=>{
  for(const volume of [1,1000,1000000]){
    for(const provider of ["openai","google"] as const){
      for(const settings of [
        {modelSelection:false,promptCaching:false,batchProcessing:false,smartRouting:false,committedCapacity:false},
        {modelSelection:false,promptCaching:true,batchProcessing:true,smartRouting:false,committedCapacity:true},
        {modelSelection:true,promptCaching:true,batchProcessing:true,smartRouting:true,committedCapacity:true},
        {modelSelection:false,promptCaching:true,batchProcessing:true,smartRouting:true,committedCapacity:false},
      ]){
        const request:OptimizationRequest={workloads:[{name:"Contract support",provider,modelId:provider==="openai"?"gpt-6.2-sol":"gemini-3.5-flash-lite",taskType:"chat",qualityTier:"medium",monthlyRequests:volume,inputTokens:2000,outputTokens:1000,repeatedPrefixPercentage:100,batchEligiblePercentage:50}],settings};
        const report=mapReport(request,optimizeWorkloads(request));
        const validation=optimizationReportSchema.safeParse(report);
        assert.ok(validation.success, validation.success?"":JSON.stringify(validation.error.issues));
        assert.ok(analyzeResponseSchema.safeParse({reportId:report.id,report}).success);
        assert.ok(publicOptimizationReportSchema.safeParse(sanitizeReport(report,"public-id",new Date().toISOString())).success);
      }
    }
  }
});
