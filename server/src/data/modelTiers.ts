import {
  TASK_TYPES, type QualityTier, type TaskAssessment, type TaskType, type ModelDefinition,
} from "../types/model.js";

type AssessmentInput = readonly [QualityTier, string];
type AssessmentInputs = Readonly<Record<TaskType, AssessmentInput>>;

/** Keep a task-level rationale and direct official model link for every judgement. */
export function assessTasks(sourceUrl: string, input: AssessmentInputs): Record<TaskType, TaskAssessment> {
  const result = {} as Record<TaskType, TaskAssessment>;
  for (const task of TASK_TYPES) {
    const [tier, rationale] = input[task];
    result[task] = { tier, rationale, sourceUrl };
  }
  return result;
}

export function getTaskQuality(model: ModelDefinition, task: TaskType): TaskAssessment {
  return model.qualityByTask[task];
}
