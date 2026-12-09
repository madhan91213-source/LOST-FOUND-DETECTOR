import { ReportForm } from '../../components/items/ReportForm';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export function ReportLostPage() {
  useDocumentTitle('Report Lost Item');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#14243A]">Report a Lost Item</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Provide clear item details, approximate location, and a photo so finders and AI matching can help locate it.
        </p>
      </div>
      <ReportForm key="lost" type="lost" />
    </div>
  );
}
