import type { RequestHandler } from "express";
import sharp from "sharp";
import { AppError } from "../utils/AppError.js";
import { parseOptimizationRequest } from "../schemas/optimizerSchema.js";
import { analyzeAndSave, getOwnedReport, getPublicReport, shareOwnedReport, revokeOwnedPublicReport, getOwnedShareStatus } from "../services/reportService.js";

function id(value:unknown):string {
  if(typeof value!=="string"||!(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i).test(value)) throw AppError.badRequest("Invalid report identifier.");
  return value;
}
function owner(value:unknown):string {
  if(typeof value!=="string"||!value) throw AppError.unauthorized();
  return value;
}
export function createAnalyzeController(maxWorkloads:number):RequestHandler {
  return async(req,res,next)=>{
    res.setHeader("Cache-Control","no-store");
    try{res.status(201).json(await analyzeAndSave(owner(req.sessionId),parseOptimizationRequest(req.body,maxWorkloads)));}
    catch(error){next(error);}
  };
}
export const readPrivateReport:RequestHandler=async(req,res,next)=>{
  res.setHeader("Cache-Control","no-store");
  try{res.json(await getOwnedReport(owner(req.sessionId),id(req.params.id)));}catch(error){next(error);}
};
export const sharePrivateReport:RequestHandler=async(req,res,next)=>{
  res.setHeader("Cache-Control","no-store");
  try{
    const b=req.body;
    if(!b||typeof b!=="object"||Array.isArray(b)||Object.keys(b).length!==1||!Object.hasOwn(b,"reportId"))throw AppError.badRequest("Expected reportId.");
    res.json(await shareOwnedReport(owner(req.sessionId),id(b.reportId)));
  }catch(error){next(error);}
};
export const readPublicReport:RequestHandler=async(req,res,next)=>{
  res.setHeader("Cache-Control","no-store");
  res.setHeader("X-Robots-Tag","noindex, nofollow");
  try{res.json(await getPublicReport(id(req.params.id)));}catch(error){next(error);}
};
export const renderPublicImage:RequestHandler=async(req,res,next)=>{
  res.setHeader("Cache-Control","no-store");
  try{
    const r=await getPublicReport(id(req.params.id));
    // Only numeric formatted text from publicly shared estimates, never workload labels or input.
    const savings=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:2}).format(r.summary.monthlySavings);
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#09090b"/><rect x="48" y="48" width="1104" height="534" rx="28" fill="#141417" stroke="#C2F527"/><text x="96" y="150" fill="#C2F527" font-family="sans-serif" font-size="46" font-weight="bold">TokenWise</text><text x="96" y="265" fill="#fafafa" font-family="sans-serif" font-size="42">Estimated monthly savings</text><text x="96" y="390" fill="#C2F527" font-family="sans-serif" font-size="76" font-weight="bold">${savings}</text><text x="96" y="508" fill="#a1a1aa" font-family="sans-serif" font-size="30">Spend Less. Build More. • Estimates, not guaranteed savings</text></svg>`;
    const image=await sharp(Buffer.from(svg)).png().toBuffer();
    res.type("png").send(image);
  }catch(error){next(error);}
};

export const revokePublicReport:RequestHandler=async(req,res,next)=>{
  res.setHeader("Cache-Control","no-store");
  try{await revokeOwnedPublicReport(owner(req.sessionId),id(req.params.id));res.status(204).end();}catch(error){next(error);}
};

export const readShareStatus:RequestHandler=async(req,res,next)=>{
  res.setHeader("Cache-Control","no-store");
  try{res.json(await getOwnedShareStatus(owner(req.sessionId),id(req.params.id)));}catch(error){next(error);}
};

