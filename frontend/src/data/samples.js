/* ============================================================================
   Sample Scanned PDF Presets & OCR Corruption Showcase Data
   ============================================================================ */

export const SAMPLES = {
  'c-pointers': {
    id: 'c-pointers',
    fileName: 'lecture_04_pointers.pdf',
    fileSize: '1.4 MB',
    pages: 3,
    language: 'C',
    badge: 'Pointer Arithmetic',
    title: 'Lecture 04 — Pointers & Array Traversal',
    topic: 'Array decay, pointer scaling, and dereferencing inside loops',
    summary: 'Repaired 4 OCR defects across braces, semicolons, and dropped pointer asterisks.',
    duration: '1.8s',
    confidence: '98.4%',
    accent: 'cobalt',
    theory: [
      { label: 'Array decay', text: 'Using arr in an expression evaluates to &arr[0], the base address of the first element.' },
      { label: 'Pointer arithmetic', text: 'ptr + i advances by i × sizeof(*ptr) bytes, not i raw bytes.' },
      { label: 'Dereferencing', text: '*(ptr + i) reads the integer stored at offset i and is equivalent to arr[i].' },
      { label: 'Exam trap', text: 'Writing int *ptr = &arr; triggers a pointer type mismatch (int (*)[5] vs int *).' },
    ],
    formulas: ['*(ptr + i) ≡ arr[i]', 'addr(i) = base + i × sizeof(int)', 'sizeof(int) = 4 bytes'],
    codeLabel: 'pointers_loop.c',
    rawOcr: `#include <stdio.h>

int main() {
    int arr[5] = (1, 2, 3, 4, 5):
    int ptr = arr
    for(int i=0: i<5: i++) |
        printf("%d\\n", (ptr+i)):
    }
    return 0:
}`,
    code: `#include <stdio.h>

int main(void) {
    int arr[5] = {1, 2, 3, 4, 5};
    int *ptr = arr;

    for (int i = 0; i < 5; i++) {
        printf("%d\\n", *(ptr + i));
    }
    return 0;
}`,
    bugs: [
      { line: 4, category: 'PUNCTUATION', before: 'int arr[5] = (1, 2, 3, 4, 5):', after: 'int arr[5] = {1, 2, 3, 4, 5};', reason: 'Halftone grain turned curly braces into parentheses and trailing semicolon into a colon.' },
      { line: 5, category: 'POINTER', before: 'int ptr = arr', after: 'int *ptr = arr;', reason: 'Photocopy smudge dropped the pointer asterisk (*) and end-of-line semicolon.' },
      { line: 6, category: 'BRACE', before: 'for(int i=0: i<5: i++) |', after: 'for (int i = 0; i < 5; i++) {', reason: 'Opening brace was scanned as a vertical pipe (|) and loop semicolons as colons.' },
      { line: 7, category: 'DEREFERENCE', before: 'printf("%d\\n", (ptr+i)):', after: '    printf("%d\\n", *(ptr + i));', reason: 'Missing * before (ptr + i) prints a raw memory address instead of the element value.' },
    ],
    quiz: [
      {
        q: 'If arr begins at memory address 1000 and sizeof(int) is 4 bytes, what address does (ptr + 3) hold?',
        options: ['1003', '1012', '1004', '1016'],
        answer: 1,
        explain: 'Pointer arithmetic scales by the element size: 1000 + (3 × 4) = 1012.',
      },
      {
        q: 'Which OCR bug is most dangerous because it can silently print garbage instead of throwing a syntax error?',
        options: ['Replacing ; with :', 'Dropping * in *(ptr + i)', 'Replacing { with |', 'Misspelling main'],
        answer: 1,
        explain: 'Without the dereference asterisk, printf receives a pointer address instead of an int value.',
      },
    ],
  },
  'java-oop': {
    id: 'java-oop',
    fileName: 'unit2_polymorphism.pdf',
    fileSize: '2.1 MB',
    pages: 4,
    language: 'Java',
    badge: 'Runtime Dispatch',
    title: 'Unit 02 — Method Overriding & Polymorphism',
    topic: 'Inheritance, @Override safety, and dynamic dispatch',
    summary: 'Fixed 4 Java OCR errors including smudged @Override annotations and bracket misreads.',
    duration: '2.1s',
    confidence: '97.6%',
    accent: 'mint',
    theory: [
      { label: 'Dynamic dispatch', text: 'A parent reference (Shape s) calls the subclass draw() determined by the runtime object.' },
      { label: '@Override guard', text: 'Keep @Override so javac catches accidental method-name or parameter typos.' },
      { label: 'Reference vs object', text: 'Methods resolve at runtime; static methods and fields bind at compile time.' },
    ],
    formulas: ['Parent ref = new Child();', 'Overridden methods → Runtime', 'Fields → Compile-time'],
    codeLabel: 'ShapeDemo.java',
    rawOcr: `class Shape {
    void draw() { System.out.println("Shape"): }
}
class Circle extend Shape |
    aOverride
    void draw() { System.out.println("Circle"): }
}
public class ShapeDemo {
    public static void main(Stringl] args) {
        Shape s = new Circle():
        s.draw():
    }
}`,
    code: `class Shape {
    void draw() {
        System.out.println("Drawing shape");
    }
}

class Circle extends Shape {
    @Override
    void draw() {
        System.out.println("Drawing circle");
    }
}

public class ShapeDemo {
    public static void main(String[] args) {
        Shape s = new Circle();
        s.draw();
    }
}`,
    bugs: [
      { line: 4, category: 'KEYWORD', before: 'class Circle extend Shape |', after: 'class Circle extends Shape {', reason: "Dropped trailing 's' on extends keyword and opening brace misread as pipe." },
      { line: 5, category: 'ANNOTATION', before: 'aOverride', after: '@Override', reason: "Faded '@' symbol was misinterpreted as lowercase letter 'a'." },
      { line: 9, category: 'ARRAY TYPE', before: 'main(Stringl] args)', after: 'main(String[] args) {', reason: "Opening bracket '[' was OCR'd as lowercase 'l'." },
      { line: 11, category: 'PUNCTUATION', before: 's.draw():', after: '        s.draw();', reason: 'Margin blur converted statement terminator semicolon to a colon.' },
    ],
    quiz: [
      {
        q: 'In Shape s = new Circle(); s.draw(); which implementation runs?',
        options: ['Shape.draw()', 'Circle.draw()', 'Both sequentially', 'Compilation fails'],
        answer: 1,
        explain: 'Dynamic method dispatch resolves to the actual runtime instance (Circle).',
      },
      {
        q: 'Why should students always retain the @Override annotation?',
        options: ['Speeds up JVM startup', 'Forces compile-time verification of the signature', 'Enables multiple inheritance', 'Hides parent fields'],
        answer: 1,
        explain: 'Any typo in method name or parameter types immediately triggers a helpful compiler error.',
      },
    ],
  },
  'python-recursion': {
    id: 'python-recursion',
    fileName: 'ds_lab_binary_search.pdf',
    fileSize: '980 KB',
    pages: 2,
    language: 'Python',
    badge: 'Indent Recovery',
    title: 'DS Lab — Recursive Binary Search',
    topic: 'Divide-and-conquer recursion and Python whitespace recovery',
    summary: 'Rebuilt 4-space indentation blocks and repaired floor division and equality operators.',
    duration: '1.5s',
    confidence: '99.1%',
    accent: 'amber',
    theory: [
      { label: 'Base case', text: 'Returning -1 when low > high terminates recursion cleanly when the target is missing.' },
      { label: 'Floor division', text: 'Use // in Python 3 so mid stays an int index instead of becoming a float.' },
      { label: 'Complexity', text: 'Halving the search window on every recursive step delivers O(log n) runtime.' },
    ],
    formulas: ['T(n) = T(n/2) + O(1)', 'Time: O(log n)', 'Call stack: O(log n)'],
    codeLabel: 'binary_search.py',
    rawOcr: `def binary_search(arr, target, low, high):
if low > high:
return -1
mid = (low + high) / 2
if arr[mid] = target;
return mid`,
    code: `def binary_search(arr, target, low, high):
    if low > high:
        return -1

    mid = (low + high) // 2
    if arr[mid] == target:
        return mid
    elif target < arr[mid]:
        return binary_search(arr, target, low, mid - 1)
    else:
        return binary_search(arr, target, mid + 1, high)`,
    bugs: [
      { line: 2, category: 'INDENT', before: 'if low > high:\\nreturn -1', after: '    if low > high:\\n        return -1', reason: 'Standard OCR stripped leading whitespace, flattening the Python control flow.' },
      { line: 4, category: 'OPERATOR', before: 'mid = (low + high) / 2', after: '    mid = (low + high) // 2', reason: 'Double slash collapsed into single division, producing a float TypeError.' },
      { line: 5, category: 'COMPARISON', before: 'if arr[mid] = target;', after: '    if arr[mid] == target:', reason: 'Blurred double equals became assignment and colon became semicolon.' },
    ],
    quiz: [
      {
        q: 'What happens in Python 3 when mid = (low + high) / 2 is passed to arr[mid]?',
        options: ['Auto-rounds down', 'Raises TypeError: list indices must be integers', 'Returns None', 'Wraps around'],
        answer: 1,
        explain: 'Single slash / always produces a float in Python 3; use // for integer indexing.',
      },
      {
        q: 'What is the worst-case time complexity of recursive binary search?',
        options: ['O(n)', 'O(n log n)', 'O(log n)', 'O(1)'],
        answer: 2,
        explain: 'Each recursive call cuts the active search interval in half.',
      },
    ],
  },
  'cpp-list': {
    id: 'cpp-list',
    fileName: 'linked_list_handout.pdf',
    fileSize: '1.9 MB',
    pages: 3,
    language: 'C++',
    badge: 'Heap Structs',
    title: 'Linked Lists — Node Struct & Traversal',
    topic: 'Dynamic heap nodes, arrow operator, and nullptr safety',
    summary: 'Restored stream operators (<<), constructor initializer colon, and arrow pointers (->).',
    duration: '1.9s',
    confidence: '98.0%',
    accent: 'coral',
    theory: [
      { label: 'Heap lifetime', text: 'new Node(val) keeps linked nodes alive after the creating function exits.' },
      { label: 'Arrow syntax', text: 'curr->next is syntactic sugar for (*curr).next.' },
      { label: 'Modern C++', text: 'Prefer nullptr over NULL for unambiguous pointer overload resolution.' },
    ],
    formulas: ['Traversal: O(n)', 'Head insert: O(1)', 'curr->next ≡ (*curr).next'],
    codeLabel: 'linked_list.cpp',
    rawOcr: `#include (iostream>
struct Node {
    int data:
    Node* next:
    Node(int val) ; data(val), next(nullptr) {}
}:
std::cout < curr-›data < " -> ":`,
    code: `#include <iostream>

struct Node {
    int data;
    Node* next;
    explicit Node(int val) : data(val), next(nullptr) {}
};

void printList(const Node* head) {
    const Node* curr = head;
    while (curr != nullptr) {
        std::cout << curr->data << " -> ";
        curr = curr->next;
    }
    std::cout << "nullptr\\n";
}`,
    bugs: [
      { line: 1, category: 'HEADER', before: '#include (iostream>', after: '#include <iostream>', reason: 'Left angle bracket degraded into an opening parenthesis.' },
      { line: 5, category: 'CONSTRUCTOR', before: 'Node(int val) ; data(val)', after: 'explicit Node(int val) : data(val), next(nullptr) {}', reason: 'Initializer list colon was misread as a semicolon.' },
      { line: 7, category: 'OPERATOR', before: 'std::cout < curr-›data < " -> ":', after: 'std::cout << curr->data << " -> ";', reason: 'Stream shift operator << collapsed and arrow -> turned into a guillemet.' },
    ],
    quiz: [
      {
        q: 'In C++, what is curr->next identical to?',
        options: ['&curr.next', '(*curr).next', 'curr.next()', '*(curr.next)'],
        answer: 1,
        explain: 'The arrow operator dereferences the pointer before accessing the struct member.',
      },
      {
        q: 'Why prefer nullptr over NULL in modern C++?',
        options: ['Uses fewer bytes', 'Carries its own pointer type (std::nullptr_t)', 'Auto-deletes memory', 'Works only in templates'],
        answer: 1,
        explain: 'nullptr prevents ambiguous overloads between integer 0 and pointer parameters.',
      },
    ],
  },
};

export const CORRUPTION_DECK = [
  {
    id: 'semi',
    kicker: 'DEFECT 01 · C / C++ / JAVA',
    title: 'Semicolons → Colons',
    subtitle: 'Halftone erosion snaps the tiny tail off every semicolon.',
    broken: `int count = 0:\nprintf("%d", count):\nreturn 0:`,
    fixed: `int count = 0;\nprintf("%d", count);\nreturn 0;`,
    rule: 'Grammar-aware repair keeps colons in switch labels, ternaries, and C++ initializers while fixing statement endings.',
    sampleId: 'c-pointers',
    color: 'from-blue-500/15 to-cyan-500/10',
  },
  {
    id: 'brace',
    kicker: 'DEFECT 02 · C / JAVA',
    title: 'Braces → ( ) or |',
    subtitle: 'Spine curvature stretches curly braces into straight pipes.',
    broken: `for(int i=0; i<n; i++) |\n    sum += arr[i];\n)`,
    fixed: `for (int i = 0; i < n; i++) {\n    sum += arr[i];\n}`,
    rule: 'Scope-depth pairing guarantees every loop, class, and function closes with matching delimiters.',
    sampleId: 'java-oop',
    color: 'from-teal-500/15 to-emerald-500/10',
  },
  {
    id: 'indent',
    kicker: 'DEFECT 03 · PYTHON',
    title: 'Vanished Indentation',
    subtitle: 'Classic OCR flattens left margins straight to column zero.',
    broken: `def fact(n):\nif n <= 1:\nreturn 1\nreturn n * fact(n - 1)`,
    fixed: `def fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(n - 1)`,
    rule: 'Multimodal vision preserves real horizontal pixel offsets directly from the PDF page bytes.',
    sampleId: 'python-recursion',
    color: 'from-amber-500/15 to-orange-500/10',
  },
  {
    id: 'ptr',
    kicker: 'DEFECT 04 · C / C++',
    title: 'Dropped Pointer *',
    subtitle: 'Low-contrast asterisks disappear, creating silent runtime bugs.',
    broken: `int ptr = arr;\nprintf("%d", (ptr + i));`,
    fixed: `int *ptr = arr;\nprintf("%d", *(ptr + i));`,
    rule: 'Type inference catches non-pointer assignments to arrays and flags the exact fix inside the Diff Report.',
    sampleId: 'cpp-list',
    color: 'from-rose-500/15 to-pink-500/10',
  },
];

export const BACKEND_OPTIONS = [
  {
    name: 'FastAPI + Supabase',
    tag: 'Recommended',
    fit: 'Best match for your existing Python repo',
    features: ['Wraps your existing google-genai code directly', 'Built-in Auth (Email, Google, GitHub)', 'Postgres tables for run history & saved notes', 'Encrypted per-user Gemini API key column'],
  },
  {
    name: 'Firebase (Auth + Firestore)',
    tag: 'Fastest Setup',
    fit: 'Great if you want zero SQL management',
    features: ['Drop-in Google Sign-In in minutes', 'Real-time Firestore history sync', 'Cloud Run backend for Gemini PDF processing', 'Secret Manager / AES-GCM key encryption'],
  },
  {
    name: 'Next.js Full-Stack + Prisma',
    tag: 'All-in-One TS',
    fit: 'Ideal when consolidating frontend + API',
    features: ['Single deployment on Vercel', 'Auth.js or Clerk user sessions', 'Typed API routes with @google/genai SDK', 'Clean edge rate-limiting per account'],
  },
];
