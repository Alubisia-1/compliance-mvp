import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { sendMessage } from '@/lib/ai/client';
import { buildDocumentDraftPrompt, DOCUMENT_DRAFT_SYSTEM_PROMPT } from '@/lib/ai/prompts';
import { anonymizeCompanyProfile } from '@/lib/ai/privacy';
import { generatePrivacyPolicyTemplate } from '@/lib/compliance/templates/privacy-policy-uk';
import { generateDPIATemplate } from '@/lib/compliance/templates/dpia-template';
import { generateROPATemplate } from '@/lib/compliance/templates/data-processing-records';
import {
  replacePlaceholders,
  getUnfilledPlaceholders,
} from '@/lib/compliance/templates/placeholder-replacer';
import type { Company, DocumentType, Profile } from '@/types';
import { z } from 'zod';

const generateSchema = z.object({
  documentType: z.enum([
    'privacy_policy',
    'dpia',
    'ropa',
    'data_processing_agreement',
    'cookie_policy',
    'subject_access_request_response',
    'breach_notification',
    'consent_form',
    'other',
  ]),
  useAI: z.boolean().default(false),
  additionalContext: z.string().optional(),
  regulationId: z.string().uuid().optional(),
  taskId: z.string().uuid().optional(),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get user's company and profile
    const [companyResult, profileResult] = await Promise.all([
      supabase.from('companies').select('*').eq('profile_id', user.id).single(),
      supabase.from('profiles').select('*').eq('id', user.id).single(),
    ]);

    const { data: company, error: companyError } = companyResult;
    const { data: profile } = profileResult;

    if (companyError || !company) {
      return NextResponse.json(
        { success: false, error: 'Company not found' },
        { status: 404 }
      );
    }

    // Parse request
    const body = await request.json();
    const result = generateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid request', details: result.error.issues },
        { status: 400 }
      );
    }

    const { documentType, useAI, additionalContext, regulationId, taskId } = result.data;

    // Anonymize company profile for AI
    const anonymizedProfile = anonymizeCompanyProfile(company as Company);

    let content: string;
    let title: string;

    // Generate document based on type
    if (useAI) {
      // Use AI to generate document
      const prompt = buildDocumentDraftPrompt(
        documentType as DocumentType,
        anonymizedProfile,
        additionalContext
      );

      content = await sendMessage(prompt, {
        systemPrompt: DOCUMENT_DRAFT_SYSTEM_PROMPT,
        maxTokens: 8192,
        temperature: 0.5,
      });

      title = getTitleForType(documentType);
    } else {
      // Use templates
      switch (documentType) {
        case 'privacy_policy':
          content = generatePrivacyPolicyTemplate(anonymizedProfile);
          title = 'Privacy Policy';
          break;
        case 'dpia':
          content = generateDPIATemplate();
          title = 'Data Protection Impact Assessment';
          break;
        case 'ropa':
          content = generateROPATemplate(anonymizedProfile);
          title = 'Record of Processing Activities';
          break;
        default:
          // For other types, use AI
          const prompt = buildDocumentDraftPrompt(
            documentType as DocumentType,
            anonymizedProfile,
            additionalContext
          );
          content = await sendMessage(prompt, {
            systemPrompt: DOCUMENT_DRAFT_SYSTEM_PROMPT,
            maxTokens: 8192,
            temperature: 0.5,
          });
          title = getTitleForType(documentType);
      }
    }

    // Replace placeholders with company data
    const filledContent = replacePlaceholders(content, {
      company: company as Company,
      profile: profile as Profile | undefined,
    });

    // Get list of any remaining unfilled placeholders for audit
    const unfilledPlaceholders = getUnfilledPlaceholders(filledContent);

    // Save document to database
    const { data: document, error: insertError } = await supabase
      .from('documents')
      .insert({
        company_id: company.id,
        regulation_id: regulationId || null,
        task_id: taskId || null,
        title,
        document_type: documentType,
        content: filledContent,
        status: 'draft',
        version: 1,
      })
      .select()
      .single();

    if (insertError) {
      console.error('Document insert error:', insertError);
      return NextResponse.json(
        { success: false, error: 'Failed to save document' },
        { status: 500 }
      );
    }

    // Create audit log entry
    await supabase.from('document_audit_log').insert({
      document_id: document.id,
      profile_id: user.id,
      action: 'created',
      details: {
        documentType,
        useAI,
        generatedAt: new Date().toISOString(),
        placeholdersFilled: true,
        unfilledPlaceholders:
          unfilledPlaceholders.length > 0 ? unfilledPlaceholders : undefined,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: document.id,
        title: document.title,
        documentType: document.document_type,
        status: document.status,
        createdAt: document.created_at,
        unfilledPlaceholders:
          unfilledPlaceholders.length > 0 ? unfilledPlaceholders : undefined,
      },
    });
  } catch (error) {
    console.error('Document generation error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate document' },
      { status: 500 }
    );
  }
}

function getTitleForType(documentType: string): string {
  const titles: Record<string, string> = {
    privacy_policy: 'Privacy Policy',
    dpia: 'Data Protection Impact Assessment',
    ropa: 'Record of Processing Activities',
    data_processing_agreement: 'Data Processing Agreement',
    cookie_policy: 'Cookie Policy',
    subject_access_request_response: 'Subject Access Request Response',
    breach_notification: 'Data Breach Notification',
    consent_form: 'Consent Form',
    other: 'Compliance Document',
  };
  return titles[documentType] || 'Compliance Document';
}
