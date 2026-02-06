'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DocumentGenerationModal } from '@/components/documents/DocumentGenerationModal';
import { FileText, Plus, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

interface Document {
  id: string;
  title: string;
  documentType: string;
  status: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

const documentTypes = [
  { value: 'privacy_policy', label: 'Privacy Policy' },
  { value: 'cookie_policy', label: 'Cookie Policy' },
  { value: 'dpia', label: 'Data Protection Impact Assessment' },
  { value: 'ropa', label: 'Record of Processing Activities' },
  { value: 'data_processing_agreement', label: 'Data Processing Agreement' },
  { value: 'subject_access_request_response', label: 'SAR Response Template' },
  { value: 'breach_notification', label: 'Breach Notification Template' },
  { value: 'consent_form', label: 'Consent Form' },
];

const statusColors: Record<string, string> = {
  draft: 'bg-yellow-100 text-yellow-800',
  review: 'bg-blue-100 text-blue-800',
  approved: 'bg-green-100 text-green-800',
  published: 'bg-purple-100 text-purple-800',
};

export default function DocumentsPage() {
  const searchParams = useSearchParams();
  const showGenerate = searchParams.get('generate') === 'true';

  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(showGenerate);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/documents');
      const data = await response.json();
      if (data.success) {
        setDocuments(data.data.documents);
      }
    } catch (error) {
      console.error('Failed to fetch documents:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Documents</h1>
          <p className="text-muted-foreground">
            Compliance documents and policies
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Generate Document
        </Button>
        <DocumentGenerationModal
          open={modalOpen}
          onOpenChange={setModalOpen}
        />
      </div>

      {documents.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium mb-2">No documents yet</h3>
            <p className="text-muted-foreground text-center mb-4">
              Generate your first compliance document to get started.
            </p>
            <Button onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Generate Document
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {documents.map((doc) => (
            <Link key={doc.id} href={`/documents/${doc.id}`}>
              <Card className="hover:bg-muted/50 transition-colors cursor-pointer h-full">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <FileText className="h-8 w-8 text-muted-foreground" />
                    <Badge className={statusColors[doc.status]}>{doc.status}</Badge>
                  </div>
                  <h3 className="font-medium mb-1">{doc.title}</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    {documentTypes.find((t) => t.value === doc.documentType)?.label ||
                      doc.documentType}
                  </p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>v{doc.version}</span>
                    <span>{format(new Date(doc.updatedAt), 'dd MMM yyyy')}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
