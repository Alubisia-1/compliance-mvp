'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Building2,
  CheckCircle2,
  Edit3,
  Eye,
  FileText,
  Loader2,
  Plus,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import type { DocumentType } from '@/types';

interface PrefillData {
  companyName: string;
  legalName: string;
  companyNumber: string;
  registeredAddress: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  postcode: string;
  country: string;
  websiteUrl: string;
  contactEmail: string;
  contactPhone: string;
  dpoName: string;
  dpoEmail: string;
  dataPractices: {
    handlesPersonalData: boolean;
    handlesHealthData: boolean;
    handlesChildrenData: boolean;
    handlesCriminalData: boolean;
    handlesFinancialData: boolean;
    conductsCreditChecks: boolean;
    sendsMarketingEmails: boolean;
    usesAutomatedDecisions: boolean;
    transfersDataInternationally: boolean;
    hasWebsite: boolean;
    usesCookies: boolean;
  };
  dataTypes: string[];
  suggestedProcessors: Array<{
    name: string;
    services: string;
    category: string;
  }>;
  sources: {
    companyName: string | null;
    address: string | null;
    websiteUrl: string | null;
    contactEmail: string | null;
    contactPhone: string | null;
    dataTypes: string | null;
  };
}

interface Processor {
  id: string;
  name: string;
  address: string;
  services: string;
  isSelected: boolean;
}

interface EditableField {
  value: string;
  isEditing: boolean;
  source: string | null;
}

interface DocumentGenerationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDocumentType?: DocumentType;
  regulationId?: string;
  taskId?: string;
}

const documentTypes: { value: DocumentType; label: string; requiresProcessors?: boolean }[] = [
  { value: 'privacy_policy', label: 'Privacy Policy' },
  { value: 'cookie_policy', label: 'Cookie Policy' },
  { value: 'dpia', label: 'Data Protection Impact Assessment' },
  { value: 'ropa', label: 'Record of Processing Activities' },
  { value: 'data_processing_agreement', label: 'Data Processing Agreement', requiresProcessors: true },
  { value: 'subject_access_request_response', label: 'SAR Response Template' },
  { value: 'breach_notification', label: 'Breach Notification Template' },
  { value: 'consent_form', label: 'Consent Form' },
];

export function DocumentGenerationModal({
  open,
  onOpenChange,
  defaultDocumentType,
  regulationId,
  taskId,
}: DocumentGenerationModalProps) {
  const router = useRouter();

  // State
  const [step, setStep] = useState<'select' | 'configure' | 'preview'>('select');
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [previewContent, setPreviewContent] = useState<string>('');

  const [selectedType, setSelectedType] = useState<DocumentType | ''>(defaultDocumentType || '');
  const [useAI, setUseAI] = useState(true);

  const [prefillData, setPrefillData] = useState<PrefillData | null>(null);

  // Editable fields
  const [companyName, setCompanyName] = useState<EditableField>({
    value: '',
    isEditing: false,
    source: null,
  });
  const [registeredAddress, setRegisteredAddress] = useState<EditableField>({
    value: '',
    isEditing: false,
    source: null,
  });
  const [websiteUrl, setWebsiteUrl] = useState<EditableField>({
    value: '',
    isEditing: false,
    source: null,
  });
  const [contactEmail, setContactEmail] = useState<EditableField>({
    value: '',
    isEditing: false,
    source: null,
  });
  const [contactPhone, setContactPhone] = useState<EditableField>({
    value: '',
    isEditing: false,
    source: null,
  });

  // Data types selection
  const [selectedDataTypes, setSelectedDataTypes] = useState<string[]>([]);

  // Processors for DPA
  const [processors, setProcessors] = useState<Processor[]>([]);

  // Fetch prefill data when modal opens
  const fetchPrefillData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/company/prefill');
      const data = await response.json();

      if (data.success) {
        const prefill = data.data as PrefillData;
        setPrefillData(prefill);

        // Set editable fields
        setCompanyName({
          value: prefill.companyName,
          isEditing: false,
          source: prefill.sources.companyName,
        });
        setRegisteredAddress({
          value: prefill.registeredAddress,
          isEditing: false,
          source: prefill.sources.address,
        });
        setWebsiteUrl({
          value: prefill.websiteUrl,
          isEditing: !prefill.websiteUrl,
          source: prefill.sources.websiteUrl,
        });
        setContactEmail({
          value: prefill.contactEmail,
          isEditing: !prefill.contactEmail,
          source: prefill.sources.contactEmail,
        });
        setContactPhone({
          value: prefill.contactPhone,
          isEditing: !prefill.contactPhone,
          source: prefill.sources.contactPhone,
        });

        // Set data types
        setSelectedDataTypes(prefill.dataTypes);

        // Set suggested processors
        setProcessors(
          prefill.suggestedProcessors.map((p, i) => ({
            id: `suggested-${i}`,
            name: p.name,
            address: '',
            services: p.services,
            isSelected: true,
          }))
        );
      } else {
        toast.error('Failed to load company data');
      }
    } catch (error) {
      console.error('Failed to fetch prefill data:', error);
      toast.error('Failed to load company data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      fetchPrefillData();
      setStep('select');
      setPreviewContent('');
    }
  }, [open, fetchPrefillData]);

  // Check if selected document type requires processors
  const requiresProcessors = documentTypes.find(
    (t) => t.value === selectedType
  )?.requiresProcessors;

  // Add a new processor
  const addProcessor = () => {
    setProcessors((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        name: '',
        address: '',
        services: '',
        isSelected: true,
      },
    ]);
  };

  // Update a processor
  const updateProcessor = (id: string, field: keyof Processor, value: string | boolean) => {
    setProcessors((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    );
  };

  // Remove a processor
  const removeProcessor = (id: string) => {
    setProcessors((prev) => prev.filter((p) => p.id !== id));
  };

  // Handle preview
  const handlePreview = async () => {
    if (!selectedType) return;

    setPreviewing(true);
    try {
      // For preview, we could call an API endpoint or generate a sample
      // For now, show a placeholder preview
      const docTypeLabel = documentTypes.find((t) => t.value === selectedType)?.label;
      setPreviewContent(`
# ${docTypeLabel}

**Company:** ${companyName.value}
**Address:** ${registeredAddress.value}
${websiteUrl.value ? `**Website:** ${websiteUrl.value}` : ''}
${contactEmail.value ? `**Contact Email:** ${contactEmail.value}` : ''}
${contactPhone.value ? `**Contact Phone:** ${contactPhone.value}` : ''}

## Data Types Processed
${selectedDataTypes.map((dt) => `- ${dt}`).join('\n')}

${
  requiresProcessors && processors.filter((p) => p.isSelected && p.name).length > 0
    ? `## Data Processors
${processors
  .filter((p) => p.isSelected && p.name)
  .map((p) => `- **${p.name}**: ${p.services}${p.address ? ` (${p.address})` : ''}`)
  .join('\n')}`
    : ''
}

---
*This is a preview. The actual document will contain complete legal text tailored to your business.*
      `);
      setStep('preview');
    } catch (error) {
      toast.error('Failed to generate preview');
    } finally {
      setPreviewing(false);
    }
  };

  // Handle generate
  const handleGenerate = async () => {
    if (!selectedType) {
      toast.error('Please select a document type');
      return;
    }

    setGenerating(true);
    try {
      // Build additional context from form data
      const additionalContext = [
        `Company Name: ${companyName.value}`,
        `Address: ${registeredAddress.value}`,
        websiteUrl.value && `Website: ${websiteUrl.value}`,
        contactEmail.value && `Contact Email: ${contactEmail.value}`,
        contactPhone.value && `Contact Phone: ${contactPhone.value}`,
        selectedDataTypes.length > 0 && `Data Types: ${selectedDataTypes.join(', ')}`,
        requiresProcessors &&
          processors.filter((p) => p.isSelected && p.name).length > 0 &&
          `Processors: ${processors
            .filter((p) => p.isSelected && p.name)
            .map((p) => `${p.name} (${p.services})`)
            .join('; ')}`,
      ]
        .filter(Boolean)
        .join('\n');

      const response = await fetch('/api/documents/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentType: selectedType,
          useAI,
          additionalContext,
          regulationId,
          taskId,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Document generated successfully');
        onOpenChange(false);
        router.push(`/documents/${data.data.id}`);
      } else {
        toast.error(data.error || 'Failed to generate document');
      }
    } catch (error) {
      console.error('Generate error:', error);
      toast.error('Failed to generate document');
    } finally {
      setGenerating(false);
    }
  };

  // Render field with source badge and edit toggle
  const renderEditableField = (
    label: string,
    field: EditableField,
    setField: React.Dispatch<React.SetStateAction<EditableField>>,
    placeholder: string,
    type: 'input' | 'textarea' = 'input'
  ) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">{label}</Label>
        <div className="flex items-center gap-2">
          {field.source && !field.isEditing && (
            <Badge variant="secondary" className="text-xs">
              <CheckCircle2 className="h-3 w-3 mr-1" />
              {field.source}
            </Badge>
          )}
          {field.value && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2"
              onClick={() =>
                setField((prev) => ({ ...prev, isEditing: !prev.isEditing }))
              }
            >
              <Edit3 className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>
      {field.isEditing || !field.value ? (
        type === 'textarea' ? (
          <Textarea
            value={field.value}
            onChange={(e) =>
              setField((prev) => ({ ...prev, value: e.target.value }))
            }
            placeholder={placeholder}
            className="min-h-20"
          />
        ) : (
          <Input
            value={field.value}
            onChange={(e) =>
              setField((prev) => ({ ...prev, value: e.target.value }))
            }
            placeholder={placeholder}
          />
        )
      ) : (
        <div className="bg-muted rounded-md px-3 py-2 text-sm">{field.value}</div>
      )}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Generate Document
          </DialogTitle>
          <DialogDescription>
            {step === 'select' && 'Choose a document type to generate'}
            {step === 'configure' && 'Review and customize the auto-detected information'}
            {step === 'preview' && 'Preview your document before generating'}
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            {/* Step 1: Select Document Type */}
            {step === 'select' && (
              <div className="space-y-6 py-4">
                <div className="space-y-2">
                  <Label>Document Type</Label>
                  <Select
                    value={selectedType}
                    onValueChange={(value) => setSelectedType(value as DocumentType)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select document type" />
                    </SelectTrigger>
                    <SelectContent>
                      {documentTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="useAI"
                    checked={useAI}
                    onCheckedChange={(checked) => setUseAI(checked === true)}
                  />
                  <Label htmlFor="useAI" className="text-sm flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    Use AI to customize the document
                  </Label>
                </div>
                <p className="text-xs text-muted-foreground">
                  {useAI
                    ? "AI will tailor the document to your company's specific data practices and requirements."
                    : 'A standard template will be generated. You can customize it later.'}
                </p>
              </div>
            )}

            {/* Step 2: Configure Details */}
            {step === 'configure' && prefillData && (
              <div className="space-y-6 py-4">
                {/* Auto-detected company info */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <h3 className="font-medium">Company Information</h3>
                  </div>

                  <div className="grid gap-4">
                    {renderEditableField(
                      'Company Name',
                      companyName,
                      setCompanyName,
                      'Enter company name'
                    )}
                    {renderEditableField(
                      'Registered Address',
                      registeredAddress,
                      setRegisteredAddress,
                      'Enter registered address',
                      'textarea'
                    )}
                    <div className="grid gap-4 sm:grid-cols-2">
                      {renderEditableField(
                        'Website URL',
                        websiteUrl,
                        setWebsiteUrl,
                        'https://example.com'
                      )}
                      {renderEditableField(
                        'Contact Email',
                        contactEmail,
                        setContactEmail,
                        'contact@example.com'
                      )}
                    </div>
                    {renderEditableField(
                      'Contact Phone',
                      contactPhone,
                      setContactPhone,
                      '+44 20 1234 5678'
                    )}
                  </div>
                </div>

                <Separator />

                {/* Data Types */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">Data Types Processed</h3>
                    <Badge variant="secondary" className="text-xs">
                      From Onboarding
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    {prefillData.dataTypes.length > 0 ? (
                      prefillData.dataTypes.map((dataType, i) => (
                        <div key={i} className="flex items-center space-x-2">
                          <Checkbox
                            id={`dataType-${i}`}
                            checked={selectedDataTypes.includes(dataType)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedDataTypes((prev) => [...prev, dataType]);
                              } else {
                                setSelectedDataTypes((prev) =>
                                  prev.filter((dt) => dt !== dataType)
                                );
                              }
                            }}
                          />
                          <Label htmlFor={`dataType-${i}`} className="text-sm">
                            {dataType}
                          </Label>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No specific data types detected. Standard personal data will be assumed.
                      </p>
                    )}
                  </div>
                </div>

                {/* Processors section for DPA */}
                {requiresProcessors && (
                  <>
                    <Separator />
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium">Data Processors</h3>
                          <p className="text-xs text-muted-foreground">
                            Third parties who process data on your behalf
                          </p>
                        </div>
                        <Button variant="outline" size="sm" onClick={addProcessor}>
                          <Plus className="h-4 w-4 mr-1" />
                          Add Processor
                        </Button>
                      </div>

                      {processors.length > 0 ? (
                        <div className="space-y-4">
                          {processors.map((processor) => (
                            <div
                              key={processor.id}
                              className="border rounded-lg p-4 space-y-3"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex items-center space-x-2">
                                  <Checkbox
                                    checked={processor.isSelected}
                                    onCheckedChange={(checked) =>
                                      updateProcessor(
                                        processor.id,
                                        'isSelected',
                                        checked === true
                                      )
                                    }
                                  />
                                  {processor.id.startsWith('suggested') && (
                                    <Badge variant="secondary" className="text-xs">
                                      Suggested
                                    </Badge>
                                  )}
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                                  onClick={() => removeProcessor(processor.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>

                              <div className="grid gap-3">
                                <div className="space-y-1">
                                  <Label className="text-xs">Processor Name</Label>
                                  <Input
                                    value={processor.name}
                                    onChange={(e) =>
                                      updateProcessor(processor.id, 'name', e.target.value)
                                    }
                                    placeholder="e.g., Google Analytics, Mailchimp"
                                    disabled={!processor.isSelected}
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-xs">Services Provided</Label>
                                  <Input
                                    value={processor.services}
                                    onChange={(e) =>
                                      updateProcessor(
                                        processor.id,
                                        'services',
                                        e.target.value
                                      )
                                    }
                                    placeholder="e.g., Email marketing, Analytics"
                                    disabled={!processor.isSelected}
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-xs">
                                    Address{' '}
                                    <span className="text-muted-foreground">(optional)</span>
                                  </Label>
                                  <Input
                                    value={processor.address}
                                    onChange={(e) =>
                                      updateProcessor(
                                        processor.id,
                                        'address',
                                        e.target.value
                                      )
                                    }
                                    placeholder="Processor's registered address"
                                    disabled={!processor.isSelected}
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="border rounded-lg p-6 text-center">
                          <p className="text-sm text-muted-foreground mb-2">
                            No processors added yet
                          </p>
                          <Button variant="outline" size="sm" onClick={addProcessor}>
                            <Plus className="h-4 w-4 mr-1" />
                            Add Processor
                          </Button>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Step 3: Preview */}
            {step === 'preview' && (
              <div className="space-y-4 py-4">
                <div className="bg-muted rounded-lg p-4 max-h-80 overflow-y-auto">
                  <pre className="whitespace-pre-wrap text-sm font-mono">
                    {previewContent}
                  </pre>
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  This is a simplified preview. The generated document will be fully formatted.
                </p>
              </div>
            )}
          </>
        )}

        <DialogFooter className="flex-col sm:flex-row gap-2">
          {step === 'select' && (
            <>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => setStep('configure')}
                disabled={!selectedType || loading}
              >
                Continue
              </Button>
            </>
          )}

          {step === 'configure' && (
            <>
              <Button variant="outline" onClick={() => setStep('select')}>
                Back
              </Button>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handlePreview}
                  disabled={previewing}
                >
                  {previewing ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Eye className="h-4 w-4 mr-2" />
                  )}
                  Preview
                </Button>
                <Button onClick={handleGenerate} disabled={generating}>
                  {generating ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <FileText className="h-4 w-4 mr-2" />
                  )}
                  Generate
                </Button>
              </div>
            </>
          )}

          {step === 'preview' && (
            <>
              <Button variant="outline" onClick={() => setStep('configure')}>
                Back to Edit
              </Button>
              <Button onClick={handleGenerate} disabled={generating}>
                {generating ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <FileText className="h-4 w-4 mr-2" />
                )}
                Generate Document
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
