import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle, MessageSquare } from 'lucide-react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

export default function ReviewScreen() {
  const location = useLocation();
  const navigate = useNavigate();
  const review = location.state?.review;
  const taskTitle = location.state?.taskTitle || 'Task';

  if (!review) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <p className="text-gray-600">No review data. Start from a task.</p>
          <Button className="mt-4" onClick={() => navigate('/dashboard')}>
            Back to dashboard
          </Button>
        </Card>
      </div>
    );
  }

  const approved = review.status === 'approved';

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 flex items-center justify-center">
      <Card className="max-w-xl w-full">
        <div className="text-center">
          {approved ? (
            <>
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-green-700">PR Approved!</h1>
              <p className="text-gray-600 mt-2">You used the team&apos;s patterns correctly. Great work.</p>
            </>
          ) : (
            <>
              <MessageSquare className="w-16 h-16 text-amber-500 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-amber-700">Changes requested</h1>
              <p className="text-gray-600 mt-2">Review the feedback below and resubmit when ready.</p>
            </>
          )}
        </div>
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <p className="font-medium text-gray-800">AI Review feedback</p>
          <p className="text-gray-600 mt-2">{review.feedback}</p>
          {review.hints?.length > 0 && (
            <ul className="mt-3 list-disc list-inside text-sm text-gray-600">
              {review.hints.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          )}
        </div>
        <div className="mt-6 flex gap-3 justify-center">
          <Button variant="secondary" onClick={() => navigate('/dashboard')}>
            Back to plan
          </Button>
          {!approved && (
            <Button onClick={() => navigate(-1)}>Back to task</Button>
          )}
        </div>
      </Card>
    </div>
  );
}
