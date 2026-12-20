import { randomUUID } from "node:crypto";
import { env } from "../config/env.js";
import { optimizeWorkloads } from "../engine/optimizationEngine.js";
import type { OptimizationRequest } from "../types/workload.js";
import { mapReport } from "./reportMapper.js";
import { sanitizeReport } from "../utils/sanitizeReport.js";
import { getOwnedReport, getPublicReport, saveReport, savePublicReport, revokeOwnedPublicReport } from "../repositories/reportRepository.js";
import { AppError } from "../utils/AppError.js";

export async function analyzeAndSave(sessionId:string,request:OptimizationRequest){
  const report=await saveReport(sessionId,mapReport(request,optimizeWorkloads(request)));
  return {reportId:report.id,report};
}
export { getOwnedReport, getPublicReport, revokeOwnedPublicReport };
function shareBase(value:string) {
  const url=new URL(value);
  if(url.username||url.password||url.search||url.hash || (url.protocol!=="https:" &&
     !(env.NODE_ENV!=="production" && url.protocol==="http:" && ["localhost","127.0.0.1","[::1]"].includes(url.hostname)))) {
    throw AppError.serviceUnavailable("Sharing requires a valid HTTPS deployment URL.");
  }
  return url.origin;
}
export async function shareOwnedReport(sessionId:string,id:string){
  const client=shareBase(env.CLIENT_URL), server=shareBase(env.SERVER_URL);
  const report=await getOwnedReport(sessionId,id);
  const snapshot=sanitizeReport(report,randomUUID(),new Date().toISOString());
  const row=await savePublicReport(id,snapshot);
  return {publicId:row.publicId,publicUrl:`${client}/report/${row.publicId}`,
    ogImageUrl:`${server}/api/reports/public/${row.publicId}/og.png`,createdAt:row.createdAt.toISOString()};
}
