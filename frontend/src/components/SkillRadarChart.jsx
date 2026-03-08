import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend } from 'recharts';

export default function SkillRadarChart({ data }) {
  if (!data || Object.keys(data).length === 0) return null;
  const chartData = Object.entries(data).map(([subject, value]) => ({ subject, value, fullMark: 100 }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <RadarChart data={chartData}>
        <PolarGrid />
        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
        <PolarRadiusAxis angle={90} domain={[0, 100]} />
        <Radar name="Skills" dataKey="value" stroke="#00838f" fill="#00838f" fillOpacity={0.4} />
        <Legend />
      </RadarChart>
    </ResponsiveContainer>
  );
}
