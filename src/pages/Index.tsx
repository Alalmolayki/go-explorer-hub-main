import React, { useState } from 'react';
import { Dna, Upload, Search, GitCompareArrows, TreePine, BarChart3 } from 'lucide-react';
import { FileUploadZone } from '../components/FileUploadZone';
import { TermSearch } from '../components/TermSearch';
import { TermTree } from '../components/TermTree';
import { TermDetail } from '../components/TermDetail';
import { ComparisonTool } from '../components/ComparisonTool';
import { StatsOverview } from '../components/StatsOverview';
import { useGOData } from '../hooks/useGOData';
import type { IGoTerm } from '../models/types';

type Tab = 'upload' | 'explore' | 'compare' | 'stats';

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'upload', label: 'Upload', icon: <Upload className="h-4 w-4" /> },
  { id: 'explore', label: 'Explore', icon: <Search className="h-4 w-4" /> },
  { id: 'compare', label: 'Compare', icon: <GitCompareArrows className="h-4 w-4" /> },
  { id: 'stats', label: 'Statistics', icon: <BarChart3 className="h-4 w-4" /> },
];

const Index = () => {
  const {
    data, loading, error,
    loadObo, loadGaf,
    searchTerms, getGenesForTerm, getTermsForGene, getAllGenes,
  } = useGOData();

  const [activeTab, setActiveTab] = useState<Tab>('upload');
  const [selectedTerm, setSelectedTerm] = useState<IGoTerm | null>(null);
  const [oboFileName, setOboFileName] = useState<string>('');
  const [gafFileName, setGafFileName] = useState<string>('');

  const hasOntology = !!data.ontology;
  const hasAnnotations = !!data.annotations;

  const handleOboUpload = (file: File) => {
    setOboFileName(file.name);
    loadObo(file);
  };

  const handleGafUpload = (file: File) => {
    setGafFileName(file.name);
    loadGaf(file);
  };

  const handleSelectTerm = (term: IGoTerm) => {
    setSelectedTerm(term);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border surface-elevated sticky top-0 z-30">
        <div className="container max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary">
              <Dna className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight leading-none">GOAS</h1>
              <p className="text-[11px] text-muted-foreground">Gene Ontology Analysis System</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {hasOntology && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent/10 text-accent font-mono">
                {data.ontology!.terms.size.toLocaleString()} terms
              </span>
            )}
            {hasAnnotations && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-mono">
                {data.annotations!.geneToTerms.size.toLocaleString()} genes
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="border-b border-border surface-elevated">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="flex gap-1">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                disabled={tab.id !== 'upload' && !hasOntology}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors
                  ${activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'}
                  disabled:opacity-30 disabled:pointer-events-none
                `}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Error Banner */}
      {error && (
        <div className="container max-w-7xl mx-auto px-4 mt-4">
          <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>
        </div>
      )}

      {/* Content */}
      <main className="container max-w-7xl mx-auto px-4 py-6">
        {/* Upload Tab */}
        {activeTab === 'upload' && (
          <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-2">Load Your Data</h2>
              <p className="text-sm text-muted-foreground">
                Upload OBO ontology and GAF annotation files to begin analysis.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FileUploadZone
                label="Ontology File (.obo)"
                accept=".obo"
                description="Gene Ontology OBO format"
                onFileLoaded={handleOboUpload}
                isLoading={loading.obo}
                isLoaded={hasOntology}
                fileInfo={oboFileName || undefined}
              />
              <FileUploadZone
                label="Annotation File (.gaf)"
                accept=".gaf,.gz"
                description="Gene Association Format"
                onFileLoaded={handleGafUpload}
                isLoading={loading.gaf}
                isLoaded={hasAnnotations}
                fileInfo={gafFileName || undefined}
              />
            </div>

            {hasOntology && (
              <div className="text-center pt-4 animate-fade-in">
                <button
                  onClick={() => setActiveTab('explore')}
                  className="px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 transition-colors"
                >
                  Start Exploring →
                </button>
              </div>
            )}
          </div>
        )}

        {/* Explore Tab */}
        {activeTab === 'explore' && hasOntology && (
          <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 animate-fade-in">
            {/* Left Panel */}
            <div className="space-y-6">
              <TermSearch
                searchTerms={searchTerms}
                onSelectTerm={handleSelectTerm}
                disabled={!hasOntology}
              />
              <div className="border border-border rounded-lg p-3 surface-elevated">
                <TermTree
                  ontology={data.ontology!}
                  annotations={data.annotations}
                  selectedTermId={selectedTerm?.id}
                  onSelectTerm={handleSelectTerm}
                />
              </div>
            </div>

            {/* Right Panel — Term Detail */}
            <div className="border border-border rounded-lg p-5 surface-elevated min-h-[300px]">
              {selectedTerm ? (
                <TermDetail
                  term={selectedTerm}
                  ontology={data.ontology!}
                  annotations={data.annotations}
                  onNavigate={handleSelectTerm}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground gap-3 py-16">
                  <TreePine className="h-12 w-12 opacity-30" />
                  <p className="text-sm">Select a term from the tree or search to view details.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Compare Tab */}
        {activeTab === 'compare' && hasOntology && (
          <div className="max-w-3xl mx-auto animate-fade-in">
            {hasAnnotations ? (
              <ComparisonTool
                annotations={data.annotations!}
                ontology={data.ontology}
                allGenes={getAllGenes()}
              />
            ) : (
              <div className="text-center py-16 text-muted-foreground">
                <GitCompareArrows className="h-12 w-12 mx-auto opacity-30 mb-3" />
                <p className="text-sm">Load a GAF annotation file to compare genes.</p>
              </div>
            )}
          </div>
        )}

        {/* Stats Tab */}
        {activeTab === 'stats' && hasOntology && (
          <div className="max-w-3xl mx-auto animate-fade-in">
            <StatsOverview ontology={data.ontology} annotations={data.annotations} />
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
