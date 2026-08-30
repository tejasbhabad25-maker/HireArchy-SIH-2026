"""
Question bank and metadata module for HireArchy.
"""

SKILL_TESTS_METADATA = [
    {
        "id": "dsa",
        "title": "Data Structures & Algorithms",
        "skill_tag": "DSA",
        "category": "Core CS",
        "description": "Master algorithmic complexity, trees, graphs, DP, and memory-efficient data structures.",
        "icon": "Code2",
        "color": "#8B5CF6",
        "duration_mins": 25,
        "questions_count": 6
    },
    {
        "id": "dbms",
        "title": "Database Management & SQL",
        "skill_tag": "DBMS",
        "category": "Data & Persistence",
        "description": "Evaluate indexing, B+ trees, ACID transactions, normal forms, and distributed query planning.",
        "icon": "Database",
        "color": "#10B981",
        "duration_mins": 20,
        "questions_count": 6
    },
    {
        "id": "frontend",
        "title": "Frontend Web Architecture",
        "skill_tag": "Frontend",
        "category": "Software Engineering",
        "description": "Test modern React paradigms, state management, render cycles, Web Vitals, and TypeScript.",
        "icon": "Monitor",
        "color": "#06B6D4",
        "duration_mins": 20,
        "questions_count": 6
    },
    {
        "id": "backend",
        "title": "Backend Systems & APIs",
        "skill_tag": "Backend",
        "category": "Software Engineering",
        "description": "High-throughput asynchronous frameworks, REST/gRPC, microservices, connection pooling, and caching.",
        "icon": "Server",
        "color": "#F97316",
        "duration_mins": 20,
        "questions_count": 6
    },
    {
        "id": "python",
        "title": "Python Engineering & Concurrency",
        "skill_tag": "Python",
        "category": "Programming Languages",
        "description": "Deep-dive into GIL mechanics, generators, decorators, memory management, and typing.",
        "icon": "Code2",
        "color": "#3B82F6",
        "duration_mins": 20,
        "questions_count": 6
    },
    {
        "id": "ml",
        "title": "Machine Learning & Applied AI",
        "skill_tag": "ML",
        "category": "Artificial Intelligence",
        "description": "Neural activations, backpropagation, regularization, evaluation metrics, and LLM transformer architectures.",
        "icon": "Brain",
        "color": "#EC4899",
        "duration_mins": 25,
        "questions_count": 6
    },
    {
        "id": "cp",
        "title": "Competitive Programming",
        "skill_tag": "CP",
        "category": "Competitive Coding",
        "description": "Segment trees, binary lifting, bitmask DP, number theory, and advanced graph algorithms.",
        "icon": "TrendingUp",
        "color": "#6366F1",
        "duration_mins": 30,
        "questions_count": 6
    },
    {
        "id": "vlsi",
        "title": "VLSI & Digital Circuit Design",
        "skill_tag": "VLSI",
        "category": "Hardware & Systems",
        "description": "CMOS logic, Verilog RTL synthesis, setup/hold constraints, metastability, and FPGA architectures.",
        "icon": "Cpu",
        "color": "#F59E0B",
        "duration_mins": 20,
        "questions_count": 6
    },
    {
        "id": "embedded",
        "title": "Embedded Systems & IoT",
        "skill_tag": "Embedded",
        "category": "Hardware & Systems",
        "description": "ARM Cortex architecture, ISRs, DMA, I2C/SPI bus timings, and FreeRTOS task scheduling.",
        "icon": "Zap",
        "color": "#14B8A6",
        "duration_mins": 20,
        "questions_count": 6
    },
    {
        "id": "networks",
        "title": "Computer Networks & Cybersecurity",
        "skill_tag": "Networks",
        "category": "Infrastructure & Security",
        "description": "TCP congestion control, TLS 1.3 handshake, zero-trust security, OAuth2, and OWASP mitigation.",
        "icon": "Shield",
        "color": "#EF4444",
        "duration_mins": 20,
        "questions_count": 6
    },
    {
        "id": "cloud",
        "title": "Cloud, Containers & DevOps",
        "skill_tag": "Cloud",
        "category": "Infrastructure & DevOps",
        "description": "Kubernetes orchestration, Docker internals, CI/CD telemetry, Terraform IaC, and AWS/GCP reliability.",
        "icon": "Cloud",
        "color": "#84CC16",
        "duration_mins": 20,
        "questions_count": 6
    }
]

QUESTIONS_DB = {
    "dsa": [
        {
            "id": 1,
            "question": "What is the worst-case time complexity of quicksort when the pivot is the last element and array is already sorted?",
            "options": [
                "O(n log n)",
                "O(n)",
                "O(n^2)",
                "O(log n)"
            ],
            "answer": 2,
            "explanation": "Unbalanced partitions of size (n-1) and 0 produce recurrence T(n) = T(n-1) + O(n) = O(n^2)."
        },
        {
            "id": 2,
            "question": "Which data structure is optimal for an LRU Cache with O(1) get and put operations?",
            "options": [
                "Array + Binary Search",
                "Hash Map + Doubly Linked List",
                "Balanced BST (AVL Tree)",
                "Min-Heap"
            ],
            "answer": 1,
            "explanation": "Hash Map provides O(1) lookups; Doubly Linked List provides O(1) removal and insertion for recency order."
        },
        {
            "id": 3,
            "question": "In a connected undirected graph with V vertices and E edges, what is the space complexity of Dijkstra algorithm with adjacency list and binary min-heap?",
            "options": [
                "O(V + E)",
                "O(V^2)",
                "O(E log V)",
                "O(1)"
            ],
            "answer": 0,
            "explanation": "Adjacency list uses O(V + E) space, distance array uses O(V), and heap holds at most O(V) elements."
        },
        {
            "id": 4,
            "question": "Which problem exhibits optimal substructure and overlapping subproblems solvable in O(n*W) pseudo-polynomial time?",
            "options": [
                "Fractional Knapsack",
                "0/1 Knapsack Problem",
                "Huffman Coding",
                "Kruskal's MST"
            ],
            "answer": 1,
            "explanation": "0/1 Knapsack is solved via 2D/1D Dynamic Programming in O(n*W) time."
        },
        {
            "id": 5,
            "question": "What is the maximum number of nodes in a binary tree of height h (where root height is 0)?",
            "options": [
                "2^h",
                "2^(h+1) - 1",
                "2^(h-1)",
                "h^2"
            ],
            "answer": 1,
            "explanation": "A full binary tree has 1 + 2 + ... + 2^h = 2^(h+1) - 1 nodes."
        },
        {
            "id": 6,
            "question": "Which cycle detection algorithm in a directed graph operates in linear O(V + E) time?",
            "options": [
                "Prim's Algorithm",
                "DFS with 3-color (White/Gray/Black) marking",
                "Bellman-Ford",
                "Floyd-Warshall"
            ],
            "answer": 1,
            "explanation": "DFS encountering a GRAY vertex (in current recursion stack) detects a back-edge in O(V + E)."
        }
    ],
    "dbms": [
        {
            "id": 1,
            "question": "Which Normal Form strictly eliminates transitive functional dependencies?",
            "options": [
                "1NF",
                "2NF",
                "3NF",
                "BCNF"
            ],
            "answer": 2,
            "explanation": "3NF requires every non-prime attribute to be non-transitively dependent on candidate keys."
        },
        {
            "id": 2,
            "question": "Why do relational database engines prefer B+ Trees over BSTs for on-disk tables and indexes?",
            "options": [
                "B+ trees require zero memory",
                "B+ tree nodes match disk block sizes with high fanout, minimizing disk I/O seeks",
                "BSTs do not support numbers",
                "B+ trees eliminate foreign keys"
            ],
            "answer": 1,
            "explanation": "High branching factor (100+) allows B+ trees to index millions of rows in 3-4 block reads, with leaf pointers enabling fast range scans."
        },
        {
            "id": 3,
            "question": "Under standard ANSI SQL Isolation Levels, which level prevents Dirty and Non-Repeatable Reads, but may allow Phantom Reads?",
            "options": [
                "Read Uncommitted",
                "Read Committed",
                "Repeatable Read",
                "Serializable"
            ],
            "answer": 2,
            "explanation": "Repeatable Read holds shared read locks until transaction completion, preventing dirty and fuzzy reads."
        },
        {
            "id": 4,
            "question": "What is the primary difference between SQL TRUNCATE and DELETE?",
            "options": [
                "DELETE drops the schema",
                "TRUNCATE is a DDL operation that deallocates data pages without firing row-level triggers",
                "DELETE is faster than TRUNCATE",
                "TRUNCATE allows WHERE clause"
            ],
            "answer": 1,
            "explanation": "TRUNCATE deallocates extents and resets high water marks with minimal logging, unlike row-by-row DELETE."
        },
        {
            "id": 5,
            "question": "In Write-Ahead Logging (WAL), what protocol guarantees durability before transaction commit is acknowledged?",
            "options": [
                "Two-Phase Locking",
                "Write log records to persistent storage before writing dirty pages to disk",
                "Index rebuild",
                "Checkpoint skip"
            ],
            "answer": 1,
            "explanation": "WAL guarantees log records are flushed to non-volatile storage before commit returns success."
        },
        {
            "id": 6,
            "question": "What SQL join returns all rows from both tables, pairing matches and filling NULLs for non-matches?",
            "options": [
                "INNER JOIN",
                "CROSS JOIN",
                "FULL OUTER JOIN",
                "LEFT SEMI JOIN"
            ],
            "answer": 2,
            "explanation": "FULL OUTER JOIN retains all records from both relations, padding unmatched attributes with NULL."
        }
    ],
    "frontend": [
        {
            "id": 1,
            "question": "What is the primary purpose of the React useMemo hook?",
            "options": [
                "Attach event listeners",
                "Memoize expensive calculation results between re-renders when dependencies have not changed",
                "Trigger network requests",
                "Mutate component state directly"
            ],
            "answer": 1,
            "explanation": "useMemo caches the calculated value between renders until dependency array values change."
        },
        {
            "id": 2,
            "question": "Which Core Web Vital metric measures visual stability and unexpected layout shifts during page loading?",
            "options": [
                "LCP",
                "INP",
                "CLS (Cumulative Layout Shift)",
                "TTFB"
            ],
            "answer": 2,
            "explanation": "CLS quantifies unexpected movement of visible page content during loading."
        },
        {
            "id": 3,
            "question": "In React 18, what does the startTransition API accomplish?",
            "options": [
                "Marks non-urgent state updates as interruptible transitions to maintain high UI responsiveness",
                "Starts CSS animations in WebAssembly",
                "Replaces async/await",
                "Forces synchronous full re-renders"
            ],
            "answer": 0,
            "explanation": "startTransition allows React to interrupt non-urgent renders if urgent user input occurs."
        },
        {
            "id": 4,
            "question": "What is the key advantage of CSS container queries (@container)?",
            "options": [
                "Eliminates CSS rules",
                "Allows components to adapt styling based on parent container dimensions rather than viewport",
                "Works only on mobile",
                "Increases bundle size"
            ],
            "answer": 1,
            "explanation": "Container queries enable true component-level responsive design independent of screen size."
        },
        {
            "id": 5,
            "question": "In TypeScript, what is the purpose of the 'never' type?",
            "options": [
                "Represents values that never occur, used in exhaustive switch checks",
                "Equivalent to any",
                "Allows null and undefined",
                "Disables type checking"
            ],
            "answer": 0,
            "explanation": "never represents unreachable branches or functions that never return, guaranteeing exhaustive type checks."
        },
        {
            "id": 6,
            "question": "Why should keys in React list rendering never be randomly generated (e.g. Math.random())?",
            "options": [
                "Causes React to unmount and recreate DOM nodes on every render, losing state and performance",
                "Causes syntax error",
                "Prevents CSS styles",
                "Keys must be 1 to 100"
            ],
            "answer": 0,
            "explanation": "Random keys break DOM reconciliation diffing, causing complete element remounting every render."
        }
    ],
    "backend": [
        {
            "id": 1,
            "question": "Why do ASGI frameworks like FastAPI use 'async def' for I/O bound endpoints?",
            "options": [
                "Uses threads on every request",
                "Allows single-threaded event loop to handle thousands of concurrent requests while waiting for non-blocking I/O",
                "Disables header checks",
                "Compiles to C"
            ],
            "answer": 1,
            "explanation": "Async event loops release execution during socket/DB awaits, enabling high concurrency with low memory."
        },
        {
            "id": 2,
            "question": "What does an HTTP 409 Conflict status code specifically indicate in RESTful APIs?",
            "options": [
                "Resource not found",
                "Unauthorized token",
                "Request conflicts with current state of the resource (e.g. duplicate key or state violation)",
                "Server crash"
            ],
            "answer": 2,
            "explanation": "HTTP 409 indicates the request cannot be processed due to a conflict with target resource state."
        },
        {
            "id": 3,
            "question": "How does Redis achieve high throughput for caching, sessions, and rate limiting?",
            "options": [
                "In-memory execution with non-blocking multiplexed event loops and efficient C data structures",
                "Runs on GPU",
                "Bypasses TCP",
                "Executes SQL faster"
            ],
            "answer": 0,
            "explanation": "Redis operates in-memory using optimized single-threaded event loops without lock contention."
        },
        {
            "id": 4,
            "question": "What vulnerability occurs when an API accepts a JWT with header algorithm 'none' without verification?",
            "options": [
                "SQL Injection",
                "Algorithm Confusion / Signature Bypass",
                "XSS",
                "DDoS"
            ],
            "answer": 1,
            "explanation": "Accepting alg: none allows attackers to forge unsigned tokens with arbitrary claims like admin role."
        },
        {
            "id": 5,
            "question": "In distributed microservices, what pattern prevents cascading failure when a downstream service is unresponsive?",
            "options": [
                "Circuit Breaker Pattern",
                "Singleton Pattern",
                "Factory Method",
                "Observer Pattern"
            ],
            "answer": 0,
            "explanation": "Circuit Breakers trip OPEN during high failure rates, failing fast and returning cached fallbacks."
        },
        {
            "id": 6,
            "question": "What is the primary benefit of database connection pooling?",
            "options": [
                "Reuses established TCP/TLS connections across requests, eliminating handshake overhead",
                "Encrypts rows with 0 latency",
                "Fixes slow queries",
                "Replaces indexes"
            ],
            "answer": 0,
            "explanation": "Connection pooling keeps warm authenticated TCP connections ready for immediate reuse."
        }
    ],
    "python": [
        {
            "id": 1,
            "question": "What is Python Global Interpreter Lock (GIL) and its consequence?",
            "options": [
                "A mutex preventing multiple native threads from executing Python bytecodes simultaneously in CPython",
                "A file deletion lock",
                "Hardware lock in CPU",
                "Garbage collection algorithm"
            ],
            "answer": 0,
            "explanation": "The GIL ensures thread safety for CPython reference counting by allowing one OS thread at a time to execute Python bytecode."
        },
        {
            "id": 2,
            "question": "What is the difference between Python generators (yield) and standard functions returning lists?",
            "options": [
                "Generators evaluate lazily and yield one item at a time with O(1) memory footprint",
                "Generators take more RAM",
                "Generators only return ints",
                "No difference"
            ],
            "answer": 0,
            "explanation": "Generators produce items on-demand using iterator protocols, preserving state with minimal memory."
        },
        {
            "id": 3,
            "question": "How does CPython handle memory cleanup for circular object references?",
            "options": [
                "Reference counting alone",
                "Reference counting combined with a generational cyclic garbage collector (gc module)",
                "Manual free()",
                "Static allocation"
            ],
            "answer": 1,
            "explanation": "Reference counting deallocates when count is 0, and the cyclic GC detects and reclaims circular reference graphs."
        },
        {
            "id": 4,
            "question": "What is the time complexity of item lookup with 'in' keyword for list vs set in Python?",
            "options": [
                "List: O(1), Set: O(n)",
                "List: O(n), Set: Average O(1)",
                "Both O(n log n)",
                "Both O(1)"
            ],
            "answer": 1,
            "explanation": "Sets use hash tables with average O(1) lookups; lists perform linear O(n) scans."
        },
        {
            "id": 5,
            "question": "In Python decorators, what is the purpose of @functools.wraps(func)?",
            "options": [
                "Preserves original function metadata (__name__, __doc__, __annotations__) on the wrapper",
                "Encrypts bytecode",
                "Makes function async",
                "Converts function to class"
            ],
            "answer": 0,
            "explanation": "@wraps copies docstrings, function names, and parameter annotations to the decorated wrapper function."
        },
        {
            "id": 6,
            "question": "What is the output of [x * 2 for x in range(5) if x % 2 == 0] in Python?",
            "options": [
                "[0, 4, 8]",
                "[0, 2, 4, 6, 8]",
                "[2, 4, 6]",
                "[0, 2, 4]"
            ],
            "answer": 0,
            "explanation": "range(5) gives 0, 1, 2, 3, 4. Even numbers are 0, 2, 4. Multiplied by 2 yields [0, 4, 8]."
        }
    ],
    "ml": [
        {
            "id": 1,
            "question": "What does L2 Regularization (Ridge) mathematically do during model training?",
            "options": [
                "Forces weights to exact zero",
                "Adds squared magnitude penalty (lambda * sum(w_i^2)) discouraging large weights and reducing variance",
                "Multiplies loss by learning rate",
                "Removes outliers"
            ],
            "answer": 1,
            "explanation": "L2 regularization penalizes large weights quadratically, smoothing decision boundaries and mitigating overfitting."
        },
        {
            "id": 2,
            "question": "In highly imbalanced binary classification (99% negative, 1% positive), why is Accuracy deceptive?",
            "options": [
                "Predicting all negative achieves 99% accuracy while detecting 0 positives; Precision, Recall, and PR-AUC give true insight",
                "Accuracy cannot be computed",
                "Accuracy requires deep learning",
                "Only for regression"
            ],
            "answer": 0,
            "explanation": "With severe class imbalance, accuracy reflects majority class only. Precision, Recall, and F1 assess minority detection."
        },
        {
            "id": 3,
            "question": "What is the role of Self-Attention mechanism in Transformer architectures?",
            "options": [
                "Computes dynamic relevance weights between all pairs of tokens in a sequence, enabling parallel contextual representation",
                "Compresses audio",
                "Replaces backpropagation",
                "Eliminates activations"
            ],
            "answer": 0,
            "explanation": "Self-attention computes Query-Key-Value dot products, capturing long-range semantic relations in O(1) path length."
        },
        {
            "id": 4,
            "question": "Which activation function suffers from vanishing gradient for large positive inputs in deep networks?",
            "options": [
                "ReLU",
                "Leaky ReLU",
                "Sigmoid / Tanh",
                "ELU"
            ],
            "answer": 2,
            "explanation": "Sigmoid and Tanh derivatives saturate toward 0 for large inputs, causing gradients to vanish across deep layers."
        },
        {
            "id": 5,
            "question": "What problem does Dropout solve during deep neural network training?",
            "options": [
                "Prevents co-adaptation of neurons by randomly zeroing activations on each forward pass",
                "Speeds up GPU matrix multiplication",
                "Initializes weights",
                "Converts to ONNX"
            ],
            "answer": 0,
            "explanation": "Dropout prevents units from co-adapting, acting as an ensemble regularizer across sub-networks."
        },
        {
            "id": 6,
            "question": "What is the primary difference between Supervised and Unsupervised Learning?",
            "options": [
                "Supervised trains on labeled input-output pairs; Unsupervised finds patterns in unlabeled data",
                "Supervised has no loss",
                "Unsupervised is only for numbers",
                "Supervised is for images only"
            ],
            "answer": 0,
            "explanation": "Supervised learning relies on ground-truth target labels, whereas unsupervised learning finds clusters or latent representations."
        }
    ],
    "cp": [
        {
            "id": 1,
            "question": "What property must a problem have to apply 'Binary Search on Answer'?",
            "options": [
                "Monotonic predicate function (f(x) partitions search space into False...False, True...True)",
                "Array has only primes",
                "Graph is DAG",
                "Solvable in O(1)"
            ],
            "answer": 0,
            "explanation": "Monotonicity ensures that if condition holds for x, it holds for all x' >= x (or <= x), enabling binary search in O(log(range) * check)."
        },
        {
            "id": 2,
            "question": "What is the time complexity of point update and range query on a Segment Tree with N elements?",
            "options": [
                "Update: O(1), Query: O(N)",
                "Update: O(log N), Query: O(log N)",
                "Update: O(N), Query: O(1)",
                "Update: O(log N), Query: O(N)"
            ],
            "answer": 1,
            "explanation": "Segment Trees perform point updates and arbitrary associative range queries in O(log N) tree height traversals."
        },
        {
            "id": 3,
            "question": "What does the bitwise expression x & (-x) compute in two's complement arithmetic?",
            "options": [
                "Most significant bit",
                "Lowest (least significant) set bit of x",
                "Bitwise NOT of x",
                "Next power of 2"
            ],
            "answer": 1,
            "explanation": "In two's complement, -x is (~x + 1). ANDing isolates the lowest set bit, the core of Fenwick Trees (BIT)."
        },
        {
            "id": 4,
            "question": "What is the time complexity of the Sieve of Eratosthenes up to N?",
            "options": [
                "O(N log(log N))",
                "O(N^2)",
                "O(N sqrt(N))",
                "O(log N)"
            ],
            "answer": 0,
            "explanation": "Sum of reciprocal of primes N * sum(1/p) evaluates to O(N log(log N))."
        },
        {
            "id": 5,
            "question": "In trees, how can Lowest Common Ancestor (LCA) queries be answered in O(log N) after O(N log N) preprocessing?",
            "options": [
                "Binary Lifting / Sparse Table",
                "Dijkstra algorithm",
                "Kruskal algorithm",
                "Euler circuit"
            ],
            "answer": 0,
            "explanation": "Binary Lifting precomputes 2^i-th ancestors, allowing jumps of powers of 2 to locate LCA in O(log N)."
        },
        {
            "id": 6,
            "question": "What algorithm computes Strongly Connected Components (SCC) in a directed graph in single-pass DFS O(V + E)?",
            "options": [
                "Tarjan's Algorithm",
                "Bellman-Ford",
                "Kruskal",
                "Graham Scan"
            ],
            "answer": 0,
            "explanation": "Tarjan's algorithm uses discovery times and low-link values with a stack to find all SCCs in O(V + E)."
        }
    ],
    "vlsi": [
        {
            "id": 1,
            "question": "What condition causes a Setup Time violation in synchronous circuits?",
            "options": [
                "Data arrives too late before the active clock edge (T_cq + T_comb > T_clk - T_setup)",
                "Data changes too quickly after edge",
                "Clock frequency is too low",
                "Voltage is too high"
            ],
            "answer": 0,
            "explanation": "Setup time requires data stability before clock edge. Long combinational path delays cause setup violations."
        },
        {
            "id": 2,
            "question": "In Verilog HDL, what is the critical characteristic of non-blocking (<=) assignments?",
            "options": [
                "Evaluates concurrently and schedules register updates for clock edge, preventing simulation race conditions",
                "Only works on FPGA pins",
                "Only for console print",
                "No hardware difference"
            ],
            "answer": 0,
            "explanation": "Non-blocking assignments schedule updates concurrently at end of time step, accurately modeling flip-flop transfers."
        },
        {
            "id": 3,
            "question": "What hardware phenomenon occurs when an asynchronous signal violates flip-flop setup/hold constraints?",
            "options": [
                "Metastability",
                "Electromigration",
                "Cross-talk",
                "Clock Jitter"
            ],
            "answer": 0,
            "explanation": "Metastability causes output voltage to hover between logic 0 and 1 for an unpredictable duration before settling."
        },
        {
            "id": 4,
            "question": "Why are NMOS transistors placed in Pull-Down Network (PDN) and PMOS in Pull-Up Network (PUN) in static CMOS?",
            "options": [
                "NMOS passes strong 0 and weak 1; PMOS passes strong 1 and weak 0",
                "NMOS is more expensive",
                "PMOS cannot touch GND",
                "Aesthetic convention"
            ],
            "answer": 0,
            "explanation": "NMOS passes clean 0V without threshold loss, and PMOS passes full VDD, ensuring rail-to-rail voltage swing."
        },
        {
            "id": 5,
            "question": "What is the primary objective of Clock Tree Synthesis (CTS) in ASIC physical design?",
            "options": [
                "Balances clock arrival times across all sequential registers to minimize clock skew",
                "Generates power nets",
                "Creates I/O pads",
                "Compresses RTL"
            ],
            "answer": 0,
            "explanation": "CTS inserts balanced buffer trees (H-tree/mesh) so clock edges reach all flip-flops concurrently, minimizing skew."
        },
        {
            "id": 6,
            "question": "What does Static Timing Analysis (STA) do in VLSI design verification?",
            "options": [
                "Validates setup and hold timing constraints across all paths without needing vector simulation",
                "Measures silicon temperature",
                "Compiles C++",
                "Checks PCB solder joints"
            ],
            "answer": 0,
            "explanation": "STA calculates worst-case mathematical path delays across all flip-flop paths across PVT corners."
        }
    ],
    "embedded": [
        {
            "id": 1,
            "question": "Why must variables shared between an ISR and main loop be declared 'volatile' in C?",
            "options": [
                "Prevents compiler optimizer from caching variable in CPU registers, forcing fresh reads from RAM",
                "Encrypts in flash",
                "Allocates in EEPROM",
                "Enables float math"
            ],
            "answer": 0,
            "explanation": "Volatile informs the compiler that the variable can be modified asynchronously by hardware ISRs."
        },
        {
            "id": 2,
            "question": "What is the main architectural difference between I2C and SPI serial protocols?",
            "options": [
                "I2C uses 2 open-drain lines with addressing; SPI uses 4 push-pull lines for full-duplex high speed",
                "SPI is wireless",
                "I2C is 100 GHz",
                "SPI needs 256 wires"
            ],
            "answer": 0,
            "explanation": "I2C uses 2 wires (SDA/SCL) with addressing; SPI uses 4 wires (MOSI/MISO/SCK/CS) for high-speed transfers."
        },
        {
            "id": 3,
            "question": "In RTOS, what is Priority Inversion and how does Priority Inheritance solve it?",
            "options": [
                "Low task holds lock needed by high task while medium task preempts; Priority Inheritance elevates low task priority",
                "When tasks are deleted",
                "When interrupts fail",
                "When flash is full"
            ],
            "answer": 0,
            "explanation": "Priority Inheritance temporarily raises lock holder priority to match waiting high priority task."
        },
        {
            "id": 4,
            "question": "What peripheral allows data transfers between ADC/UART and RAM without CPU core intervention on each byte?",
            "options": [
                "DMA (Direct Memory Access)",
                "ALU",
                "Watchdog Timer",
                "BJT Transistor"
            ],
            "answer": 0,
            "explanation": "DMA controllers transfer blocks of data between memory and peripherals over system buses independently."
        },
        {
            "id": 5,
            "question": "What is the function of a Watchdog Timer (WDT) in embedded systems?",
            "options": [
                "Triggers hardware reset if firmware fails to periodically kick the timer due to crash or deadlock",
                "Measures battery temp",
                "Sets baud rate",
                "Adjusts brightness"
            ],
            "answer": 0,
            "explanation": "Autonomous counter that resets microcontroller if software freezes or hangs in an infinite loop."
        },
        {
            "id": 6,
            "question": "Why is PWM (Pulse Width Modulation) used to control DC motor speed and LED brightness?",
            "options": [
                "Varies duty cycle at high frequency to deliver variable average power with minimal heat dissipation",
                "Converts AC to radio",
                "Changes CPU clock",
                "Eliminates ground"
            ],
            "answer": 0,
            "explanation": "PWM rapidly switches transistors between full ON and OFF, controlling power without resistive losses."
        }
    ],
    "networks": [
        {
            "id": 1,
            "question": "What is the sequence of packets during TCP 3-Way Handshake connection establishment?",
            "options": [
                "SYN -> SYN-ACK -> ACK",
                "ACK -> SYN -> FIN",
                "SYN -> ACK -> DATA",
                "PING -> PONG -> ACK"
            ],
            "answer": 0,
            "explanation": "Client sends SYN, Server replies with SYN-ACK, Client completes with ACK."
        },
        {
            "id": 2,
            "question": "What cryptographic improvement did TLS 1.3 introduce over TLS 1.2?",
            "options": [
                "Reduced handshake to 1-RTT, removed legacy insecure ciphers, and mandated Ephemeral Diffie-Hellman for PFS",
                "Disabled encryption",
                "Increased to 5 rounds",
                "Replaced TCP with UDP"
            ],
            "answer": 0,
            "explanation": "TLS 1.3 cuts handshake latency to 1-RTT and mandates Perfect Forward Secrecy (PFS)."
        },
        {
            "id": 3,
            "question": "What is a Cross-Site Request Forgery (CSRF) attack and its standard defense?",
            "options": [
                "Tricks browser into sending unauthorized requests with stored cookies; defended with SameSite cookies and anti-CSRF tokens",
                "SQL injection into search",
                "UDP flood",
                "CPU cache exploit"
            ],
            "answer": 0,
            "explanation": "CSRF exploits automatic cookie transmission. Mitigated with SameSite cookies and anti-CSRF tokens."
        },
        {
            "id": 4,
            "question": "In IPv4 subnetting, how many usable host IPs are in a /26 subnet (255.255.255.192)?",
            "options": [
                "62",
                "64",
                "128",
                "30"
            ],
            "answer": 0,
            "explanation": "32 - 26 = 6 host bits. 2^6 = 64 total - 2 (Network + Broadcast) = 62 usable hosts."
        },
        {
            "id": 5,
            "question": "What is the purpose of DNS over HTTPS (DoH) and DNS over TLS (DoT)?",
            "options": [
                "Encrypts plain-text DNS queries to prevent ISP snooping and DNS spoofing / cache poisoning",
                "Increases font sizes",
                "Converts IPv4 to text",
                "Replaces web servers"
            ],
            "answer": 0,
            "explanation": "DoH/DoT encrypt standard port 53 DNS queries inside TLS, safeguarding user privacy."
        },
        {
            "id": 6,
            "question": "Which HTTP security header prevents a page from being embedded in an iframe to stop Clickjacking?",
            "options": [
                "X-Frame-Options: DENY / SAMEORIGIN",
                "Content-Type: text/html",
                "Access-Control-Allow-Origin: *",
                "Cache-Control: no-cache"
            ],
            "answer": 0,
            "explanation": "X-Frame-Options and CSP frame-ancestors restrict framing to prevent transparent clickjacking overlays."
        }
    ],
    "cloud": [
        {
            "id": 1,
            "question": "In Kubernetes, what is the role of the Kubelet on each worker node?",
            "options": [
                "Node agent communicating with API server ensuring containers described in PodSpecs are running and healthy",
                "Cloud load balancer",
                "Stores etcd data",
                "Compiles Dockerfiles"
            ],
            "answer": 0,
            "explanation": "Kubelet is the node agent that receives PodSpecs from apiserver and manages container runtimes."
        },
        {
            "id": 2,
            "question": "What Linux kernel mechanisms make Docker container isolation possible without a hypervisor VM?",
            "options": [
                "Namespaces for process/network/mount isolation; cgroups for CPU/memory resource limits",
                "Virtual BIOS drivers",
                "Assembly conversion",
                "Remote execution"
            ],
            "answer": 0,
            "explanation": "Containers use namespaces (PID, NET, MNT) for isolation and cgroups for CPU/RAM throttling."
        },
        {
            "id": 3,
            "question": "In Terraform (IaC), what is the function of the state file (terraform.tfstate)?",
            "options": [
                "Maps real-world cloud resource IDs to configuration blocks and tracks metadata for incremental plans",
                "Contains machine code",
                "Stores plain passwords",
                "Replaces Git"
            ],
            "answer": 0,
            "explanation": "Terraform state tracks live cloud resource mappings to ensure accurate declarative delta execution."
        },
        {
            "id": 4,
            "question": "What is the difference between Blue-Green and Canary deployment strategies?",
            "options": [
                "Blue-Green swaps whole environment; Canary routes small % of live traffic first to observe metrics",
                "Blue-Green is for DB only",
                "Canary requires manual restarts",
                "No difference"
            ],
            "answer": 0,
            "explanation": "Canary tests a new release on a small subset of production traffic before global rollout."
        },
        {
            "id": 5,
            "question": "What is the purpose of an Ingress Controller in Kubernetes?",
            "options": [
                "Manages external HTTP/HTTPS routing, SSL termination, and path load balancing to internal Services",
                "Compiles Java",
                "Replaces worker nodes",
                "Stores log files"
            ],
            "answer": 0,
            "explanation": "Ingress controllers act as reverse proxies routing external domain/path traffic to backend services."
        },
        {
            "id": 6,
            "question": "Why are multi-stage Docker builds considered a best practice?",
            "options": [
                "Separates heavy build-time dependencies from the final lean runtime container image, minimizing image size and vulnerabilities",
                "Runs on 5 clouds",
                "Encrypts Dockerfiles",
                "Increases container RAM"
            ],
            "answer": 0,
            "explanation": "Multi-stage builds copy only final compiled binaries into minimal runtime bases, shrinking image size."
        }
    ]
}
