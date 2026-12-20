import type {
  Provider,
  ModelTier,
  TaskType,
  QualityTier,
  OptimizationStrategy,
  OptimizationSettings,
  WorkloadInput,
  ModelPricing,
} from "./workload.js";

/* ====================================================== */
/* COMMON TYPES                                           */
/* ====================================================== */

export type Currency = "USD";

export type ReportVisibility =
  | "private"
  | "public";

export type AnalysisStatus =
  | "idle"
  | "loading"
  | "success"
  | "error";

export type RecommendationPriority =
  | "high"
  | "medium"
  | "low";

export type RecommendationStatus =
  | "recommended"
  | "optional"
  | "not-applicable";

export type OptimizationOutcome =
  | "significant-savings"
  | "moderate-savings"
  | "already-efficient"
  | "low-spend"
  | "no-savings";

/* ====================================================== */
/* MODEL SNAPSHOT                                         */
/* ====================================================== */

/*
 * Store pricing snapshots with reports so historical
 * calculations remain reproducible after price updates.
 */

export interface ModelSnapshot {
  id: string;

  name: string;

  provider: Provider;

  tier: ModelTier;

  pricing: ModelPricing;

  pricingSourceUrl: string;

  qualitySourceUrl: string;

  verifiedAt: string;
}

/* ====================================================== */
/* TOKEN USAGE                                            */
/* ====================================================== */

export interface TokenUsage {
  monthlyRequests: number;

  monthlyInputTokens: number;

  monthlyOutputTokens: number;

  monthlyTotalTokens: number;
}

/* ====================================================== */
/* COST BREAKDOWN                                         */
/* ====================================================== */

export interface CostBreakdown {
  currency: Currency;

  inputCost: number;

  outputCost: number;

  cachedInputCost: number;

  batchInputCost: number;

  batchOutputCost: number;

  subtotal: number;

  committedCapacityDiscount: number;

  total: number;
}

/* ====================================================== */
/* SAVINGS METRICS                                        */
/* ====================================================== */

export interface SavingsMetrics {
  currency: Currency;

  currentMonthlyCost: number;

  optimizedMonthlyCost: number;

  monthlySavings: number;

  annualSavings: number;

  savingsPercentage: number;

  currentAnnualCost: number;

  optimizedAnnualCost: number;
}

/* ====================================================== */
/* OPTIMIZATION ASSUMPTIONS                               */
/* ====================================================== */

export interface OptimizationAssumptions {
  committedCapacityDiscountPercentage: number;

  routingPercentage: number;

  cacheHitRatePercentage: number;

  annualProjectionMonths: number;

  pricingCatalogVersion: string;

  pricingVerifiedAt: string;

  calculationEngineVersion: string;

  assumptions: string[];
}

/* ====================================================== */
/* STRATEGY SAVINGS                                       */
/* ====================================================== */

/*
 * Strategy savings represent incremental savings
 * after previously applied strategies.
 *
 * This prevents double-counting.
 */

export interface StrategySavings {
  strategy: OptimizationStrategy;

  enabled: boolean;

  applied: boolean;

  costBefore: number;

  costAfter: number;

  monthlySavings: number;

  annualSavings: number;

  savingsPercentage: number;

  affectedWorkloads: number;

  explanation: string;

  limitations: string[];
}

/* ====================================================== */
/* PROMPT CACHING ANALYSIS                                */
/* ====================================================== */

export interface CachingAnalysis {
  supported: boolean;

  applied: boolean;

  repeatedPrefixPercentage: number;

  cacheHitRatePercentage: number;

  eligibleInputTokens: number;

  cachedInputTokens: number;

  uncachedInputTokens: number;

  standardInputPrice: number;

  cachedInputPrice: number | null;

  monthlySavings: number;

  explanation: string;
}

/* ====================================================== */
/* BATCH PROCESSING ANALYSIS                              */
/* ====================================================== */

export interface BatchAnalysis {
  supported: boolean;

  applied: boolean;

  batchEligiblePercentage: number;

  eligibleRequests: number;

  processedBatchRequests: number;

  standardRequests: number;

  batchInputTokens: number;

  batchOutputTokens: number;

  batchInputPrice: number | null;

  batchOutputPrice: number | null;

  monthlySavings: number;

  explanation: string;
}

/* ====================================================== */
/* MODEL ROUTING ANALYSIS                                 */
/* ====================================================== */

export interface RoutingDestination {
  model: ModelSnapshot;

  requestPercentage: number;

  monthlyRequests: number;

  monthlyInputTokens: number;

  monthlyOutputTokens: number;

  monthlyCost: number;
}

export interface RoutingAnalysis {
  applied: boolean;

  destinations: RoutingDestination[];

  monthlySavings: number;

  routingAssumption: string;

  limitations: string[];
}

/* ====================================================== */
/* COMMITTED CAPACITY ANALYSIS                            */
/* ====================================================== */

export interface CommittedCapacityAnalysis {
  applied: boolean;

  hypothetical: true;

  discountPercentage: number;

  eligibleMonthlyCost: number;

  discountAmount: number;

  finalMonthlyCost: number;

  explanation: string;
}

/* ====================================================== */
/* MODEL ALTERNATIVES                                     */
/* ====================================================== */

export interface ModelAlternative {
  rank: number;

  model: ModelSnapshot;

  compatible: boolean;

  taskType: TaskType;

  requiredQualityTier: QualityTier;

  supportedQualityTiers: QualityTier[];

  estimatedMonthlyCost: number;

  estimatedAnnualCost: number;

  monthlySavings: number;

  annualSavings: number;

  savingsPercentage: number;

  supportsPromptCaching: boolean;

  supportsBatchProcessing: boolean;

  recommendationReason: string;

  tradeOffs: string[];
}

/* ====================================================== */
/* INDIVIDUAL WORKLOAD RESULT                             */
/* ====================================================== */

export interface WorkloadResult {
  id: string;

  workload: WorkloadInput;

  currentModel: ModelSnapshot;

  recommendedModel: ModelSnapshot;

  usage: TokenUsage;

  currentCost: CostBreakdown;

  optimizedCost: CostBreakdown;

  savings: SavingsMetrics;

  strategies: StrategySavings[];

  alternatives: ModelAlternative[];

  caching: CachingAnalysis;

  batch: BatchAnalysis;

  routing: RoutingAnalysis;

  committedCapacity: CommittedCapacityAnalysis;

  recommendations: string[];

  warnings: string[];
}

/* ====================================================== */
/* OPTIMIZATION RECOMMENDATIONS                           */
/* ====================================================== */

export interface OptimizationRecommendation {
  id: string;

  strategy: OptimizationStrategy;

  title: string;

  description: string;

  priority: RecommendationPriority;

  status: RecommendationStatus;

  estimatedMonthlySavings: number;

  estimatedAnnualSavings: number;

  affectedWorkloadIds: string[];

  implementationSteps: string[];

  benefits: string[];

  limitations: string[];

  sourceUrls: string[];
}

/* ====================================================== */
/* AGGREGATE ANALYSIS METRICS                             */
/* ====================================================== */

export interface AnalysisMetrics {
  totalWorkloads: number;

  totalProviders: number;

  totalModels: number;

  monthlyRequests: number;

  monthlyInputTokens: number;

  monthlyOutputTokens: number;

  monthlyTotalTokens: number;

  cachedInputTokens: number;

  batchProcessedRequests: number;

  enabledStrategies: number;

  appliedStrategies: number;
}

/* ====================================================== */
/* ANALYSIS WARNING                                       */
/* ====================================================== */

export type WarningCode =
  | "UNVERIFIED_PRICING"
  | "QUALITY_TIER_ASSUMPTION"
  | "CACHE_HIT_ASSUMPTION"
  | "ROUTING_ASSUMPTION"
  | "BATCH_LATENCY"
  | "COMMITTED_CAPACITY_ASSUMPTION"
  | "NO_COMPATIBLE_ALTERNATIVE"
  | "LOW_SPEND"
  | "ALREADY_EFFICIENT"
  | "PRICING_CHANGED"
  | "PROVIDER_LIMITATION";

export interface AnalysisWarning {
  code: WarningCode;

  message: string;

  severity: "info" | "warning";

  workloadId?: string;
}

/* ====================================================== */
/* CONDITIONAL RESULT MESSAGING                           */
/* ====================================================== */

export interface ResultMessaging {
  outcome: OptimizationOutcome;

  headline: string;

  description: string;

  showMeterlinePromotion: boolean;

  showPricingUpdates: boolean;

  showLeadCapture: boolean;
}

/* ====================================================== */
/* PRICING SOURCE                                         */
/* ====================================================== */

export interface PricingSource {
  provider: Provider;

  providerName: string;

  url: string;

  verifiedAt: string;

  modelIds: string[];
}

/* ====================================================== */
/* COMPLETE OPTIMIZATION REPORT                           */
/* ====================================================== */

export interface OptimizationReport {
  id: string;

  version: 1;

  currency: Currency;

  visibility: ReportVisibility;

  createdAt: string;

  settings: OptimizationSettings;

  summary: SavingsMetrics;

  metrics: AnalysisMetrics;

  workloads: WorkloadResult[];

  strategySavings: StrategySavings[];

  recommendations: OptimizationRecommendation[];

  assumptions: OptimizationAssumptions;

  pricingSources: PricingSource[];

  warnings: AnalysisWarning[];

  messaging: ResultMessaging;
}

/* ====================================================== */
/* COST ANALYSIS API RESPONSE                             */
/* ====================================================== */

export interface AnalyzeResponse {
  reportId: string;

  report: OptimizationReport;
}

/* ====================================================== */
/* PUBLIC REPORT                                          */
/* ====================================================== */

/*
 * Explicit public-report allowlist.
 *
 * Excludes:
 * - Email addresses
 * - Company details
 * - Lead information
 * - Original AI descriptions
 * - User-defined workload names
 */

export interface PublicWorkloadResult {
  id: string;

  label: string;

  taskType: TaskType;

  qualityTier: QualityTier;

  currentModel: ModelSnapshot;

  recommendedModel: ModelSnapshot;

  usage: TokenUsage;

  savings: SavingsMetrics;

  strategies: StrategySavings[];

  alternatives: ModelAlternative[];
}

export interface PublicOptimizationReport {
  publicId: string;

  version: 1;

  currency: Currency;

  createdAt: string;

  summary: SavingsMetrics;

  metrics: AnalysisMetrics;

  workloads: PublicWorkloadResult[];

  strategySavings: StrategySavings[];

  assumptions: OptimizationAssumptions;

  pricingSources: PricingSource[];
}

/* ====================================================== */
/* REPORT SHARING                                         */
/* ====================================================== */

export interface ShareReportRequest {
  reportId: string;
}

export interface ShareReportResponse {
  publicId: string;

  publicUrl: string;

  ogImageUrl: string;

  createdAt: string;
}

/* ====================================================== */
/* LEAD CAPTURE                                           */
/* ====================================================== */

export const SPEND_BANDS = [
  "under-50",
  "50-250",
  "250-1000",
  "1000-5000",
  "5000-plus",
] as const;

export type SpendBand =
  (typeof SPEND_BANDS)[number];

export interface LeadCaptureRequest {
  reportId: string;

  email: string;

  company?: string;

  role?: string;

  monthlySpendBand?: SpendBand;

  pricingUpdatesConsent: boolean;
}

export interface LeadCaptureResponse {
  success: boolean;

  message: string;

  emailStatus:
    | "queued"
    | "sent"
    | "failed";
}

/* ====================================================== */
/* CHART DATA                                             */
/* ====================================================== */

export interface CostComparisonChartData {
  name: string;

  currentCost: number;

  optimizedCost: number;

  savings: number;
}

export interface SavingsDistributionChartData {
  strategy: OptimizationStrategy;

  label: string;

  value: number;

  percentage: number;
}

export interface AnnualProjectionChartData {
  month: number;

  label: string;

  currentCumulativeCost: number;

  optimizedCumulativeCost: number;

  cumulativeSavings: number;
}

/* ====================================================== */
/* API ERROR                                              */
/* ====================================================== */

export interface OptimizationApiError {
  code: string;

  message: string;

  details?: Record<string, string[]>;

  retryable: boolean;
}

/* ====================================================== */
/* RESULTS STATE                                          */
/* ====================================================== */

export type OptimizationResultsState =
  | {
      status: "idle";
      report: null;
      error: null;
    }
  | {
      status: "loading";
      report: null;
      error: null;
    }
  | {
      status: "success";
      report: OptimizationReport;
      error: null;
    }
  | {
      status: "error";
      report: null;
      error: OptimizationApiError;
    };