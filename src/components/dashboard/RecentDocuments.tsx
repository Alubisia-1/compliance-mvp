'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, ArrowRight, Plus } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Document {
  id: string;
  title: string;
  documentType: string;
  status: string;
  updatedAt: string;
}

interface RecentDocumentsProps {
  documents: Document[];
}

const statusColors: Record<string, string> = {
  draft: 'bg-yellow-100 text-yellow-800',
  review: 'bg-blue-100 text-blue-800',
  approved: 'bg-green-100 text-green-800',
  published: 'bg-purple-100 text-purple-800',
};

const typeLabels: Record<string, string> = {
  privacy_policy: 'Privacy Policy',
  dpia: 'DPIA',
  ropa: 'ROPA',
  cookie_policy: 'Cookie Policy',
  data_processing_agreement: 'DPA',
};

export function RecentDocuments({ documents }: RecentDocumentsProps) {
  const recentDocs = documents.slice(0, 4);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <FileText className="h-5 w-5" />
            Recent Documents
          </CardTitle>
          <Button variant="outline" size="sm" asChild>
            <Link href="/documents?generate=true">
              <Plus className="h-4 w-4 mr-1" />
              New
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {recentDocs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <FileText className="h-10 w-10 text-muted-foreground/50 mb-2" />
            <p className="text-sm text-muted-foreground mb-4">No documents yet</p>
            <Button asChild>
              <Link href="/documents?generate=true">
                <Plus className="h-4 w-4 mr-2" />
                Generate your first document
              </Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {recentDocs.map((doc) => (
              <Link
                key={doc.id}
                href={`/documents/${doc.id}`}
                className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors"
              >
                <div className="space-y-1">
                  <p className="text-sm font-medium">{doc.title}</p>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {typeLabels[doc.documentType] || doc.documentType}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(doc.updatedAt), { addSuffix: true })}
                    </span>
                  </div>
                </div>
                <Badge className={statusColors[doc.status] || ''}>
                  {doc.status}
                </Badge>
              </Link>
            ))}
            <Button variant="ghost" className="w-full" asChild>
              <Link href="/documents">
                View all documents
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
