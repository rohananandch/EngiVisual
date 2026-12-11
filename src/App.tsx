import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { SubjectsPage } from './pages/SubjectsPage';
import { VisualizersCatalogPage } from './pages/VisualizersCatalogPage';
import { PracticePage } from './pages/PracticePage';

// Visualizer Pages
import { CpuSchedulingPage } from './pages/os/CpuSchedulingPage';
import { PageReplacementPage } from './pages/os/PageReplacementPage';
import { MemoryAllocationPage } from './pages/os/MemoryAllocationPage';
import { BankersAlgorithmPage } from './pages/os/BankersAlgorithmPage';
import { SortingVisualizerPage } from './pages/dsa/SortingVisualizerPage';
import { BSTVisualizerPage } from './pages/dsa/BSTVisualizerPage';
import { GraphTraversalPage } from './pages/dsa/GraphTraversalPage';
import { DijkstraPage } from './pages/dsa/DijkstraPage';
import { LinkedListPage } from './pages/dsa/LinkedListPage';
import { IntelligentDFAGeneratorPage } from './pages/toc/IntelligentDFAGeneratorPage';
import { AutomataConversionsPage } from './pages/toc/AutomataConversionsPage';
import { FirstFollowPage } from './pages/compiler/FirstFollowPage';
import { LL1ParserPage } from './pages/compiler/LL1ParserPage';
import { CompilerPipelinePage } from './pages/compiler/CompilerPipelinePage';
import { AttributeClosurePage } from './pages/dbms/AttributeClosurePage';
import { BPlusTreePage } from './pages/dbms/BPlusTreePage';
import { LogicGatesPage } from './pages/digital/LogicGatesPage';
import { KMapPage } from './pages/digital/KMapPage';
import { TCPHandshakePage } from './pages/cn/TCPHandshakePage';
import { SlidingWindowPage } from './pages/cn/SlidingWindowPage';
import { PipeliningPage } from './pages/coa/PipeliningPage';
import { NotFoundPage } from './pages/NotFoundPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <div className="min-h-screen bg-[#0b0f17] text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/subjects" element={<SubjectsPage />} />
            <Route path="/subjects/:id" element={<SubjectsPage />} />
            <Route path="/visualizers" element={<VisualizersCatalogPage />} />
            <Route path="/practice" element={<PracticePage />} />

            {/* Subject-specific Visualizer Routes */}
            {/* OS Module */}
            <Route path="/os" element={<Navigate to="/os/cpu-scheduling" replace />} />
            <Route path="/os/cpu-scheduling" element={<CpuSchedulingPage />} />
            <Route path="/os/page-replacement" element={<PageReplacementPage />} />
            <Route path="/os/memory-allocation" element={<MemoryAllocationPage />} />
            <Route path="/os/fragmentation" element={<MemoryAllocationPage />} />
            <Route path="/os/bankers-algorithm" element={<BankersAlgorithmPage />} />

            {/* DSA Module */}
            <Route path="/dsa/sorting" element={<SortingVisualizerPage />} />
            <Route path="/dsa/binary-search-tree" element={<BSTVisualizerPage />} />
            <Route path="/dsa/graph-traversal" element={<GraphTraversalPage />} />
            <Route path="/dsa/dijkstra" element={<DijkstraPage />} />
            <Route path="/dsa/linked-list" element={<LinkedListPage />} />

            {/* TOC Module */}
            <Route path="/toc/dfa-simulator" element={<IntelligentDFAGeneratorPage />} />
            <Route path="/toc/automata-conversions" element={<AutomataConversionsPage />} />

            {/* Compiler Design Module */}
            <Route path="/compiler-design" element={<Navigate to="/compiler-design/pipeline" replace />} />
            <Route path="/compiler-design/pipeline" element={<CompilerPipelinePage />} />
            <Route path="/compiler-design/first-follow" element={<FirstFollowPage />} />
            <Route path="/compiler-design/ll1-parser" element={<LL1ParserPage />} />

            {/* DBMS Module */}
            <Route path="/dbms/attribute-closure" element={<AttributeClosurePage />} />
            <Route path="/dbms/b-plus-tree" element={<BPlusTreePage />} />

            {/* Digital Logic Module */}
            <Route path="/digital-logic/logic-gates" element={<LogicGatesPage />} />
            <Route path="/digital-logic/k-map" element={<KMapPage />} />

            {/* Computer Networks Module */}
            <Route path="/cn/tcp-handshake" element={<TCPHandshakePage />} />
            <Route path="/cn/sliding-window" element={<SlidingWindowPage />} />

            {/* COA Module */}
            <Route path="/coa/pipelining" element={<PipeliningPage />} />
            <Route path="/coa/cache-mapping" element={<PipeliningPage />} />

            {/* Fallback */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
};

export default App;
