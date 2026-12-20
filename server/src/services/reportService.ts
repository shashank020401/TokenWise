import { randomUUID } from "node:crypto";
import { env } from "../config/env.js";
import { optimizeWorkloads } from "../engine/optimizationEngine.js";
import type { OptimizationRequest } from "../types/workload.js";
import { mapReport } from "./reportMapper.js";
import { sanitizeReport } from "../utils/sanitizeReport.js";
import { getOwnedReport as readOwnedSnapshot, getPublicReport, saveReport, savePublicReport, revokeOwnedPublicReport, getOwnedPublicLink } from "../repositories/reportRepository.js";
import { AppError } from "../utils/AppError.js";
import { isLocalEmailEnabled } from "./emailProtection.js";

export async function analyzeAndSave(sessionId:string,request:OptimizationRequest){
  const report=await saveReport(sessionId,mapReport(request,optimizeWorkloads(request)));
  return {reportId:report.id,report};
}
export { getPublicReport, revokeOwnedPublicReport };
// Email availability is runtime capability, not historical pricing data.
export async function getOwnedReport(sessionId:string,id:string){
  const report=await readOwnedSnapshot(sessionId,id);
  return {...report,messaging:{...report.messaging,showLeadCapture:isLocalEmailEnabled()}};
}
function shareBase(value:string) {
  const url=new URL(value);
  if(url.username||url.password||url.search||url.hash || (url.protocol!=="https:" &&
     !(env.NODE_ENV!=="production" && url.protocol==="http:" && ["localhost","127.0.0.1","[::1]"].includes(url.hostname)))) {
    throw AppError.serviceUnavailable("Sharing requires a valid HTTPS deployment URL.");
  }
  return url.origin;
}
function publicLink(row:{publicId:string;createdAt:Date}){
  const client=shareBase(env.CLIENT_URL), server=shareBase(env.SERVER_URL);
  return {publicId:row.publicId,publicUrl:`${client}/report/${row.publicId}`,
    ogImageUrl:`${server}/api/reports/public/${row.publicId}/og.png`,createdAt:row.createdAt.toISOString()};
}
export async function shareOwnedReport(sessionId:string,id:string){
  // Validate deployment URLs before publishing a snapshot.
  shareBase(env.CLIENT_URL); shareBase(env.SERVER_URL);
  const report=await getOwnedReport(sessionId,id);
  const snapshot=sanitizeReport(report,randomUUID(),new Date().toISOString());
  return publicLink(await savePublicReport(id,snapshot));
}
export async function getOwnedShareStatus(sessionId:string,id:string){
  const row=await getOwnedPublicLink(sessionId,id);
  if(!row) return {status:"not-shared" as const};
  if(!row.isActive) return {status:"revoked" as const};
  return {status:"active" as const,report:publicLink(row)};
}

