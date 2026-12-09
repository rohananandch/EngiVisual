export interface Subject {
  id: string;
  name: string;
  code: string;
  description: string;
  icon: string;
  color: string;
  visualizerCount: number;
  availableVisualizers: {
    id: string;
    title: string;
    description: string;
    status: 'ready' | 'beta' | 'planned';
    path: string;
    badge?: string;
  }[];
}

export const SUBJECTS: Subject[] = [
  {
    id: 'os',
    name: 'Operating Systems',
    code: 'OS',
    description: 'Understand process scheduling, virtual memory paging, frame replacement, and memory allocation strategies.',
    icon: 'Cpu',
    color: 'from-blue-500/20 to-cyan-500/10 border-blue-500/30 text-blue-400',
    visualizerCount: 4,
    availableVisualizers: [
      {
        id: 'cpu-scheduling',
        title: 'CPU Scheduling Algorithms',
        description: 'Simulate FCFS, SJF, SRTF, Non-preemptive & Preemptive Priority, and Round Robin with animated Gantt charts.',
        status: 'ready',
        path: '/os/cpu-scheduling',
        badge: 'Fully Interactive'
      },
      {
        id: 'page-replacement',
        title: 'Virtual Memory & Paging',
        description: 'FIFO, LRU, and Optimal replacement algorithms with hit/fault tracking, Belady anomaly detection, and frame states.',
        status: 'ready',
        path: '/os/page-replacement',
        badge: 'Fully Interactive'
      },
      {
        id: 'memory-allocation',
        title: 'Memory Fragmentation & Fit',
        description: 'Fixed and Variable partitioning simulations for First Fit, Best Fit, and Worst Fit with internal & external fragmentation.',
        status: 'ready',
        path: '/os/memory-allocation',
        badge: 'Fully Interactive'
      },
      {
        id: 'bankers-algorithm',
        title: "Banker's Deadlock Avoidance",
        description: 'Safe state detection, Resource-Request evaluation, and allocation matrix manipulation.',
        status: 'ready',
        path: '/os/bankers-algorithm',
        badge: 'New'
      }
    ]
  },
  {
    id: 'dsa',
    name: 'Data Structures & Algorithms',
    code: 'DSA',
    description: 'Step through sorting, searching, linked data structures, trees, heaps, and graph traversals with real-time state analysis.',
    icon: 'Binary',
    color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-400',
    visualizerCount: 5,
    availableVisualizers: [
      {
        id: 'sorting',
        title: 'Sorting Algorithms Suite',
        description: 'Bubble, Selection, Insertion, Merge, Quick, Heap, and Radix Sort with element comparisons and swap metrics.',
        status: 'ready',
        path: '/dsa/sorting',
        badge: 'Interactive'
      },
      {
        id: 'binary-search-tree',
        title: 'Binary Search Tree & AVL',
        description: 'Interactive tree operations: insert, delete, search, inorder traversal with visual tree balancing and rotations.',
        status: 'ready',
        path: '/dsa/binary-search-tree',
        badge: 'Interactive'
      },
      {
        id: 'graph-traversal',
        title: 'Graph Algorithms (BFS & DFS)',
        description: 'Breadth-First and Depth-First search with visitor queues, call stacks, and edge exploration states.',
        status: 'ready',
        path: '/dsa/graph-traversal',
        badge: 'Interactive'
      },
      {
        id: 'dijkstra',
        title: "Dijkstra's Shortest Path",
        description: 'Single-source shortest path calculation with priority queue extraction and relaxation visualization.',
        status: 'ready',
        path: '/dsa/dijkstra',
        badge: 'Interactive'
      },
      {
        id: 'linked-list',
        title: 'Linked List Operations',
        description: 'Singly and doubly linked lists with pointer redirection, node insertion, and deletion walkthroughs.',
        status: 'ready',
        path: '/dsa/linked-list',
        badge: 'Interactive'
      }
    ]
  },
  {
    id: 'toc',
    name: 'Theory of Computation',
    code: 'TOC',
    description: 'Explore automata theory with interactive state diagrams: DFA simulation, NFA to DFA subset construction, and regex testing.',
    icon: 'Network',
    color: 'from-purple-500/20 to-pink-500/10 border-purple-500/30 text-purple-400',
    visualizerCount: 2,
    availableVisualizers: [
      {
        id: 'dfa-simulator',
        title: 'Intelligent DFA / NFA Generator',
        description: 'Natural language prompt to automaton synthesis, condition composition (starts/ends/contains/parity), and live tape tracing.',
        status: 'ready',
        path: '/toc/dfa-simulator',
        badge: 'NLP AI Synthesizer'
      },
      {
        id: 'automata-conversions',
        title: 'Automata Conversions Suite',
        description: 'Thompson Construction (Regex → ε-NFA), Subset Construction (NFA → DFA), Hopcroft Minimization, and State Elimination (DFA → Regex).',
        status: 'ready',
        path: '/toc/automata-conversions',
        badge: 'Compiler Suite'
      }
    ]
  },
  {
    id: 'compiler-design',
    name: 'Compiler Design',
    code: 'CD',
    description: 'Demystify lexical analysis, syntax analysis, FIRST & FOLLOW sets, LL(1) parsing tables, and syntax trees.',
    icon: 'FileCode2',
    color: 'from-amber-500/20 to-yellow-500/10 border-amber-500/30 text-amber-400',
    visualizerCount: 2,
    availableVisualizers: [
      {
        id: 'compiler-pipeline',
        title: '6-Phase Compiler Pipeline (Lexical → Optimization)',
        description: 'End-to-end compilation: Lexical Tokens, Syntax Tree (AST), Semantic Symbol Table, TAC, Quadruples, Triples & Optimization.',
        status: 'ready',
        path: '/compiler-design/pipeline',
        badge: 'Interactive'
      },
      {
        id: 'first-follow',
        title: 'FIRST & FOLLOW Set Generator',
        description: 'Compute FIRST and FOLLOW sets for arbitrary context-free grammars with step-by-step mathematical derivations.',
        status: 'ready',
        path: '/compiler-design/first-follow',
        badge: 'Interactive'
      },
      {
        id: 'll1-parser',
        title: 'LL(1) Predictive Parsing Table',
        description: 'Construct parse tables, verify LL(1) grammar compliance, and trace input strings step-by-step with parser stack.',
        status: 'ready',
        path: '/compiler-design/ll1-parser',
        badge: 'Interactive'
      }
    ]
  },
  {
    id: 'dbms',
    name: 'Database Management Systems',
    code: 'DBMS',
    description: 'Functional dependencies, candidate key finding, BCNF / 3NF decomposition, and B+ Tree indexing.',
    icon: 'Database',
    color: 'from-rose-500/20 to-red-500/10 border-rose-500/30 text-rose-400',
    visualizerCount: 2,
    availableVisualizers: [
      {
        id: 'attribute-closure',
        title: 'Functional Dependencies & Closure',
        description: 'Compute attribute closure X+, find candidate keys, and verify normal forms (1NF, 2NF, 3NF, BCNF).',
        status: 'ready',
        path: '/dbms/attribute-closure',
        badge: 'Interactive'
      },
      {
        id: 'b-plus-tree',
        title: 'B+ Tree Indexing Visualizer',
        description: 'Simulate search, insertion, node splitting, and leaf node chaining in database indexing.',
        status: 'ready',
        path: '/dbms/b-plus-tree',
        badge: 'Interactive'
      }
    ]
  },
  {
    id: 'cn',
    name: 'Computer Networks',
    code: 'CN',
    description: 'Protocol simulation, TCP handshakes, sliding window ARQ (Stop-and-Wait, Go-Back-N), and subnet calculators.',
    icon: 'Radio',
    color: 'from-sky-500/20 to-indigo-500/10 border-sky-500/30 text-sky-400',
    visualizerCount: 2,
    availableVisualizers: [
      {
        id: 'tcp-handshake',
        title: 'TCP 3-Way Handshake & Teardown',
        description: 'Client-Server packet exchange (SYN, SYN-ACK, ACK, FIN) with sequence numbers, state machines, and timers.',
        status: 'ready',
        path: '/cn/tcp-handshake',
        badge: 'Interactive'
      },
      {
        id: 'sliding-window',
        title: 'Sliding Window Protocols (Go-Back-N)',
        description: 'Window frame sliding, ACK timeouts, packet drops, and automatic retransmissions.',
        status: 'ready',
        path: '/cn/sliding-window',
        badge: 'Interactive'
      }
    ]
  },
  {
    id: 'digital-logic',
    name: 'Digital Logic Design',
    code: 'DLD',
    description: 'Logic gates, interactive truth tables, Karnaugh maps (K-Maps), adders, multiplexers, and flip-flops.',
    icon: 'ToggleRight',
    color: 'from-indigo-500/20 to-violet-500/10 border-indigo-500/30 text-indigo-400',
    visualizerCount: 2,
    availableVisualizers: [
      {
        id: 'logic-gates',
        title: 'Interactive Gate Circuit & Truth Table',
        description: 'Toggle digital inputs (0/1) for AND, OR, NOT, NAND, NOR, XOR, XNOR and observe live gate outputs.',
        status: 'ready',
        path: '/digital-logic/logic-gates',
        badge: 'Interactive'
      },
      {
        id: 'k-map',
        title: 'K-Map 2/3/4 Variable Solver',
        description: 'Interactive minterm grouping, Boolean minimization, and SOP / POS algebraic expressions.',
        status: 'ready',
        path: '/digital-logic/k-map',
        badge: 'Interactive'
      }
    ]
  },
  {
    id: 'coa',
    name: 'Computer Organization & Architecture',
    code: 'COA',
    description: 'Pipelining, pipeline hazards (data, control, structural), cache direct/set-associative mapping, and CPU datapath.',
    icon: 'Layers',
    color: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/30 text-cyan-400',
    visualizerCount: 2,
    availableVisualizers: [
      {
        id: 'pipelining',
        title: '5-Stage Instruction Pipelining',
        description: 'IF, ID, EX, MEM, WB execution cycle-by-cycle with RAW data hazard detection, stalls, and forwarding.',
        status: 'ready',
        path: '/coa/pipelining',
        badge: 'Interactive'
      },
      {
        id: 'cache-mapping',
        title: 'Cache Memory Mapping',
        description: 'Direct mapped, Fully associative, and N-Way Set associative cache tag/index/offset hit-miss visualization.',
        status: 'ready',
        path: '/coa/cache-mapping',
        badge: 'Interactive'
      }
    ]
  }
];
