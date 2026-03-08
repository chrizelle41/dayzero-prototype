import { useState } from 'react';
import Button from './ui/Button';

export default function CodeEditor({ starterCode, onSubmit, loading }) {
  const [code, setCode] = useState(starterCode || '');

  return (
    <div className="flex flex-col h-full border border-gray-200 rounded-lg overflow-hidden bg-gray-900">
      <div className="flex items-center gap-2 px-3 py-2 bg-gray-800 text-gray-400 text-sm">
        <span>DatabaseConfig.java</span>
      </div>
      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        className="flex-1 w-full p-4 font-mono text-sm text-green-400 bg-gray-900 resize-none focus:outline-none min-h-[280px]"
        spellCheck={false}
        placeholder="// Your code here"
      />
      <div className="px-4 py-3 bg-gray-800 flex justify-end gap-2">
        <Button onClick={() => onSubmit(code)} disabled={loading} variant="primary">
          {loading ? 'Submitting…' : 'Commit & Push'}
        </Button>
      </div>
    </div>
  );
}
