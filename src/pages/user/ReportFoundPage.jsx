import { ReportForm } from '../../components/items/ReportForm';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export function ReportFoundPage() {
  useDocumentTitle('Report Found Item');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#14243A]">Report a Found Item</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Share general details publicly while keeping unique verification clues confidential for safe ownership checks.
        </p>
      </div>
      <ReportForm key="found" type="found" />
    </div>
  );
}
