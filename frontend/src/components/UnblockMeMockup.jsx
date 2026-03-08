import Card from './ui/Card';

export default function UnblockMeMockup() {
  return (
    <Card className="sticky top-4">
      <h3 className="font-semibold text-amdocs-blue mb-2">Unblock Me</h3>
      <p className="text-sm text-gray-600 mb-4">Ask the AI assistant for hints (mockup).</p>
      <div className="border border-gray-200 rounded-lg p-3 bg-gray-50 text-sm text-gray-500">
        e.g. &quot;How do I connect to the billing database?&quot;
      </div>
      <p className="text-xs text-gray-400 mt-2">In production: searches internal docs and returns targeted hints.</p>
    </Card>
  );
}
