import { z } from 'zod';

// Schema for gap analysis results
export const gapAnalysisSchema = z.object({
  gaps: z.array(
    z.object({
      area: z.string(),
      severity: z.enum(['critical', 'high', 'medium', 'low']),
      description: z.string(),
      recommendation: z.string(),
    })
  ),
  overallScore: z.number().min(0).max(100),
  summary: z.string(),
});

export type GapAnalysisResult = z.infer<typeof gapAnalysisSchema>;

// Schema for document section
export const documentSectionSchema = z.object({
  heading: z.string(),
  content: z.string(),
  subSections: z
    .array(
      z.object({
        heading: z.string(),
        content: z.string(),
      })
    )
    .optional(),
});

export type DocumentSection = z.infer<typeof documentSectionSchema>;

// Schema for generated document
export const generatedDocumentSchema = z.object({
  title: z.string(),
  version: z.string(),
  lastUpdated: z.string(),
  sections: z.array(documentSectionSchema),
  metadata: z.record(z.string()).optional(),
});

export type GeneratedDocument = z.infer<typeof generatedDocumentSchema>;

// Schema for roadmap explanation
export const roadmapExplanationSchema = z.object({
  summary: z.string(),
  priorityExplanation: z.string(),
  criticalItems: z.array(
    z.object({
      task: z.string(),
      whyImportant: z.string(),
      consequence: z.string(),
    })
  ),
  nextSteps: z.array(z.string()),
});

export type RoadmapExplanation = z.infer<typeof roadmapExplanationSchema>;

// Validation functions
export function validateGapAnalysis(data: unknown): GapAnalysisResult {
  return gapAnalysisSchema.parse(data);
}

export function validateGeneratedDocument(data: unknown): GeneratedDocument {
  return generatedDocumentSchema.parse(data);
}

export function validateRoadmapExplanation(data: unknown): RoadmapExplanation {
  return roadmapExplanationSchema.parse(data);
}
