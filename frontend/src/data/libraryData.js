/* ============================================================================
   Heisenbug Library Data
   Tool catalog, 12 broken-OCR diff challenges, 7 engineering cheat sheets,
   FAQ items, workflow preview tabs, help-center docs, and comparison matrix.
   ============================================================================ */

export const TOOL_CATALOG = [
  {
    id: 'ai-studio',
    route: 'tool',
    title: 'Gemini AI Studio',
    badge: 'Vision OCR',
    accent: 'cobalt',
    description:
      'Upload blurry PDFs, skewed whiteboard photos, or handwritten lecture pages for multimodal code reconstruction with your own Gemini API key.',
    highlights: ['Handles handwriting & dense layouts', 'Line-by-line diff verification', 'Exports Markdown & HTML'],
    cta: 'Open AI Studio',
  },
  {
    id: 'zero-key',
    route: 'no-key',
    title: 'Zero-Key Local OCR',
    badge: '100% Offline',
    accent: 'blush',
    description:
      'Scan screenshots and PDFs directly in your browser using Tesseract.js, PDF.js, and 19 deterministic syntax-repair rules — zero API key required.',
    highlights: ['Nothing leaves your browser', 'Native PDF text fast-path', 'Instant study notes & flashcards'],
    cta: 'Launch Zero-Key',
  },
  {
    id: 'diff-playground',
    route: 'diff',
    title: 'Diff Playground',
    badge: 'Interactive',
    accent: 'stone',
    description:
      'Paste noisy OCR text or load 12 real-world challenges, toggle individual repair rules on or off, and inspect every edit in a live LCS diff.',
    highlights: ['19 toggleable repair rules', 'C, C++, Java, Python, JS & SQL', 'Auto-detect language'],
    cta: 'Try Playground',
  },
  {
    id: 'cheat-sheets',
    route: 'cheat-sheets',
    title: 'Cheat Sheets Library',
    badge: '7 Guides',
    accent: 'espresso',
    description:
      'Printable quick-reference sheets covering pointers, C++ STL, Java OOP, Python collections, ES6 async, SQL joins, and OCR syntax recovery.',
    highlights: ['One-click copy snippets', 'Open examples in Diff Playground', 'Clean print layout'],
    cta: 'Browse Guides',
  },
  {
    id: 'history',
    route: 'history',
    title: 'Scan History',
    badge: 'Local Vault',
    accent: 'stone',
    description:
      'Reopen, review, export, or delete past scans saved privately in your browser localStorage — both Gemini Vision and Zero-Key sessions.',
    highlights: ['Instant reopen & diff review', 'Works offline anytime', 'One-click delete'],
    cta: 'View History',
  },
  {
    id: 'docs',
    route: 'docs',
    title: 'Docs & Guides',
    badge: 'Help Center',
    accent: 'cobalt',
    description:
      'Quick-start walkthroughs, Gemini API key setup, keyboard shortcuts, local-first architecture notes, and privacy guarantees.',
    highlights: ['Cmd/Ctrl+K shortcuts', 'BYOK safety checklist', 'Engine comparison guide'],
    cta: 'Read Docs',
  },
];

export const DIFF_CHALLENGES = [
  {
    id: 'c-pointer-sum',
    title: 'Pointer Array Sum',
    lang: 'C',
    difficulty: 'Easy',
    tags: ['#include', 'pointer', 'colons'],
    description: 'Textbook scan where angle brackets, pointer asterisks, and loop semicolons were smudged.',
    broken: `#include (stdio.h>

int main() {
    int arr[4] = (10, 20, 30, 40):
    int ptr = arr:
    int total = O:
    for (int i = O: i < 4: i++) |
        total += *(ptr + i):
    }
    printf("Total = %d\\n", total):
    return O:
}`,
  },
  {
    id: 'c-linked-node',
    title: 'Self-Referential Struct Node',
    lang: 'C',
    difficulty: 'Medium',
    tags: ['struct', 'pointer', 'comments'],
    description: 'Photocopy scan missing struct pointer asterisk, comment slashes, and a closing brace.',
    broken: `#include [stdlib.h]
I/ Singly linked list node
struct Node {
    int data:
    struct Node next:
}

int main() {
    struct Node *head = malloc(sizeof(struct Node)):
    head->data = 7:
    head->next = NULL:
    return O:`,
  },
  {
    id: 'cpp-cout-vector',
    title: 'C++ Stream & Loop Repair',
    lang: 'C++',
    difficulty: 'Easy',
    tags: ['cout', 'guillemet', 'include'],
    description: 'Slide screenshot where stream operators collapsed to single < and > turned into guillemets.',
    broken: `#include (iostream>

int main() {
    int x = 12:
    int y = 5:
    if (x › y) |
        std::cout < "Max: " < x < std::endl:
    }
    return O:
}`,
  },
  {
    id: 'cpp-cin-check',
    title: 'Input Equality Guard',
    lang: 'C++',
    difficulty: 'Medium',
    tags: ['cin', 'logic', 'quotes'],
    description: 'Exam handout mixing smart quotes, single-arrow cin, and assignment inside an if condition.',
    broken: `#include <iostream>

int main() {
    int pin = O:
    std::cin › pin:
    if (pin = 1234) |
        std::cout < “Unlocked” < std::endl:
    }
    return O:`,
  },
  {
    id: 'java-override-demo',
    title: 'Inheritance & @Override',
    lang: 'Java',
    difficulty: 'Easy',
    tags: ['@Override', 'extends', 'String[]'],
    description: 'Classic PDF scan turning @Override into aOverride and String[] into Stringl].',
    broken: `class Animal {
    void speak() { System.0ut.println("Sound"): }
}
class Dog extend Animal |
    aOverride
    void speak() { System.out.println("Bark"): }
}
public class Demo {
    public static void main(Stringl] args) {
        Animal a = new Dog():
        a.speak():
    }
}`,
  },
  {
    id: 'java-array-filter',
    title: 'Array Max Finder',
    lang: 'Java',
    difficulty: 'Medium',
    tags: ['array', 'brackets', 'braces'],
    description: 'Degraded handout with smart quotes, misread String[l, and pipe opening braces.',
    broken: `public class MaxFinder |
    public static void main(String[l args) {
        int[] nums = (4, 19, 7, 23, 8):
        int best = nums[O]:
        for (int i = l: i < nums.length: i++) |
            if (nums[i] › best) best = nums[i]:
        }
        System.out.println(“Best: ” + best):
    }
}`,
  },
  {
    id: 'py-binary-search',
    title: 'Flattened Binary Search',
    lang: 'Python',
    difficulty: 'Medium',
    tags: ['indent', 'floor-div', 'equality'],
    description: 'Flat OCR dump missing 4-space indentation, floor division //, and equality ==.',
    broken: `def binary_search(nums, target);
low, high = 0, 1en(nums) - 1
while low <= high
mid = (low + high) / 2
if nums[mid] = target;
return mid
elif nums[mid] < target;
low = mid + 1
else;
high = mid - 1
return -1`,
  },
  {
    id: 'py-typo-keywords',
    title: 'Smudged Python Filter',
    lang: 'Python',
    difficulty: 'Easy',
    tags: ['glyphs', 'colons', 'indent'],
    description: 'Phone photo where 1 replaced l inside while, elif, and print.',
    broken: `def count_positive(values)
total = 0
i = 0
whi1e i < 1en(values);
if values[i] > 0;
total += 1
e1if values[i] = 0
pr1nt(“zero”)
i += 1
return total`,
  },
  {
    id: 'js-async-fetch',
    title: 'Async Fetch Helper',
    lang: 'JavaScript',
    difficulty: 'Medium',
    tags: ['smart-quotes', 'colons', 'braces'],
    description: 'Blog screenshot with smart quotes, trailing colons, and missing closing brace.',
    broken: `I/ Fetch active user profile
async function loadUser(id) |
    const res = await fetch(“https://api.example.com/users/” + id):
    if (res.status = 200) |
        return await res.json():
    }
    return null:`,
  },
  {
    id: 'js-array-pipeline',
    title: 'Array Map & Filter Pipeline',
    lang: 'JavaScript',
    difficulty: 'Easy',
    tags: ['guillemet', 'colons', 'quotes'],
    description: 'Dark-mode screenshot turned blurry during PDF export.',
    broken: `const scores = [42, 88, 95, 61, 77]:
const passed = scores.filter((s) => s › 60):
const labels = passed.map((s) => “Score: ” + s):
console.log(labels):`,
  },
  {
    id: 'sql-group-orders',
    title: 'Revenue Aggregation Query',
    lang: 'SQL',
    difficulty: 'Easy',
    tags: ['SELECT', 'GROUP BY', 'quotes'],
    description: 'Scanned SQL workbook with broken clause spellings and smart quotes.',
    broken: `– Monthly completed order totals
SLECT customer_id, C0UNT(*) AS orders, SUM(amount) AS revenue
FR0M orders
WHER status = ‘completed’
GR0UP BY customer_id
HAVNG SUM(amount) › 500
0RDER BY revenue DESC
L1MIT 10:`,
  },
  {
    id: 'sql-left-join',
    title: 'Customer Left Join Report',
    lang: 'SQL',
    difficulty: 'Medium',
    tags: ['JOIN', 'keywords', 'semicolon'],
    description: 'Lecture slide where JOIN and FROM degraded into J0IN and FORM.',
    broken: `slect c.name, c.email, o.total
form customers c
left j0in orders o on c.id = o.customer_id
wher o.created_at ›= ‘2026-01-01’
0rder by o.total desc:`,
  },
];

export const CHEAT_SHEETS = [
  {
    id: 'c-pointers-memory',
    title: 'C Pointers & Memory',
    lang: 'C',
    readTime: '4 min',
    summary: 'Address arithmetic, array decay, dynamic allocation, and the most common OCR pointer hazards.',
    sections: [
      {
        heading: 'Core Pointer Rules',
        items: [
          '&x yields the memory address of x; *p dereferences the value stored at address p.',
          'Array name arr decays to &arr[0] in most expressions, except inside sizeof(arr) and &arr.',
          'Pointer arithmetic scales by element size: ptr + i advances by i * sizeof(*ptr) bytes.',
          'Always initialize unused pointers to NULL and check malloc/calloc return values before dereferencing.',
        ],
        code: `int arr[4] = {10, 20, 30, 40};
int *ptr = arr;
for (int i = 0; i < 4; i++) {
    printf("%d\\n", *(ptr + i)); // equals arr[i]
}`,
      },
      {
        heading: 'Heap Lifecycle',
        items: [
          'malloc(n * sizeof(T)) allocates uninitialized bytes on the heap.',
          'calloc(n, sizeof(T)) allocates zero-initialized bytes — safer for counters and flags.',
          'Pair every allocation with exactly one free(ptr); set ptr = NULL afterward to prevent dangling access.',
        ],
        code: `int *buf = malloc(10 * sizeof(int));
if (!buf) return 1;
buf[0] = 42;
free(buf);
buf = NULL;`,
      },
      {
        heading: 'Frequent OCR Pitfalls in C',
        items: [
          'Dropped * turns int *ptr = arr into int ptr = arr (pointer-to-int mismatch).',
          'Missing * in printf("%d", (ptr + i)) silently prints an address instead of an integer.',
          '#include <stdio.h> frequently scans as #include (stdio.h> or #include [stdio.h].',
        ],
      },
    ],
  },
  {
    id: 'cpp-stl-classes',
    title: 'C++ STL & Classes',
    lang: 'C++',
    readTime: '5 min',
    summary: 'Essential STL containers, iterator patterns, stream operators, and RAII class essentials.',
    sections: [
      {
        heading: 'High-Frequency Containers',
        items: [
          'std::vector<T> — contiguous dynamic array with amortized O(1) push_back.',
          'std::unordered_map<K, V> — average O(1) lookup, insert, and delete.',
          'std::priority_queue<T> — max-heap by default; pass std::greater<T> for min-heap.',
          'std::sort(v.begin(), v.end()) runs in O(n log n) time.',
        ],
        code: `#include <vector>
#include <algorithm>
#include <iostream>

int main() {
    std::vector<int> nums = {5, 2, 9, 1};
    std::sort(nums.begin(), nums.end());
    for (int n : nums) std::cout << n << " ";
}`,
      },
      {
        heading: 'Classes & Const Correctness',
        items: [
          'Pass large objects by const reference (const std::string& s) to avoid expensive copies.',
          'Mark virtual base destructors so deleting derived objects via base pointers avoids leaks.',
          'Prefer nullptr over NULL or 0 for unambiguous pointer overload resolution.',
        ],
      },
      {
        heading: 'Frequent OCR Pitfalls in C++',
        items: [
          'Stream insertion << degrades into a single < (std::cout < x).',
          'Right-angle brackets >> collapse into » or guillemet ›.',
          'Scope operator :: often loses one dot or scans as a single colon (:).',
        ],
      },
    ],
  },
  {
    id: 'java-oop-collections',
    title: 'Java OOP & Collections',
    lang: 'Java',
    readTime: '5 min',
    summary: 'Polymorphism, @Override safety, generics, and everyday Map/List/Set idioms.',
    sections: [
      {
        heading: 'Inheritance & Dynamic Dispatch',
        items: [
          'Parent ref = new Child() resolves overridden instance methods at runtime (dynamic dispatch).',
          'Fields and static methods bind at compile time based on the reference type, not the object.',
          'Always place @Override above overridden methods so javac catches spelling or parameter errors.',
        ],
        code: `class Shape {
    void draw() { System.out.println("Shape"); }
}
class Circle extends Shape {
    @Override
    void draw() { System.out.println("Circle"); }
}`,
      },
      {
        heading: 'Collections Quick Picks',
        items: [
          'List<T> -> ArrayList<>() for indexed access; LinkedList<>() or ArrayDeque<>() for queues.',
          'Map<K, V> -> HashMap<>() for O(1) lookup; use getOrDefault(k, 0) for frequency counts.',
          'Use .equals() for String and object value equality — never ==.',
        ],
        code: `Map<String, Integer> freq = new HashMap<>();
for (String word : words) {
    freq.put(word, freq.getOrDefault(word, 0) + 1);
}`,
      },
      {
        heading: 'Frequent OCR Pitfalls in Java',
        items: [
          '@Override routinely turns into aOverride, 0verride, or @Overide.',
          'String[] args scans as Stringl] args or String[l args.',
          'extends and implements lose their trailing "s" under halftone grain.',
        ],
      },
    ],
  },
  {
    id: 'python-data-structures',
    title: 'Python Data Structures',
    lang: 'Python',
    readTime: '4 min',
    summary: 'Lists, dicts, sets, slicing, comprehensions, and indentation-safe OCR repair.',
    sections: [
      {
        heading: 'Core Built-Ins & Complexity',
        items: [
          'list — dynamic array; append/pop() are O(1), insert(0)/pop(0) are O(n).',
          'dict / set — hash tables with average O(1) membership (x in s) and key lookup.',
          'Use collections.deque for true O(1) popleft() queue operations.',
          'Use // for integer floor division; / always returns a float in Python 3.',
        ],
        code: `def binary_search(nums, target):
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = (low + high) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
      },
      {
        heading: 'Comprehensions & Idioms',
        items: [
          'Squares: [x * x for x in range(10) if x % 2 == 0].',
          'Iterate index + value with enumerate(items) rather than range(len(items)).',
          'Unpack tuples cleanly: low, high = 0, len(nums) - 1.',
        ],
      },
      {
        heading: 'Frequent OCR Pitfalls in Python',
        items: [
          'Indentation disappears completely in naive OCR — every block must be reconstructed to 4 spaces.',
          'Floor division // collapses into float division /, breaking list indices.',
          'Conditional == degrades to = and trailing : turns into ;.',
        ],
      },
    ],
  },
  {
    id: 'js-es6-async',
    title: 'JavaScript ES6 & Async',
    lang: 'JavaScript',
    readTime: '5 min',
    summary: 'Modern ES6 syntax, immutable array transforms, Promises, and async/await error handling.',
    sections: [
      {
        heading: 'Modern Declarations & Equality',
        items: [
          'Default to const; use let only when reassigning. Avoid var due to function scoping.',
          'Prefer strict equality (=== / !==) to avoid implicit type-coercion bugs.',
          'Destructuring keeps code concise: const { id, name = "Guest" } = user;',
        ],
        code: `const passed = scores
  .filter((s) => s >= 60)
  .map((s) => ({ score: s, grade: s >= 90 ? 'A' : 'B' }));`,
      },
      {
        heading: 'Async / Await Safety',
        items: [
          'Always check res.ok after fetch() — HTTP 404/500 responses do not reject the Promise.',
          'Run independent async requests in parallel with Promise.all([reqA(), reqB()]).',
          'Wrap await calls in try/catch to handle network and JSON parse errors gracefully.',
        ],
        code: `async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  return res.json();
}`,
      },
      {
        heading: 'Frequent OCR Pitfalls in JS',
        items: [
          'Arrow => becomes =› or == when scanned at low DPI.',
          'Smart quotes (“ ”) break template literals and string parsing instantly.',
          'Object/block closing braces } often disappear or render as vertical pipes |.',
        ],
      },
    ],
  },
  {
    id: 'sql-joins-queries',
    title: 'SQL Joins & Queries',
    lang: 'SQL',
    readTime: '4 min',
    summary: 'Logical execution order, join differences, grouping rules, and window-function starters.',
    sections: [
      {
        heading: 'Logical Execution Order',
        items: [
          'FROM / JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT.',
          'WHERE filters individual rows before grouping; HAVING filters groups after aggregation.',
          'Aliases defined in SELECT are not guaranteed to be visible inside WHERE.',
        ],
        code: `SELECT c.name, COUNT(o.id) AS order_count, SUM(o.amount) AS total
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
WHERE c.active = TRUE
GROUP BY c.id, c.name
HAVING COUNT(o.id) >= 1
ORDER BY total DESC
LIMIT 10;`,
      },
      {
        heading: 'Join Types at a Glance',
        items: [
          'INNER JOIN — returns only rows with matching keys in both tables.',
          'LEFT JOIN — keeps every row from the left table; unmatched right columns become NULL.',
          'Use COALESCE(col, 0) to replace NULL sums safely in reporting queries.',
        ],
      },
      {
        heading: 'Frequent OCR Pitfalls in SQL',
        items: [
          'FROM degrades into FORM or FR0M; SELECT into SLECT or SELCT.',
          'Single-quoted string literals pick up curly apostrophes (‘completed’) that break parsers.',
          'Comparison operators ›= or ≠ fail unless normalized to ASCII >= and <>.',
        ],
      },
    ],
  },
  {
    id: 'ocr-repair-field-guide',
    title: 'OCR Syntax Repair Field Guide',
    lang: 'Multi',
    readTime: '3 min',
    summary: 'A quick visual lookup table for the 12 most frequent character corruptions produced by scanners and phone cameras.',
    sections: [
      {
        heading: 'Top Character Misreads',
        items: [
          'Trailing colon (:) → semicolon (;) in C, C++, Java, JS, and SQL.',
          'Vertical pipe (|) at line end → opening curly brace ({).',
          'Lowercase l or digit 1 → left bracket ([) in Java Stringl].',
          'Guillemet › / ‹ → greater-than / less-than (> / <).',
          'Smart quotes “ ” ‘ ’ → straight ASCII quotes " \'.',
          'Single = inside if/while → equality operator ==.',
        ],
      },
      {
        heading: 'Best Practices When Scanning',
        items: [
          'Shoot straight-on with even lighting — angled shadows cause the majority of brace and semicolon errors.',
          'Crop out textbook margins and page numbers before running OCR.',
          'Always review the line-by-line diff before compiling: pay extra attention to dropped * pointers and < vs <= bounds.',
        ],
      },
    ],
  },
];

export const FAQ_ITEMS = [
  {
    q: 'What is the difference between Zero-Key Mode and Gemini Vision Studio?',
    a: 'Zero-Key Mode runs 100% inside your browser using Tesseract.js, PDF.js, and 19 deterministic syntax-repair rules — no API key, no network upload, and instant results for screenshots and text-layer PDFs. Gemini Vision Studio uses your own Gemini API key for multimodal understanding on messy handwriting, skewed photos, and multi-column lecture notes.',
  },
  {
    q: 'Is my code or PDF uploaded anywhere in Zero-Key Mode?',
    a: 'No. File parsing, canvas rendering, Tesseract OCR, syntax healing, diff calculation, and study-note generation all execute locally in your browser tab. Only the first run downloads Tesseract language data so it can cache locally.',
  },
  {
    q: 'How is my Gemini API key stored and protected?',
    a: 'Your API key lives solely in your browser session / localStorage on your own device. Heisenbug never bundles a shared developer key, never stores your key on a backend database, and never shares it across users.',
  },
  {
    q: 'Which programming languages are supported?',
    a: 'Heisenbug detects, highlights, and repairs C, C++, Java, Python, JavaScript (plus TypeScript syntax highlighting), and SQL — covering most university CS courses, coding interviews, and backend documentation.',
  },
  {
    q: 'Can I scan multi-page PDFs without an API key?',
    a: 'Yes. In Zero-Key Mode, PDF.js first extracts the embedded text layer instantly across up to 5 pages. If the PDF contains scanned page images with no text layer, Heisenbug renders each page to an offscreen canvas and runs Tesseract OCR page-by-page.',
  },
  {
    q: 'Why does Heisenbug always show a line-by-line diff instead of silently replacing my code?',
    a: 'Silent edits hide dangerous bugs — like a missing pointer dereference (*) or a flipped comparison operator (< vs <=). An explicit diff lets you audit every single repair before you compile, copy, or study.',
  },
  {
    q: 'What export formats are available?',
    a: 'Every healed scan can be copied as raw code, downloaded as structured Markdown (.md), or exported as a standalone printable HTML study sheet with syntax highlighting, repair log tables, and collapsible self-check answers.',
  },
  {
    q: 'Does it cost anything to use Heisenbug?',
    a: 'Zero-Key Local OCR, the Diff Playground, Cheat Sheets, Scan History, and exports are completely free with no account required. If you choose Gemini Vision Studio, Google AI Studio offers a generous free tier for personal API keys.',
  },
];

export const WORKFLOW_TABS = [
  {
    id: 'ingest',
    label: 'Ingest',
    step: '01',
    title: 'Drop any screenshot, photo, or PDF',
    description:
      'Use PDF.js native text extraction for digital handouts, Tesseract OCR for scanned pages right in your browser, or Gemini Vision for messy handwriting.',
    metrics: ['PDF, PNG, JPG, WEBP', 'Up to 5 pages offline', 'Zero upload in Zero-Key'],
    previewLabel: 'lecture_04_pointers.pdf',
    previewBadge: 'Scanning page 1 / 3',
    previewCode: `#include (stdio.h>
int main() {
    int arr[4] = (10, 20, 30, 40):
    int ptr = arr:
    for (int i = O: i < 4: i++) |
        printf("%d\\n", (ptr + i)):
    }
    return O:
}`,
  },
  {
    id: 'repair',
    label: 'Repair',
    step: '02',
    title: '19 deterministic syntax rules fire in milliseconds',
    description:
      'Normalize smart quotes, restore angle brackets, fix colons→semicolons, rebuild lost Python indentation, disambiguate O/0 and l/1 glyphs, and balance unclosed braces.',
    metrics: ['6 languages auto-detected', 'Toggle any rule live', 'Severity-tagged fixes'],
    previewLabel: 'Rule Engine — 6 fixes applied',
    previewBadge: '96.4% confidence',
    previewCode: `#include <stdio.h>
int main() {
    int arr[4] = {10, 20, 30, 40};
    int *ptr = arr;
    for (int i = 0; i < 4; i++) {
        printf("%d\\n", *(ptr + i));
    }
    return 0;
}`,
  },
  {
    id: 'diff',
    label: 'Diff',
    step: '03',
    title: 'Inspect every single character change before you trust it',
    description:
      'True LCS line-by-line diff paired with plain-English explanations tells you exactly why each character changed — no mystery rewrites.',
    metrics: ['Exact line numbers', 'Plain-English reasons', 'Safe against silent logic bugs'],
    previewLabel: 'Unified Diff View',
    previewBadge: '+5 / -5 lines',
    previewRows: [
      { type: 'del', line: '1', text: '#include (stdio.h>' },
      { type: 'add', line: '1', text: '#include <stdio.h>' },
      { type: 'del', line: '3', text: '    int arr[4] = (10, 20, 30, 40):' },
      { type: 'add', line: '3', text: '    int arr[4] = {10, 20, 30, 40};' },
      { type: 'del', line: '4', text: '    int ptr = arr:' },
      { type: 'add', line: '4', text: '    int *ptr = arr;' },
    ],
  },
  {
    id: 'export',
    label: 'Export',
    step: '04',
    title: 'Turn messy scans into clean notes & flashcards',
    description:
      'Automatically extract theory bullets, complexity formulas, and self-check flashcards, then export as Markdown, printable HTML, or copy the clean source.',
    metrics: ['Printable HTML sheet', 'Clean Markdown (.md)', 'Auto-generated flashcards'],
    previewLabel: 'lecture_04_study_sheet.html',
    previewBadge: 'Ready to print',
    previewNotes: [
      'Array decay: arr evaluates to &arr[0] in most expressions.',
      'Pointer scaling: ptr + i advances by i × sizeof(int) bytes.',
      'OCR risk: missing * prints a raw address instead of crashing.',
    ],
  },
];

export const DOCS_SECTIONS = [
  {
    id: 'quick-start',
    title: 'Quick Start',
    badge: 'Start Here',
    summary: 'Go from a blurry code photo or PDF handout to verified code and study notes in under a minute.',
    blocks: [
      {
        heading: '1. Choose your engine',
        body: 'Pick Zero-Key Local OCR when you want instant, private, zero-setup browser scanning for screenshots and clean PDFs. Pick Gemini Vision Studio when you have a free Gemini API key and need to decode handwriting, angled whiteboard photos, or complex multi-column layouts.',
      },
      {
        heading: '2. Drop a file or paste noisy text',
        body: 'Both studios accept PNG, JPG, WEBP, BMP, TIFF, and PDF files (up to 25 MB). Already have messy text from another OCR tool? Paste it straight into the Diff Playground to heal it in real time.',
      },
      {
        heading: '3. Audit the diff & export',
        body: 'Review every highlighted repair in the side-by-side or unified diff view. Once satisfied, copy the code, download a Markdown summary, or export a standalone printable HTML study sheet.',
      },
    ],
  },
  {
    id: 'zero-key-mode',
    title: 'Zero-Key Offline Mode',
    badge: 'Offline Engine',
    summary: 'How Heisenbug extracts and heals code right inside your browser with zero external API keys.',
    blocks: [
      {
        heading: 'PDF fast path vs scanned-page fallback',
        body: 'When you drop a PDF, PDF.js inspects the native text layer first. If selectable text exists, Heisenbug reconstructs line breaks and spacing in milliseconds. If the PDF is purely scanned images, it renders up to 5 pages onto an offscreen canvas and runs Tesseract.js OCR page-by-page.',
      },
      {
        heading: '19 deterministic repair rules',
        body: 'Raw OCR output passes through a configurable pipeline covering Unicode smart quotes, guillemets, #include angle brackets, C++ stream arrows, Java @Override and String[], Python floor division and indentation recovery, SQL keyword repair, C pointer heuristics, and delimiter balancing.',
      },
      {
        heading: 'First-run caching',
        body: 'Tesseract.js fetches its English language traineddata on the first image scan and caches it in the browser. Subsequent scans run quickly with minimal overhead.',
      },
    ],
  },
  {
    id: 'gemini-setup',
    title: 'Gemini API Key Setup',
    badge: 'BYOK',
    summary: 'Connect your own free Google AI Studio key to unlock multimodal Vision OCR without sharing credentials.',
    blocks: [
      {
        heading: 'Getting a free key',
        body: 'Visit Google AI Studio (aistudio.google.com), sign in with your Google account, and click "Create API key". The personal free tier is more than enough for everyday study scans.',
      },
      {
        heading: 'Connecting inside Heisenbug',
        body: 'Open Gemini AI Studio or click the key badge in the navigation bar. Paste your key once — it stays strictly in your own browser storage and can be cleared at any time.',
      },
      {
        heading: 'No key right now?',
        body: 'Switch to Zero-Key Local Mode anytime. Every core feature — OCR, rule-based syntax repair, LCS diff, Cheat Sheets, and HTML/Markdown exports — works without a key.',
      },
    ],
  },
  {
    id: 'keyboard-shortcuts',
    title: 'Keyboard Shortcuts',
    badge: 'Speed',
    summary: 'Navigate across all 8 views, load samples, and jump between tools without leaving the keyboard.',
    shortcuts: [
      { keys: 'Cmd / Ctrl + K', action: 'Open the global Command Palette' },
      { keys: 'Esc', action: 'Close active modal, palette, or tour overlay' },
      { keys: 'Enter', action: 'Open the selected Command Palette action' },
      { keys: '↑ / ↓', action: 'Move selection inside Command Palette' },
      { keys: 'Tab / Shift+Tab', action: 'Move keyboard focus through interactive controls' },
    ],
    blocks: [
      {
        heading: 'Hash routing & browser history',
        body: 'All pages sync with the URL hash so standard browser Back and Forward buttons work seamlessly across the Home page, Studios, Diff Playground, Cheat Sheets, History, Why Us, and Docs.',
      },
    ],
  },
  {
    id: 'architecture',
    title: 'Architecture',
    badge: 'Under the Hood',
    summary: 'A clean, local-first web application combining client-side OCR, deterministic AST-free syntax rules, and optional multimodal AI.',
    blocks: [
      {
        heading: 'Lazy-loaded browser engines',
        body: 'Both tesseract.js and pdfjs-dist are dynamically imported only when a user starts an offline scan. Initial landing-page bundles stay fast and lightweight.',
      },
      {
        heading: 'Layered repair pipeline',
        body: 'Raw text flows through: (1) Unicode & whitespace normalization, (2) language detection via weighted scoring, (3) toggleable language-aware regex & state-machine rules, (4) indentation recovery & delimiter balancing, (5) LCS line diffing, and (6) study note + flashcard synthesis.',
      },
      {
        heading: 'Honest confidence scoring',
        body: 'Confidence estimates reflect the count and severity of triggered rules — flagging high-risk edits like missing pointer asterisks or unclosed braces clearly so you review them first.',
      },
    ],
  },
  {
    id: 'privacy-storage',
    title: 'Privacy & Storage',
    badge: 'Local-First',
    summary: 'Clear boundaries on what stays on your device and what happens when you opt into Gemini Vision.',
    blocks: [
      {
        heading: 'Local browser storage',
        body: 'Your scan history, preferred rules, and optional API key are saved exclusively in localStorage inside your own browser profile. Deleting a scan removes it immediately.',
      },
      {
        heading: 'Zero-Key Mode privacy',
        body: 'Uploaded files and pasted code never leave your device. There is no server-side database, no analytics payload carrying your source code, and no account sign-up wall.',
      },
      {
        heading: 'When using Gemini Vision Studio',
        body: 'Only scans you explicitly submit inside Gemini AI Studio are sent using your own personal API key directly to the Gemini API endpoint.',
      },
    ],
  },
];

export const COMPARISON_ROWS = [
  {
    feature: 'API Key / Account Required',
    zeroKey: 'None (100% Free)',
    gemini: 'Your own free key',
    traditional: 'Often paid / signup',
    chatbots: 'Account required',
  },
  {
    feature: 'Works Offline in Browser',
    zeroKey: 'Yes (after cache)',
    gemini: 'Requires internet',
    traditional: 'Rarely',
    chatbots: 'No',
  },
  {
    feature: 'Code-Specific Syntax Repair',
    zeroKey: '19 toggleable rules',
    gemini: 'Semantic + visual',
    traditional: 'None',
    chatbots: 'Unstructured guess',
  },
  {
    feature: 'Line-by-Line Audit Diff',
    zeroKey: 'Exact LCS diff',
    gemini: 'Exact LCS diff',
    traditional: 'No',
    chatbots: 'Rarely shown',
  },
  {
    feature: 'Handwriting & Skewed Photos',
    zeroKey: 'Basic / print-best',
    gemini: 'Excellent',
    traditional: 'Poor',
    chatbots: 'Good',
  },
  {
    feature: 'Study Notes & Flashcards',
    zeroKey: 'Auto-generated',
    gemini: 'Rich & tailored',
    traditional: 'No',
    chatbots: 'Manual prompting',
  },
  {
    feature: 'Printable HTML / MD Export',
    zeroKey: 'Built-in one click',
    gemini: 'Built-in one click',
    traditional: 'Plain text only',
    chatbots: 'Manual copy-paste',
  },
];
