import React, { useMemo } from 'react';
import { BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { ParsedOntology, ParsedAnnotations } from '../models/types';

interface StatsOverviewProps {
  ontology?: ParsedOntology | null;
  annotations?: ParsedAnnotations | null;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ ontology, annotations }) => {
  const stats = useMemo(() => {
    if (!ontology) return null;
    let bp = 0, mf = 0, cc = 0;
    for (const t of ontology.terms.values()) {
      if (t.namespace === 'biological_process') bp++;
      else if (t.namespace === 'molecular_function') mf++;
      else if (t.namespace === 'cellular_component') cc++;
    }
    return { bp, mf, cc, total: ontology.terms.size };
  }, [ontology]);

  const chartData = useMemo(() => {
    if (!stats) return [];
    return [
      { name: 'BP', count: stats.bp, fill: 'hsl(200, 75%, 45%)' },
      { name: 'MF', count: stats.mf, fill: 'hsl(280, 55%, 50%)' },
      { name: 'CC', count: stats.cc, fill: 'hsl(145, 55%, 40%)' },
    ];
  }, [stats]);

  if (!stats) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <BarChart3 className="h-4 w-4 text-primary" />
        <h3 className="font-semibold text-sm">Dataset Overview</h3>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3 rounded-lg bg-code text-center">
          <p className="text-2xl font-bold font-mono">{stats.total.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Total Terms</p>
        </div>
        <div className="p-3 rounded-lg bg-code text-center">
          <p className="text-2xl font-bold font-mono namespace-bp">{stats.bp.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Biological Process</p>
        </div>
        <div className="p-3 rounded-lg bg-code text-center">
          <p className="text-2xl font-bold font-mono namespace-mf">{stats.mf.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Molecular Function</p>
        </div>
        <div className="p-3 rounded-lg bg-code text-center">
          <p className="text-2xl font-bold font-mono namespace-cc">{stats.cc.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Cellular Component</p>
        </div>
      </div>

      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barSize={40}>
            <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={index} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {annotations && (
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-code text-center">
            <p className="text-2xl font-bold font-mono">{annotations.geneToTerms.size.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Unique Genes</p>
          </div>
          <div className="p-3 rounded-lg bg-code text-center">
            <p className="text-2xl font-bold font-mono">{annotations.annotations.length.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Annotations</p>
          </div>
        </div>
      )}
    </div>
  );
};
