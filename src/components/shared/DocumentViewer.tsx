import { Button } from '@/components/ui/button';
import { ExternalLink, FileText } from 'lucide-react';

interface DocumentViewerProps {
  url: string;
  label?: string;
}

export default function DocumentViewer({ url, label = 'View Document' }: DocumentViewerProps) {
  const isPDF = url.toLowerCase().endsWith('.pdf');

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => window.open(url, '_blank')}
      className="flex items-center gap-2"
    >
      <FileText className="h-4 w-4" />
      {label}
      <ExternalLink className="h-3 w-3" />
    </Button>
  );
}
