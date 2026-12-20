import prisma from "../config/database.js";
import type { Prisma } from "../generated/prisma/client.js";
import { optimizationReportSchema, publicOptimizationReportSchema } from "../contracts/schemas/resultsSchema.js";
import type { OptimizationReport, PublicOptimizationReport } from "../contracts/types/results.js";
import { AppError } from "../utils/AppError.js";
function validated<T>(schema: { safeParse(value:unknown): { success:true; data:T } | { success:false } }, value:unknown):T {
  const result=schema.safeParse(value);
  if(!result.success) throw AppError.internal("Report snapshot failed validation.");
  return result.data;
}
const json = (v: unknown) => JSON.parse(JSON.stringify(v)) as Prisma.InputJsonValue;
const money = (n:number) => n.toFixed(8);
const outcome = {
  "significant-savings":"SIGNIFICANT_SAVINGS", "moderate-savings":"MODERATE_SAVINGS",
  "already-efficient":"ALREADY_EFFICIENT","low-spend":"LOW_SPEND","no-savings":"NO_SAVINGS",
} as const;
const providers={openai:"OPENAI",anthropic:"ANTHROPIC",google:"GOOGLE",mistral:"MISTRAL",deepseek:"DEEPSEEK",groq:"GROQ"} as const;
const taskTypes={chat:"CHAT","classification-extraction":"CLASSIFICATION_EXTRACTION",summarization:"SUMMARIZATION",code:"CODE",rag:"RAG",agentic:"AGENTIC"} as const;
const quality={high:"HIGH",medium:"MEDIUM",low:"LOW"} as const;

export async function saveReport(sessionId:string, draft:OptimizationReport) {
  const r=validated(optimizationReportSchema,draft), s=r.summary, m=r.metrics;
  // Nested Prisma create writes report and children atomically. Session ID is server-derived.
  await prisma.optimizationReport.create({data:{
    id:r.id,sessionId,version:1,currency:"USD",visibility:"PRIVATE",outcome:outcome[r.messaging.outcome],
    currentMonthlyCost:money(s.currentMonthlyCost),optimizedMonthlyCost:money(s.optimizedMonthlyCost),
    monthlySavings:money(s.monthlySavings),annualSavings:money(s.annualSavings),savingsPercentage:s.savingsPercentage.toFixed(6),
    totalWorkloads:m.totalWorkloads,monthlyRequests:BigInt(m.monthlyRequests),monthlyInputTokens:BigInt(m.monthlyInputTokens),
    monthlyOutputTokens:BigInt(m.monthlyOutputTokens),monthlyTotalTokens:BigInt(m.monthlyTotalTokens),
    catalogVersion:r.assumptions.pricingCatalogVersion,engineVersion:r.assumptions.calculationEngineVersion,
    pricingVerifiedAt:new Date(r.assumptions.pricingVerifiedAt),reportData:json(r),createdAt:new Date(r.createdAt),
    workloads:{create:r.workloads.map((w,position)=>({
      id:w.id,position,name:w.workload.name,provider:providers[w.workload.provider],taskType:taskTypes[w.workload.taskType],qualityTier:quality[w.workload.qualityTier],
      currentModelId:w.currentModel.id,recommendedModelId:w.recommendedModel.id,monthlyRequests:BigInt(w.workload.monthlyRequests),
      inputTokensPerRequest:w.workload.inputTokens,outputTokensPerRequest:w.workload.outputTokens,
      repeatedPrefixPercentage:w.workload.repeatedPrefixPercentage.toFixed(4),batchEligiblePercentage:w.workload.batchEligiblePercentage.toFixed(4),
      currentMonthlyCost:money(w.savings.currentMonthlyCost),optimizedMonthlyCost:money(w.savings.optimizedMonthlyCost),monthlySavings:money(w.savings.monthlySavings),
      annualSavings:money(w.savings.annualSavings),savingsPercentage:w.savings.savingsPercentage.toFixed(6),resultData:json(w),
    }))},
  }});
  return r;
}
export async function getOwnedReport(sessionId:string,id:string){
  const row=await prisma.optimizationReport.findFirst({
    where:{id,sessionId,session:{expiresAt:{gt:new Date()}}},select:{reportData:true},
  });
  if(!row) throw AppError.notFound("Report not found.");
  return validated(optimizationReportSchema,row.reportData);
}
export async function savePublicReport(reportId:string,snapshot:PublicOptimizationReport){
  const safe=validated(publicOptimizationReportSchema,snapshot);
  const row=await prisma.publicReport.upsert({where:{reportId},update:{},create:{
    reportId,publicId:safe.publicId,snapshot:json(safe),createdAt:new Date(safe.createdAt),
  },select:{publicId:true,createdAt:true,isActive:true}});
  if(!row.isActive) throw AppError.conflict("This shared report has been revoked.");
  return row;
}
export async function getPublicReport(publicId:string){
  const row=await prisma.publicReport.findFirst({where:{publicId,isActive:true},select:{snapshot:true}});
  if(!row) throw AppError.notFound("Public report not found.");
  return validated(publicOptimizationReportSchema,row.snapshot);
}

export async function revokeOwnedPublicReport(sessionId:string,reportId:string){
  await getOwnedReport(sessionId,reportId);
  await prisma.publicReport.updateMany({where:{reportId,isActive:true},data:{isActive:false,revokedAt:new Date()}});
}

// Owner/session authorization precedes reading the public-link metadata.
export async function getOwnedPublicLink(sessionId:string,reportId:string){
  await getOwnedReport(sessionId,reportId);
  return prisma.publicReport.findUnique({where:{reportId},select:{publicId:true,createdAt:true,isActive:true}});
}

