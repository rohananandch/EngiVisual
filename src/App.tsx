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
import { SortingVisualizerPage } from './pages/dsa/SortingVisualizerPage';
import { BSTVisualizerPage } from './pages/dsa/BSTVisualizerPage';
import { GraphTraversalPage } from './pages/dsa/GraphTraversalPage';
import { DijkstraPage } from './pages/dsa/DijkstraPage';
import { LinkedListPage } from './pages/dsa/LinkedListPage';
import { IntelligentDFAGeneratorPage } from './pages/toc/IntelligentDFAGeneratorPage';
import { AutomataConversionsPage } from './pages/toc/AutomataConversionsPage';
import { FirstFollowPage } from './pages/compiler/FirstFollowPage';
import { LL1ParserPage } from './pages/compiler/LL1ParserPage';
import { LogicGatesPage } from './pages/digital/LogicGatesPage';
import { TCPHandshakePage } from './pages/cn/TCPHandshakePage';
import { BankersAlgorithmPage } from './pages/os/BankersAlgorithmPage';
import { AttributeClosurePage } from './pages/dbms/AttributeClosurePage';
import { BPlusTreePage } from './pages/dbms/BPlusTreePage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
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
            <Route path="/os/cpu-scheduling" element={<CpuSchedulingPage />} />
            <Route path="/os/page-replacement" element={<PageReplacementPage />} />
            <Route path="/os/memory-allocation" element={<MemoryAllocationPage />} />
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
            <Route path="/compiler-design/first-follow" element={<FirstFollowPage />} />
            <Route path="/compiler-design/ll1-parser" element={<LL1ParserPage />} />

            {/* Digital Logic Module */}
            <Route path="/digital-logic/logic-gates" element={<LogicGatesPage />} />

            {/* DBMS Module */}
            <Route path="/dbms/attribute-closure" element={<AttributeClosurePage />} />
            <Route path="/dbms/b-plus-tree" element={<BPlusTreePage />} />

            {/* Computer Networks Module */}
            <Route path="/cn/tcp-handshake" element={<TCPHandshakePage />} />

            {/* Fallback to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
};

export default App;
