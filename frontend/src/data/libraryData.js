/* ============================================================================
   Heisenbug Library Data
   Tool catalog, 12 broken-OCR diff challenges, 7 engineering cheat sheets,
   FAQ items, workflow preview tabs, help-center docs, and comparison matrix.
   ============================================================================ */

export const TOOL_CATALOG = [
  {
    id: 'ai-studio',
    route: 'tool',
    title: 'API Key Scanner',
    badge: 'My API Key',
    accent: 'cobalt',
    description:
      'Connect your own free Google Gemini API key to read handwritten lecture notes, skewed whiteboard photos, and blurry multi-column PDFs.',
    highlights: ['Great for handwriting & blurry photos', 'Line-by-line diff verification', 'Exports Markdown & printable HTML'],
    cta: 'Open API Key Scanner',
  },
  {
    id: 'zero-key',
    route: 'no-key',
    title: 'Free Scanner',
    badge: 'Free Mode',
    accent: 'blush',
    description:
      'Scan printed notes, screenshots, and PDFs right in your browser using built-in OCR and 19 automatic syntax fixes — no API key needed.',
    highlights: ['Files stay private on your device', 'Fast text extraction for digital PDFs', 'Instant study notes & flashcards'],
    cta: 'Open Free Scanner',
  },
  {
    id: 'diff-playground',
    route: 'diff',
    title: 'Fix & Compare',
    badge: 'Interactive',
    accent: 'stone',
    description:
      'Paste messy copied text or load 12 real practice examples, toggle individual fix rules on or off, and inspect every change side by side.',
    highlights: ['19 toggleable fix rules', 'C, C++, Java, Python, JS & SQL', 'Auto-detects language'],
    cta: 'Open Fix & Compare',
  },
  {
    id: 'cheat-sheets',
    route: 'cheat-sheets',
    title: 'Study Sheets',
    badge: '7 Guides',
    accent: 'espresso',
    description:
      'Clean, printable quick-reference guides covering C pointers, C++ STL, Java OOP, Python collections, ES6 async, SQL joins, and common scan fixes.',
    highlights: ['One-click copy snippets', 'Try examples in Fix & Compare', 'Clean print layout'],
    cta: 'Browse Study Sheets',
  },
  {
    id: 'history',
    route: 'history',
    title: 'My Scans',
    badge: 'Saved Locally',
    accent: 'stone',
    description:
      'Reopen, review, export, or delete past scans saved privately in your browser — both Free Mode and My API Key sessions.',
    highlights: ['Instant reopen & diff review', 'Private to your browser', 'One-click delete'],
    cta: 'Open My Scans',
  },
  {
    id: 'docs',
    route: 'docs',
    title: 'Help',
    badge: 'Guides',
    accent: 'cobalt',
    description:
      'Simple walkthroughs explaining Free Mode vs My API Key, free Gemini key setup, keyboard shortcuts, and how your files stay private.',
    highlights: ['Quick-start guide', 'Free Gemini key walkthrough', 'Privacy clearly explained'],
    cta: 'Open Help',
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
    q: 'What is the difference between Free Mode and My API Key?',
    a: 'Free Mode uses our built-in browser scanner and 19 automatic syntax fixes — no API key needed, and great for printed lecture PDFs, code screenshots, and pasted text. My API Key connects your own free Google Gemini image AI key so Heisenbug can read messy handwriting, angled whiteboard photos, and blurry textbook pages.',
  },
  {
    q: 'Are my code screenshots or PDFs uploaded anywhere in Free Mode?',
    a: 'No. In Free Mode, PDF parsing, OCR scanning, syntax fixes, comparisons, and study-note generation all happen right inside your browser tab. Your files stay private on your device.',
  },
  {
    q: 'How is my Google Gemini API key stored and protected?',
    a: 'Your API key lives only in your own browser storage on your device. Heisenbug never bundles a shared developer key, never saves your key to a server database, and never shares it with anyone else.',
  },
  {
    q: 'Which programming languages are supported?',
    a: 'Heisenbug detects, highlights, and fixes C, C++, Java, Python, JavaScript (plus TypeScript syntax highlighting), and SQL — covering most CS coursework, labs, and coding interviews.',
  },
  {
    q: 'Can I scan multi-page PDFs in Free Mode?',
    a: 'Yes. Free Scanner reads selectable text from up to 5 pages right away. If a PDF is made of scanned page images with no selectable text, it renders each page in your browser and runs built-in OCR page by page.',
  },
  {
    q: 'Why does Heisenbug always show a line-by-line comparison instead of silently changing my code?',
    a: 'Silent edits can hide tricky mistakes — like a dropped pointer asterisk (*) or a flipped < vs <= condition. Showing every edit clearly lets you double-check changes before you run or submit your code.',
  },
  {
    q: 'What export formats are available?',
    a: 'Copy the cleaned code in one click, download structured Markdown (.md) notes, or export a standalone printable HTML study sheet with syntax highlighting, fix logs, and collapsible self-check answers.',
  },
  {
    q: 'Does it cost anything to use Heisenbug?',
    a: 'Free Scanner, Fix & Compare, Study Sheets, My Scans, and exports are completely free with no account needed. If you want handwriting help with My API Key, Google AI Studio offers a generous free tier for personal Gemini keys.',
  },
];

export const WORKFLOW_TABS = [
  {
    id: 'ingest',
    label: 'Upload',
    step: '01',
    title: 'Drop any screenshot, photo, or PDF',
    description:
      'Extract text straight from digital handouts, scan printed pages right in your browser with Free Mode, or connect My API Key for messy handwriting.',
    metrics: ['PDF, PNG, JPG, WEBP', 'Up to 5 pages in Free Mode', 'Files stay on your device'],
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
    label: 'Fix',
    step: '02',
    title: '19 automatic syntax fixes fire in milliseconds',
    description:
      'Clean up smart quotes, restore angle brackets, swap colons for semicolons, rebuild lost Python indentation, fix O/0 and l/1 mix-ups, and close missing braces.',
    metrics: ['6 languages auto-detected', 'Toggle any rule live', 'Clear risk tags'],
    previewLabel: 'Auto-Fix — 6 fixes applied',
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
    label: 'Compare',
    step: '03',
    title: 'Check every single change before you trust it',
    description:
      'Side-by-side and unified diffs with plain-English notes tell you exactly why each line changed — no guesswork or hidden rewrites.',
    metrics: ['Exact line numbers', 'Plain-English reasons', 'Catches silent bugs'],
    previewLabel: 'Unified Comparison',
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
    label: 'Save',
    step: '04',
    title: 'Turn messy scans into clean notes & flashcards',
    description:
      'Pull out core ideas, quick-reference formulas, and study flashcards automatically, then copy the code or save as Markdown or printable HTML.',
    metrics: ['Printable HTML sheet', 'Clean Markdown (.md)', 'Auto-made flashcards'],
    previewLabel: 'lecture_04_study_sheet.html',
    previewBadge: 'Ready to print',
    previewNotes: [
      'Array decay: arr evaluates to &arr[0] in most expressions.',
      'Pointer scaling: ptr + i advances by i × sizeof(int) bytes.',
      'Scan risk: missing * prints a raw address instead of crashing.',
    ],
  },
];

export const DOCS_SECTIONS = [
  {
    id: 'quick-start',
    title: 'Quick Start',
    badge: 'Start Here',
    summary: 'Go from a blurry code photo or lecture PDF to readable notes and fixed code in under a minute.',
    blocks: [
      {
        heading: '1. Pick Free Mode or My API Key',
        body: 'Start with Free Scanner when you want zero setup for printed PDFs and code screenshots — your files stay private on your device. Switch to API Key Scanner when you want Google Gemini image AI to read messy handwriting, skewed photos, or dense multi-column handouts.',
      },
      {
        heading: '2. Drop a file or paste messy text',
        body: 'Both scanners accept PNG, JPG, WEBP, BMP, TIFF, and PDF files (up to 25 MB). Already copied broken code from a PDF? Paste it straight into Fix & Compare to clean it instantly.',
      },
      {
        heading: '3. Check the diff & save your notes',
        body: 'Look over every highlighted edit in the comparison view. When everything looks right, copy the fixed code, download Markdown notes, or export a printable HTML study sheet.',
      },
    ],
  },
  {
    id: 'zero-key-mode',
    title: 'Free Mode',
    badge: 'No Key Needed',
    summary: 'How Free Scanner reads and repairs code right inside your browser with zero API key setup.',
    blocks: [
      {
        heading: 'Digital PDFs vs scanned image PDFs',
        body: 'When you drop a PDF, Free Scanner checks for selectable text first and pulls it out right away with clean line breaks. If the PDF is made of scanned photos, it renders up to 5 pages inside your browser and reads them with built-in Tesseract OCR.',
      },
      {
        heading: '19 automatic syntax fixes',
        body: 'Extracted text runs through toggleable rules covering smart quotes, guillemets, #include angle brackets, C++ stream arrows, Java @Override and String[], Python floor division and indentation recovery, SQL keyword fixes, C pointer checks, and unclosed braces.',
      },
      {
        heading: 'First-run caching',
        body: 'Once the page loads, Tesseract downloads its English reading model on your first image scan and caches it in your browser so future scans feel fast.',
      },
    ],
  },
  {
    id: 'gemini-setup',
    title: 'My API Key (Gemini)',
    badge: 'Handwriting AI',
    summary: 'Connect your own free Google Gemini API key when you need stronger reading for handwritten or very blurry notes.',
    blocks: [
      {
        heading: 'Why use an API key?',
        body: 'Built-in browser OCR shines on crisp printed pages and screenshots, but handwriting, angled photos, and dim lighting are much easier for a multimodal image AI like Google Gemini to interpret accurately.',
      },
      {
        heading: 'Getting a free key',
        body: 'Visit Google AI Studio (aistudio.google.com), sign in with your Google account, and click "Create API key". Google’s personal free tier covers typical student study scans.',
      },
      {
        heading: 'Keeping it safe',
        body: 'Paste your key in API Key Scanner — it stays inside your own browser storage and can be cleared anytime. No key handy? Use Free Mode anytime for printed notes, screenshots, Fix & Compare, and Study Sheets.',
      },
    ],
  },
  {
    id: 'keyboard-shortcuts',
    title: 'Keyboard Shortcuts',
    badge: 'Speed',
    summary: 'Jump between Studio tools, My Scans, and Help in a single keystroke.',
    shortcuts: [
      { keys: 'Cmd / Ctrl + K', action: 'Open quick search & jump menu' },
      { keys: 'Esc', action: 'Close open modal, search, or guided tour' },
      { keys: 'Enter', action: 'Open the highlighted quick-search item' },
      { keys: '↑ / ↓', action: 'Move through quick-search results' },
      { keys: 'Tab / Shift+Tab', action: 'Move keyboard focus through buttons and inputs' },
    ],
    blocks: [
      {
        heading: 'Browser back & forward support',
        body: 'Every view syncs with the URL hash so your browser Back and Forward buttons work smoothly across Home, Free Scanner, API Key Scanner, Fix & Compare, Study Sheets, My Scans, About, and Help.',
      },
    ],
  },
  {
    id: 'architecture',
    title: 'How It Works',
    badge: 'Under the Hood',
    summary: 'A lightweight, privacy-friendly browser app pairing client-side OCR, syntax rules, and optional Google Gemini image AI.',
    blocks: [
      {
        heading: 'Loads only what you need',
        body: 'Both Tesseract.js and PDF.js load only when you actually start a scan in Free Mode, keeping the rest of the app fast and responsive.',
      },
      {
        heading: 'Step-by-step repair pipeline',
        body: 'Text passes through: (1) quote & whitespace cleanup, (2) language detection, (3) 19 toggleable syntax-fix rules, (4) indentation & brace balancing, (5) line-by-line comparison, and (6) automatic notes and flashcards.',
      },
      {
        heading: 'Honest confidence scores',
        body: 'Confidence estimates reflect how many edits were made and how risky they are — flagging sensitive fixes like missing pointer asterisks or unclosed braces so you review them first.',
      },
    ],
  },
  {
    id: 'privacy-storage',
    title: 'Privacy & Storage',
    badge: 'Your Device',
    summary: 'Clear boundaries on what stays in your browser and what is sent only when you choose My API Key.',
    blocks: [
      {
        heading: 'Saved in your browser',
        body: 'My Scans, your rule preferences, and your optional API key are stored only in localStorage inside your own browser profile. Deleting a scan removes it right away.',
      },
      {
        heading: 'Free Mode privacy',
        body: 'In Free Mode, uploaded files and pasted code never leave your device. There is no server-side database and no sign-up wall.',
      },
      {
        heading: 'When using API Key Scanner',
        body: 'Only files you explicitly submit in API Key Scanner are sent using your own personal key directly to Google Gemini’s API endpoint.',
      },
    ],
  },
];

export const COMPARISON_ROWS = [
  {
    feature: 'API Key / Account Needed',
    zeroKey: 'None (Free Mode)',
    gemini: 'Your own free key',
    traditional: 'Often paid / signup',
    chatbots: 'Account required',
  },
  {
    feature: 'Files Stay Private on Device',
    zeroKey: 'Yes (in browser)',
    gemini: 'Sent to your Gemini key',
    traditional: 'Usually uploaded',
    chatbots: 'Uploaded to server',
  },
  {
    feature: 'Code-Specific Syntax Fixes',
    zeroKey: '19 toggleable rules',
    gemini: 'Context + visual AI',
    traditional: 'None',
    chatbots: 'Unstructured guess',
  },
  {
    feature: 'Line-by-Line Comparison',
    zeroKey: 'Exact diff + reasons',
    gemini: 'Exact diff + reasons',
    traditional: 'No',
    chatbots: 'Rarely shown',
  },
  {
    feature: 'Handwriting & Blurry Photos',
    zeroKey: 'Best on printed text',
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
